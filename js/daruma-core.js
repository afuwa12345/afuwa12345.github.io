/* ============================================================
   アフロだるま ― 歩きかたと、かかしの間（ま）の決まり

   **このファイルだけが本当の決まり。**
   ゲーム（game/daruma.html）と実測（_art/daruma/measure.js）が
   どちらもこれを読む。片方に写すと、直したときに数字が嘘になる。

   遊びかたは「だるまさんがころんだ」そのまま:
     ・指で押している間だけ歩く。放すと止まる
     ・かかしが**こちらを向いている間に動いていたら**、うしろへ戻される
     ・**振りむく前にかならず合図が出る。** 合図から振りむくまでの間（ま）が
       ゴールに近づくほど短くなる。これがこのゲームの難しさのぜんぶ

   合図なしで振りむかせないこと。見えない風と同じで、ただの理不尽になる
   （とばしで同じことを書いた）。

   道の長さは 1000。画面の大きさとは関係なく、ここでは距離だけで考える。
   ============================================================ */
(function (root) {
  'use strict';

  var GOAL = 850;          /* 道の長さ */
  var SPEED = 110;         /* 1秒に進む距離。まっすぐ歩けば約8秒 */
  var BACK = 150;          /* 見つかったときに戻される距離 */
  var FREEZE = 1.0;        /* 見つかったあと、動けない時間 */
  var STAGES = 3;          /* 3本の道でひと勝負 */
  var DT = 1 / 120;        /* 計算の刻み。画面のこま数と関係なく同じにする */
  var TMAX = 180;          /* 念のための打ち切り（秒） */

  /* 面ごとの、かかしの癖。
     **ふりだしには戻さない。** 少し戻すだけ。ふりだしに戻すと、
     もう一度やる気が消える（すごろくで学んだ） */
  function conf(n) {
    return {
      n: n,
      backMin: 1.0 - 0.10 * (n - 1),   /* 背を向けている時間 */
      backMax: 2.2 - 0.30 * (n - 1),
      lead0: 0.85 - 0.08 * (n - 1),    /* 道のはじめの、合図から振りむくまで */
      lead1: 0.45 - 0.07 * (n - 1),    /* ゴールのそばの、同じ間 */
      faceMin: 0.7,                     /* こちらを向いている時間 */
      faceMax: 1.4 + 0.2 * (n - 1),
      par: 20 + 1 * (n - 1)             /* この秒より速いと点が増える */
    };
  }

  /* 合図から振りむくまでの間。ゴールに近いほど短い。
     **0 にはしない。** 反応できない間は、合図が無いのと同じ */
  function lead(c, d) {
    var p = d / GOAL; if (p < 0) p = 0; else if (p > 1) p = 1;
    return c.lead0 + (c.lead1 - c.lead0) * p;
  }

  function rng(seed) {
    var a = seed | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 1本の道 ---------- */
  function start(c, seed) {
    var rnd = rng(seed);
    var st = {
      c: c, rnd: rnd, t: 0, d: 0,
      phase: 'back',        /* back … 背中　warn … 合図が出た　face … こちら向き */
      until: 0, freeze: 0,
      caught: 0, walked: 0, done: false
    };
    /* はじめの1回だけ、すこし長めに背を向けておく。
       はじまった瞬間に合図が出ると、何が起きたか分からない */
    st.until = 1.2 + rnd() * 0.8;
    return st;
  }

  function roll(st, lo, hi) { return lo + st.rnd() * (hi - lo); }

  /* dt のあいだ進める。holding は「指を押しているか」。
     起きたことを配列で返す */
  function step(st, dt, holding) {
    var ev = [];
    if (st.done) return ev;
    var left = dt;
    while (left > 0 && !st.done) {
      var h = left > DT ? DT : left;
      left -= h;
      st.t += h;

      if (st.freeze > 0) {
        st.freeze -= h;
        if (st.freeze <= 0) { st.freeze = 0; ev.push({ kind: 'free' }); }
      } else if (holding) {
        st.d += SPEED * h;
        st.walked += h;
        /* **こちらを向いている間に動いたら、見つかる。**
           振りむいた瞬間だけを見るのではなく、向いている間ずっと見る。
           そのほうが「止まっていればいい」と伝わりやすい */
        if (st.phase === 'face') {
          st.caught++;
          st.d -= BACK; if (st.d < 0) st.d = 0;
          st.freeze = FREEZE;
          st.phase = 'back';
          /* 捕まったあとの背中は長めにする。
             動けない時間のあいだに振りむかれると、戻されつづけて終わらない */
          st.until = st.t + FREEZE + roll(st, st.c.backMax, st.c.backMax * 1.5);
          ev.push({ kind: 'caught', d: st.d });
          continue;
        }
      }

      if (st.d >= GOAL) {
        st.d = GOAL; st.done = true;
        ev.push({ kind: 'goal', t: st.t });
        break;
      }

      if (st.t >= st.until) {
        if (st.phase === 'back') {
          st.phase = 'warn';
          st.until = st.t + lead(st.c, st.d);
          ev.push({ kind: 'warn', lead: st.until - st.t });
        } else if (st.phase === 'warn') {
          st.phase = 'face';
          st.until = st.t + roll(st, st.c.faceMin, st.c.faceMax);
          ev.push({ kind: 'turn' });
        } else {
          st.phase = 'back';
          st.until = st.t + roll(st, st.c.backMin, st.c.backMax);
          ev.push({ kind: 'back' });
        }
      }

      if (st.t > TMAX) { st.done = true; ev.push({ kind: 'goal', t: st.t }); }
    }
    return ev;
  }

  /* ---------- 点 ----------
     クリアしたぶんは必ずもらえる。速さのぶんが上に乗る。
     **遅くても0点にはしない。** 0点だと、遅い人はもう一度やらない */
  function points(c, sec) {
    var fast = Math.round((c.par - sec) * 400);
    return 2000 + (fast > 0 ? fast : 0);
  }

  function game() {
    return { score: 0, stage: 1, caught: 0, time: 0, done: false };
  }

  root.DarumaCore = {
    GOAL: GOAL, SPEED: SPEED, BACK: BACK, FREEZE: FREEZE, STAGES: STAGES, DT: DT,
    conf: conf, lead: lead, rng: rng, start: start, step: step,
    points: points, game: game
  };
})(typeof window !== 'undefined' ? window : module.exports);

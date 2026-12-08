/* ============================================================
   アフロとばし ― 飛びかたと点の決まり

   **このファイルだけが本当の決まり。**
   ゲーム（game/tobashi.html）と実測（_art/tobashi/measure.js）が
   どちらもこれを読む。片方に写すと、直したときに数字が嘘になる。

   物理エンジンは入れない。入っているのは2つだけ:
     ・放物線   x += vx*dt;  y += vy*dt;  vy += G*dt;  vx += wind*dt
     ・丸どうしの当たり   中心の距離 < 半径のたし算

   ころがる・積みくずれる は作らない。1日で終わらないし、
   ひっぱって放す気もちよさには関係ない。

   目に見える画面の大きさとは別に、ここでは **1000 x 1500 の世界**で
   計算する。画面に合わせて倍率をかけるだけなので、
   スマホでもパソコンでも同じ飛びかたになる。
   ============================================================ */
(function (root) {
  'use strict';

  var W = 480, H = 720;                /* 世界の大きさ。スマホの画面とほぼ同じ縦横 */
  var START = { x: 74, y: 636 };       /* アフワの立つところ */
  var R_A = 42;                        /* 飛んでいるアフワの半径 */
  var R_T = 46;                        /* 的の半径。4種ぜんぶ同じ */
  var G = 620;                          /* 落ちる強さ */
  var VMAX = 730;                      /* いちばん強く飛ばしたときの速さ */
  var DT = 1 / 240;                    /* 計算の刻み。画面のこま数と関係なく同じにする */
  var FLINGS = 5;                      /* 1面で飛ばせる回数 */
  var STAGES = 8;                      /* ぜんぶで8面。しくじっても次の面へ進む */
  var GROUND = H - 28;                 /* ここまで落ちたら着地 */
  var TMAX = 9;                        /* 念のための打ち切り（秒） */

  /* 世界の大きさを決めた理由:
     スマホのゲーム画面はだいたい 375x560。的は画面で 80px ほしい（指で
     ねらえる大きさ）。だから世界は 480x720 にして、倍率が 0.78 くらいに
     なるようにした。半径46は画面で 72px。
     いちばん高く飛べるのは VMAX*VMAX/(2*G) = 430 で、画面のたての6割。
     的はその内側（下の stage で aim を使って確かめている）にしか置かない */

  /* 点。バネと風船はそれ自体の点より、つながることに値打ちがある */
  var PT = { mark: 300, carrot: 800, balloon: 150, spring: 150 };
  var CHAIN = 150;                     /* 1回の飛びで2つ目以降、1つにつき足す */
  var CLEAR = 400;                     /* 面をぜんぶ消したら */
  var LEFT_PT = 900;                   /* のこした1回につき。
                                          **ここが上手さの出る所。** 的の点は
                                          だれでも拾えるが、少ない回数で消しきるには
                                          1回で2つ当てる（連鎖）しかない */

  /* ---------- さいころ ----------
     面ごとに種をきめて作るので、**何回やっても1面は1面の形**。
     覚えて上手くなれる。毎回ばらばらだと、ねらう練習にならない */
  function rng(seed) {
    var a = seed | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 面を作る ----------
     的は「届くところ」にしか置かない。
     v=VMAX で届く範囲の内側（下の aim で速さを出して確かめている） */
  function stage(n) {
    var rnd = rng(n * 7717 + 31);
    /* 的の数は飛ばせる回数と同じまで。1個ずつていねいに当てれば消しきれる。
       **急ぐ理由は、のこり回数のボーナス。** 3回で消せば2回ぶん多くもらえる。
       だから連鎖（バネ・1回で2つ）をねらう意味がある */
    var count = Math.min(5, 2 + n);                  /* 3,4,5,5,5,5,5,5 */
    var kinds = ['mark', 'mark'];
    if (n >= 2) kinds.push('carrot');
    if (n >= 3) kinds.push('spring');
    if (n >= 4) kinds.push('balloon');

    /* 風は3面から。向きは面ごとに決まっている（矢印で出す） */
    var wind = 0;
    if (n >= 3) wind = (rnd() < 0.5 ? -1 : 1) * (20 + 11 * (n - 3));

    var ts = [], tries = 0;
    while (ts.length < count && tries < 600) {
      tries++;
      var x = 150 + rnd() * 290;                     /* 150 … 440 */
      var y = 250 + rnd() * 310;                     /* 250 … 560 */
      var ok = true;
      for (var i = 0; i < ts.length; i++) {
        var dx = ts[i].x - x, dy = ts[i].y - y;
        if (dx * dx + dy * dy < 118 * 118) { ok = false; break; }  /* 近すぎ（重なる） */
      }
      if (!ok) continue;
      /* **届かない的は置かない。** 置く側も、下の aim（実測が使うのと
         同じ計算）で確かめる。いちばん高く飛んでも届かない所に的があると、
         ねらっても当たらない理由が分からず、ただの理不尽になる。
         力いっぱいでやっと届く的も外す（0.93 まで） */
      var a = aim(x, y, wind);
      if (!a || a.power > 0.93) continue;
      var kind = kinds[(ts.length + n) % kinds.length];
      ts.push({ kind: kind, x: x, y: y, r: R_T, dead: false });
    }
    return { n: n, targets: ts, wind: wind, flings: FLINGS };
  }

  /* ---------- ひっぱった指を、速さに変える ----------
     ひっぱった**むきの逆**へ、**長さのぶんだけ**強く飛ぶ。
     dx,dy は「押した所 → いま指のある所」。max は画面の都合で決まる長さ */
  function vel(dx, dy, max) {
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return { vx: 0, vy: 0, power: 0, angle: 0 };
    var p = len / max; if (p > 1) p = 1;
    var sp = p * VMAX;
    return { vx: -dx / len * sp, vy: -dy / len * sp, power: p,
             angle: Math.atan2(dy, dx) + Math.PI };
  }

  /* 角度と力から速さへ（実測と、ねらいの線をひくのに使う） */
  function fromAim(angle, power) {
    var p = power < 0 ? 0 : power > 1 ? 1 : power;
    return { vx: Math.cos(angle) * p * VMAX, vy: -Math.sin(angle) * p * VMAX };
  }

  /* ---------- 飛ぶ ---------- */
  function flight(vx, vy) {
    return { x: START.x, y: START.y, vx: vx, vy: vy, t: 0,
             alive: true, chain: 0, mult: 1, score: 0, end: null };
  }

  function hitPoints(kind, chain, mult) {
    return (PT[kind] + (chain > 1 ? CHAIN * (chain - 1) : 0)) * mult;
  }

  /* dt のあいだ進める。起きたことを配列で返す。
     **ここが当たり判定の全部。**丸どうしの距離しか見ていない */
  function advance(f, s, dt) {
    var ev = [];
    if (!f.alive) return ev;
    var left = dt;
    while (left > 0 && f.alive) {
      var h = left > DT ? DT : left;
      left -= h;
      f.t += h;
      f.vy += G * h;
      f.vx += s.wind * h;
      f.x += f.vx * h;
      f.y += f.vy * h;

      for (var i = 0; i < s.targets.length; i++) {
        var t = s.targets[i];
        if (t.dead) continue;
        var dx = f.x - t.x, dy = f.y - t.y, rr = R_A + t.r;
        if (dx * dx + dy * dy > rr * rr) continue;

        t.dead = true;
        f.chain++;
        if (t.kind === 'balloon') {
          /* 割れると、**この飛びのあいだ**だけ点が倍。
             つぎの飛びには持ちこさない（風船→的→的 をねらう形になる） */
          f.mult = 2;
        }
        var pts = hitPoints(t.kind, f.chain, f.mult);
        f.score += pts;
        ev.push({ kind: 'hit', target: t, points: pts, chain: f.chain, mult: f.mult });

        if (t.kind === 'spring') {
          /* 跳ね返る。**ここから飛びがもう一度はじまる。**
             連鎖が気もちいいのは、ぜんぶこれのおかげ。
             使ったバネは消える（消さないと行き来して終わらない） */
          var d = Math.sqrt(dx * dx + dy * dy) || 1;
          var sp = Math.sqrt(f.vx * f.vx + f.vy * f.vy) * 1.05;
          if (sp < 420) sp = 420;
          f.vx = dx / d * sp;
          f.vy = dy / d * sp;
          ev.push({ kind: 'bounce', target: t });
        }
      }

      if (f.y >= GROUND) { f.alive = false; f.end = 'ground'; }
      else if (f.x < -70 || f.x > W + 70) { f.alive = false; f.end = 'out'; }
      else if (f.y < -450) { f.alive = false; f.end = 'out'; }
      else if (f.t > TMAX) { f.alive = false; f.end = 'time'; }
      if (!f.alive) ev.push({ kind: 'end', reason: f.end });
    }
    return ev;
  }

  /* ---------- ねらいの線（点線） ----------
     ひっぱっている間に出す。**先まで出さない。**
     ぜんぶ見せると、ただの答え合わせになってつまらない */
  function path(vx, vy, wind, n, step) {
    var pts = [], x = START.x, y = START.y, ax = wind || 0;
    var h = step || 0.055;
    for (var i = 0; i < (n || 14); i++) {
      vy += G * h; vx += ax * h;
      x += vx * h; y += vy * h;
      if (y > GROUND || x < -60 || x > W + 60) break;
      pts.push({ x: x, y: y });
    }
    return pts;
  }

  /* ---------- 的をねらう（実測用） ----------
     時間 t をいろいろ試して、いちばん弱い力で届く投げかたを選ぶ。
     二次方程式を解かないのは、**風（横の力）が入っても同じ式で済む**から。
     届かない的は null を返す */
  function aim(tx, ty, wind) {
    var dx = tx - START.x, dy = ty - START.y, ax = wind || 0;
    var best = null;
    for (var t = 0.25; t <= 3.2; t += 0.01) {
      var vx = (dx - 0.5 * ax * t * t) / t;
      var vy = (dy - 0.5 * G * t * t) / t;
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > VMAX) continue;
      if (!best || sp < best.speed) {
        best = { speed: sp, power: sp / VMAX, angle: Math.atan2(-vy, vx), t: t };
      }
    }
    return best;
  }

  /* ---------- 1回の勝負 ---------- */
  function start() {
    return { score: 0, stage: 1, fling: 0, hits: 0, cleared: 0, over: false, won: false };
  }

  /* 面の写しを作る。ためしに1回飛ばして点を見るのに使う
     （実測のにせの指が「どこをねらうと得か」を考えるため） */
  function clone(s) {
    var ts = [];
    for (var i = 0; i < s.targets.length; i++) {
      var t = s.targets[i];
      ts.push({ kind: t.kind, x: t.x, y: t.y, r: t.r, dead: t.dead });
    }
    return { n: s.n, targets: ts, wind: s.wind, flings: s.flings };
  }

  function cleared(s) {
    for (var i = 0; i < s.targets.length; i++) if (!s.targets[i].dead) return false;
    return true;
  }

  function clearBonus(st, s) {
    return CLEAR + (s.flings - st.fling) * LEFT_PT;
  }

  root.TobashiCore = {
    W: W, H: H, START: START, R_A: R_A, R_T: R_T, G: G, VMAX: VMAX, DT: DT,
    FLINGS: FLINGS, STAGES: STAGES, GROUND: GROUND,
    PT: PT, CHAIN: CHAIN, CLEAR: CLEAR, LEFT_PT: LEFT_PT,
    rng: rng, stage: stage, clone: clone, vel: vel, fromAim: fromAim,
    flight: flight, advance: advance, hitPoints: hitPoints,
    path: path, aim: aim, start: start, cleared: cleared, clearBonus: clearBonus
  };
})(typeof window !== 'undefined' ? window : module.exports);

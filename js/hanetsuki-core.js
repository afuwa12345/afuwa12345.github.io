/* アフロはねつき　中身だけ（絵も音も入れない）
 *
 * このファイルは2か所から読む。ここが元で、どちらも同じ数字で動く:
 *   game/hanetsuki.html        … 遊ぶほう
 *   _art/hanetsuki/measure.js  … 強さ10段を実測するほう
 *
 * 画面はたて。y=0 が上（ブルマ）、y=1 が下（アフワ）。x は 0〜1。
 *
 * 操作の芯:
 *   **羽子板は指のところへ すぐには行かない。** 指は「行き先」を決めるだけで、
 *   板は決まった速さでそこへ寄っていく。だから「どこに来るかを先に読んで、
 *   早めに動かす」ことが腕前になる。指について瞬間移動すると、
 *   ただ指を追わせるだけの作業になって、腕前が出ない（たこあげで学んだ）。
 *
 *   **当てた場所で返る角度が変わる。** まん中ならまっすぐ、端なら斜めに飛ぶ。
 *   これがこのゲームの唯一の攻め手。相手の板から遠い所へ返す。
 */
var HanetsukiCore = (function () {
  'use strict';

  var PY = [0.86, 0.14];   /* 羽子板の高さ。[下(アフワ), 上(ブルマ)] */
  var PW = 0.13;           /* 羽子板の半分のはば */
  var PSPD = 1.55;         /* 板が動ける速さ（画面はば/秒）。指より遅い */
  var WALL = 0.03;         /* 左右のかべ。羽根の半径ぶん内側で跳ねる */

  var SP0 = 0.52;          /* 羽根のたて速さ（画面たて/秒） */
  /* **打ち合いが続くほど速くする。上に低い頭うちを付けてはいけない。**
     はじめ 1.15 で頭うちにしたら、Lv6以上では どちらも一生落とさず、
     400秒の打ち切りに 1800試合中 641試合がかかった。
     速さが上がりつづければ、いつかは板が間に合わなくなって必ず終わる */
  var SP_UP = 0.05;
  var SP_MAX = 2.4;
  var MAXANG = 1.15;       /* 端で当てたときの横速さ（たて速さに対する倍） */

  var WIN_PTS = 5;         /* 先に5点とったほうの勝ち */
  var SERVE_WAIT = 1.1;    /* 点が入ってからつぎのサーブまで（秒） */

  /* 記録の点: 1点とるごとに「レベル×PT_LV」、1回打ち返すごとに PT_HIT。
     **レベルをかけないと、弱い相手に勝っても強い相手に勝っても
     ほぼ同じ点になる。** 実測で、Lv5で勝った人が527点、Lv9で勝った人が
     620点にしかならず、むずかしいほうに挑む意味が無かった */
  var PT_LV = 20;
  var PT_HIT = 1;

  /* ===== ブルマの強さ10段 =====
       react … 羽根の行き先を見なおすまでの間（秒）。大きいほど出おくれる
       spd   … 板を動かせる速さ（画面はば/秒）。人は PSPD=1.55
       aim   … 行き先の読みちがい（画面はば）。大きいほど外す
       edge  … 返すとき、どれだけ端をねらうか（0〜1）。攻めの強さ
       slip  … その打ちを丸ごとサボる割合（動かない）

     レベル5が「ふつうに遊んで勝ったり負けたりする線」＝はじめの設定。
     レベル10だけは意図的に壁。
     **数字は目分量ではなく measure.js の実測から決めてある。**
     （勝率の表は game/hanetsuki.html の grades のところに書いた） */
  var LV = [
    { nm: 'ねぼけ',      react: 1.00, spd: 0.34, aim: 0.340, edge: 0.00, slip: 0.500, tx: 'ほとんど動かない' },
    { nm: 'ひよっこ',     react: 0.84, spd: 0.50, aim: 0.270, edge: 0.00, slip: 0.380, tx: '追いつけない' },
    { nm: 'みならい',     react: 0.70, spd: 0.66, aim: 0.210, edge: 0.04, slip: 0.290, tx: 'ときどき返す' },
    { nm: 'かけだし',     react: 0.58, spd: 0.80, aim: 0.165, edge: 0.09, slip: 0.210, tx: '返すだけで精いっぱい' },
    { nm: 'ふつう',      react: 0.48, spd: 0.92, aim: 0.130, edge: 0.15, slip: 0.150, tx: '勝ったり負けたりの線' },
    { nm: 'なかなか',     react: 0.40, spd: 1.04, aim: 0.100, edge: 0.23, slip: 0.100, tx: 'しっかり攻めてくる' },
    { nm: 'つよい',      react: 0.33, spd: 1.16, aim: 0.075, edge: 0.33, slip: 0.060, tx: 'すみへ振ってくる' },
    { nm: 'くろおび',     react: 0.26, spd: 1.30, aim: 0.052, edge: 0.46, slip: 0.030, tx: 'ほとんど落とさない' },
    { nm: 'おに',       react: 0.17, spd: 1.46, aim: 0.030, edge: 0.64, slip: 0.010, tx: '左右に振りまわされる' },
    { nm: 'むそう',      react: 0.05, spd: 1.74, aim: 0.008, edge: 0.88, slip: 0.000, tx: '手加減なし。勝てたら自慢していい' }
  ];
  var RANK_FROM = 5;       /* 記録とランキングがつく下限のレベル */

  /* ---------- 乱数（毎回おなじ結果が出るように自前で持つ） ---------- */
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- はじめる ---------- */

  function start(lv, mode, seed) {
    var st = {
      lv: lv || 5,
      mode: mode || 1,          /* 1=ひとりで 2=ふたりで */
      r: rng(seed || 1),
      px: [0.5, 0.5],           /* 板の位置 [下, 上] */
      want: [0.5, 0.5],         /* 指が指している行き先 */
      hane: { x: 0.5, y: 0.5, vx: 0, vy: 0 },
      live: false,              /* 羽根が飛んでいるか */
      wait: SERVE_WAIT,
      server: 0,                /* つぎに打ち出すほう。0=下 1=上 */
      pts: [0, 0],
      rally: 0,                 /* いま続いている打ち合いの回数 */
      best: 0,                  /* いちばん長かった打ち合い */
      hits: 0,                  /* 下の人が打ち返した回数（記録に使う） */
      over: false,
      winner: -1,
      cpuT: 0,                  /* ブルマが行き先を見なおすまでの残り */
      cpuAim: 0.5,              /* ブルマが思っている行き先 */
      cpuSkip: false            /* この打ちはサボる */
    };
    return st;
  }

  function score(st) {
    return st.pts[0] * st.lv * PT_LV + st.hits * PT_HIT;
  }

  /* ---------- 打ち出す ---------- */

  function serve(st) {
    var who = st.server;
    var h = st.hane;
    h.x = st.px[who];
    h.y = PY[who] + (who === 0 ? -0.04 : 0.04);
    var sp = SP0;
    h.vy = (who === 0 ? -sp : sp);
    h.vx = (st.r() * 2 - 1) * sp * 0.35;
    st.live = true;
    st.rally = 0;
    return { type: 'serve', who: who };
  }

  /* ---------- 羽根がどこへ来るかを読む ----------
     かべの跳ね返りも入れて、相手の板の高さに着いたときの x を返す。
     ブルマの頭の中。measure.js の「人の模型」も同じものを使う */
  function predict(h, ty) {
    if ((ty - h.y) * h.vy <= 0) return null;   /* そっちへ来ていない */
    var t = (ty - h.y) / h.vy;
    var x = h.x + h.vx * t;
    /* 折りかえし。かべの内側 [WALL, 1-WALL] に畳みこむ */
    var lo = WALL, hi = 1 - WALL, span = hi - lo;
    if (span <= 0) return clamp(x, 0, 1);
    var u = (x - lo) % (2 * span);
    if (u < 0) u += 2 * span;
    return lo + (u > span ? 2 * span - u : u);
  }

  /* ---------- ブルマ ---------- */

  function cpu(st, dt) {
    var L = LV[st.lv - 1];
    var h = st.hane;
    st.cpuT -= dt;
    if (st.cpuT <= 0) {
      st.cpuT = L.react;
      if (st.r() < L.slip) {
        st.cpuSkip = true;
      } else {
        st.cpuSkip = false;
        var p = predict(h, PY[1]);
        if (p === null) {
          /* こっちへ来ていない間は、まん中へ戻る。
             強いほど まん中に帰る（つぎにどこへでも行けるように） */
          p = 0.5 + (st.px[1] - 0.5) * (1 - L.edge) * 0.6;
        } else {
          p += (st.r() * 2 - 1) * L.aim;
          /* 攻める: 板のどこで当てるかをずらして、相手から**遠い**所へ返す。
             off = 当たった所 - 板の位置。off が＋なら右へ飛ぶ。
             相手が左にいるなら右へ飛ばしたい → off を＋にしたい
             → 板を羽根より**左**へ置く → ねらう位置をマイナスへずらす。
             **ここの符号を逆にしていて、わざわざ相手の正面へ打ち返していた。** */
          var away = (st.px[0] < 0.5) ? -1 : 1;
          p += away * PW * 0.72 * L.edge;
        }
        st.cpuAim = clamp(p, WALL, 1 - WALL);
      }
    }
    if (st.cpuSkip) return;
    var d = st.cpuAim - st.px[1];
    var mx = L.spd * dt;
    st.px[1] = clamp(st.px[1] + clamp(d, -mx, mx), WALL, 1 - WALL);
  }

  /* ---------- 指 ---------- */

  /* who: 0=下 1=上。x は 0〜1。指は「行き先」を決めるだけ */
  function aim(st, who, x) {
    st.want[who] = clamp(x, WALL, 1 - WALL);
  }

  function movePaddle(st, who, dt) {
    var d = st.want[who] - st.px[who];
    var mx = PSPD * dt;
    st.px[who] = clamp(st.px[who] + clamp(d, -mx, mx), WALL, 1 - WALL);
  }

  /* ---------- 1こま進める ---------- */

  function step(st, dt) {
    var ev = [];
    if (st.over) return ev;

    movePaddle(st, 0, dt);
    if (st.mode === 2) movePaddle(st, 1, dt);
    else cpu(st, dt);

    if (!st.live) {
      st.wait -= dt;
      if (st.wait <= 0) ev.push(serve(st));
      return ev;
    }

    var h = st.hane;
    var py0 = h.y;
    h.x += h.vx * dt;
    h.y += h.vy * dt;

    /* かべ */
    if (h.x < WALL && h.vx < 0) { h.x = WALL; h.vx = -h.vx; ev.push({ type: 'wall' }); }
    if (h.x > 1 - WALL && h.vx > 0) { h.x = 1 - WALL; h.vx = -h.vx; ev.push({ type: 'wall' }); }

    /* 板をまたいだか。**位置ではなく「またいだ瞬間」で見る。**
       速いとき、1こまで板を通りこしてしまう */
    for (var who = 0; who < 2; who++) {
      var ty = PY[who];
      var down = (who === 1);            /* 上の板は、上へ向かう羽根が当たる */
      var crossed = down
        ? (py0 > ty && h.y <= ty)
        : (py0 < ty && h.y >= ty);
      if (!crossed) continue;

      /* またいだ瞬間の x を出す */
      var t = (ty - py0) / (h.y - py0);
      var hx = h.x - h.vx * dt * (1 - t);
      var off = hx - st.px[who];

      if (Math.abs(off) <= PW) {
        /* 返した */
        st.rally++;
        if (st.rally > st.best) st.best = st.rally;
        if (who === 0) st.hits++;
        var sp = Math.min(SP_MAX, SP0 + SP_UP * st.rally);
        var k = off / PW;                     /* -1〜1。当てた場所 */
        h.y = ty;
        h.x = hx;
        h.vy = (who === 0 ? -sp : sp);
        h.vx = k * sp * MAXANG;
        ev.push({ type: 'hit', who: who, k: k, rally: st.rally, x: hx });
      } else {
        /* 落とした。相手に1点 */
        var win = 1 - who;
        st.pts[win]++;
        st.live = false;
        st.wait = SERVE_WAIT;
        st.server = win;
        ev.push({ type: 'point', who: win, lost: who, x: hx, rally: st.rally });
        if (st.pts[win] >= WIN_PTS) {
          st.over = true;
          st.winner = win;
          ev.push({ type: 'end', winner: win });
        }
        return ev;
      }
    }
    return ev;
  }

  return {
    LV: LV, RANK_FROM: RANK_FROM,
    PY: PY, PW: PW, PSPD: PSPD, WALL: WALL,
    SP0: SP0, SP_MAX: SP_MAX, MAXANG: MAXANG,
    WIN_PTS: WIN_PTS, SERVE_WAIT: SERVE_WAIT,
    PT_LV: PT_LV, PT_HIT: PT_HIT,
    start: start, step: step, aim: aim, score: score,
    predict: predict, rng: rng, clamp: clamp
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = HanetsukiCore;
}

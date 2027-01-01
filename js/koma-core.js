/* アフロこままわし — 回転と移動のしんぶん
 *
 * **このファイルは game/koma.html と _art/koma/measure.js の両方が読む。**
 * 強さや点の境目を実測で決めるので、遊びの中身をページ側に書いてはいけない。
 *
 * ながれ:
 *   1. まく   … 指でぐるぐる円を描く。まわした角度が、はじめの回転になる
 *   2. まわす … まるい盤の上で独楽がまわる。ほうっておくと外へ逃げる。
 *               指ではらって、まん中へ押しもどす。
 *               回転は時間で落ちる。金の輪を通すと少しもどる。
 *               盤から出る／回転が尽きる、のどちらかで終わり。
 *
 * 盤は中心(0,0)・半径1のまるい板。独楽の位置はその中の座標。
 */
var KomaCore = (function () {

  /* ---- まく ---- */
  var WIND_T = 4.0;       /* まける時間（秒） */
  var WIND_MAX = 6.0;     /* これ以上まわしても増えない（回転） */
  var SPIN0 = 0.45;       /* 何もまかなくても、これだけは回る */
  var SPIN_PER = 0.115;   /* 1回まくごとに増える回転 */

  /* ---- まわす ---- */
  /* **回転の落ちかたと、外へ逃げる力は、総あたりで実測して決めた。**
     はじめ DRAIN0=0.055 / LEAN0=0.26 にしていたら、
     9割が「盤から落ちて」終わり、回転と金の輪がかざりになっていた。
     0.070 / 0.22 にすると、落ちると回転切れが半々になり、
     **金の輪が命づなとして効きはじめる。** */
  var DRAIN0 = 0.070;     /* 1秒に落ちる回転 */
  var DRAIN_RAMP = 0.022; /* 1秒たつごとに、落ちかたが何倍ずつ速くなるか */
  var LEAN0 = 0.22;       /* 外へ逃げようとする力 */
  var LEAN_RAMP = 0.030;
  var LEAN_ROT = 1.25;    /* 逃げる向きがまわる速さ（ラジアン/秒）。
                             ぴたっと一方向だと、一度おさえたら終わりになる */
  var LEAN_LOW = 1.40;    /* 回転が落ちるほど、ふらつきが増す倍率 */
  var FRIC = 0.55;        /* 1秒あたりに残る速さ（これが無いと止まらない） */
  var PUSH = 0.62;        /* ひとはらいで加わる速さ */
  var PUSH_COOL = 0.12;   /* つぎにはらえるまで（秒）。連打よけ */
  var SPIN_MAX = 1.5;
  var EDGE = 1.0;         /* 盤のふち。ここを越えたら落ちる */

  /* ---- 金の輪 ---- */
  var RING_EVERY = 4.2;   /* 何秒ごとに出るか */
  var RING_LIFE = 5.0;    /* 消えるまで */
  var RING_R = 0.17;      /* 通ったとみなす近さ */
  var RING_SPIN = 0.34;   /* 通ったときにもどる回転 */
  var RING_AT = 0.62;     /* 出る場所の、中心からの遠さ（最大） */

  /* ---- 点 ---- */
  var PT_SEC = 10;        /* 1秒まわっているごと */
  var PT_RING = 200;      /* 金の輪ひとつ */

  function rnd(st) {       /* 種つきの乱数。実測で同じ結果を出せるように */
    st.r = (st.r * 1103515245 + 12345) & 0x7fffffff;
    return st.r / 0x7fffffff;
  }

  function start(seed) {
    return {
      r: (seed || 1) & 0x7fffffff,
      phase: 'wind',      /* wind → spin → over */
      windT: 0, turns: 0,
      spin: 0, t: 0,
      x: 0, y: 0, vx: 0, vy: 0,
      lean: 0,            /* 逃げる向き */
      cool: 0,
      ring: null, ringT: RING_EVERY,
      rings: 0, best: 0,
      over: false, why: ''
    };
  }

  /* まいている間、指がまわった角度を足す（ラジアン） */
  function wind(st, rad) {
    if (st.phase !== 'wind') return;
    st.turns += Math.abs(rad) / (Math.PI * 2);
    if (st.turns > WIND_MAX) st.turns = WIND_MAX;
  }

  /* まきおわって投げる */
  function release(st) {
    if (st.phase !== 'wind') return null;
    st.phase = 'spin';
    st.spin = SPIN0 + st.turns * SPIN_PER;
    if (st.spin > SPIN_MAX) st.spin = SPIN_MAX;
    st.lean = rnd(st) * Math.PI * 2;
    return { type: 'throw', spin: st.spin, turns: st.turns };
  }

  /* 指ではらう。dx,dy は画面の向き（長さは見ない） */
  function push(st, dx, dy) {
    if (st.phase !== 'spin' || st.over || st.cool > 0) return false;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1e-6) return false;
    st.vx += dx / d * PUSH;
    st.vy += dy / d * PUSH;
    st.cool = PUSH_COOL;
    return true;
  }

  function newRing(st) {
    var a = rnd(st) * Math.PI * 2;
    var r = 0.18 + rnd(st) * (RING_AT - 0.18);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, life: RING_LIFE };
  }

  function step(st, dt) {
    var ev = [];
    if (st.phase === 'wind') {
      st.windT += dt;
      if (st.windT >= WIND_T) {
        var e = release(st);
        if (e) { ev.push(e); ev.push({ type: 'timeup' }); }
      }
      return ev;
    }
    if (st.phase !== 'spin' || st.over) return ev;

    st.t += dt;
    if (st.cool > 0) st.cool -= dt;

    /* 回転はだんだん速く落ちる。**これが無いと、うまい人は永久に回せる** */
    var drain = DRAIN0 * (1 + st.t * DRAIN_RAMP);
    st.spin -= drain * dt;

    /* 外へ逃げる力。回転が落ちるほど強くなる */
    var weak = 1 + (1 - Math.min(1, st.spin)) * LEAN_LOW;
    var lean = LEAN0 * (1 + st.t * LEAN_RAMP) * weak;
    st.lean += LEAN_ROT * dt;
    st.vx += Math.cos(st.lean) * lean * dt;
    st.vy += Math.sin(st.lean) * lean * dt;

    var k = Math.pow(FRIC, dt);
    st.vx *= k; st.vy *= k;
    st.x += st.vx * dt;
    st.y += st.vy * dt;

    /* 金の輪 */
    st.ringT -= dt;
    if (!st.ring && st.ringT <= 0) {
      st.ring = newRing(st);
      st.ringT = RING_EVERY;
      ev.push({ type: 'ring', x: st.ring.x, y: st.ring.y });
    }
    if (st.ring) {
      st.ring.life -= dt;
      var dx = st.x - st.ring.x, dy = st.y - st.ring.y;
      if (Math.sqrt(dx * dx + dy * dy) < RING_R) {
        st.rings++;
        st.spin += RING_SPIN;
        if (st.spin > SPIN_MAX) st.spin = SPIN_MAX;
        ev.push({ type: 'got', x: st.ring.x, y: st.ring.y, n: st.rings });
        st.ring = null;
      } else if (st.ring.life <= 0) {
        ev.push({ type: 'gone' });
        st.ring = null;
      }
    }

    var d = Math.sqrt(st.x * st.x + st.y * st.y);
    if (d > st.best) st.best = d;
    if (d >= EDGE) {
      st.over = true; st.why = 'off';
      ev.push({ type: 'end', why: 'off', t: st.t });
    } else if (st.spin <= 0) {
      st.spin = 0;
      st.over = true; st.why = 'stop';
      ev.push({ type: 'end', why: 'stop', t: st.t });
    }
    return ev;
  }

  function score(st) {
    return Math.floor(st.t * PT_SEC) + st.rings * PT_RING;
  }

  return {
    WIND_T: WIND_T, WIND_MAX: WIND_MAX, SPIN_MAX: SPIN_MAX,
    EDGE: EDGE, RING_R: RING_R, PUSH_COOL: PUSH_COOL,
    PT_SEC: PT_SEC, PT_RING: PT_RING,
    start: start, wind: wind, release: release, push: push,
    step: step, score: score
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = KomaCore;
}

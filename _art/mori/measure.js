/* =========================================================================
   アフロ盛り のむずかしさを実測する

       node _art/mori/measure.js [回数]      （既定 3000）

   game/mori.html の決まりと数字をそのまま写してある。
   変えたときは、こちらも合わせて直して測りなおすこと。

   このゲームの肝は「ふるえ出した瞬間に、限界が分かる」ところにある。
   ふるえ出すのは s が lim*warn に達したとき。warn はキャラごとに固定なので、
   ふるえた瞬間に lim = s / warn が確定する。
   **つまり、ふるえてから限界までの持ち時間が、そのキャラのむずかしさ。**

     ふくらむ速さ  ds/dt = G0 + G1 * (s - 1)
     これを解くと  s(t) = (s0 + a/b) * e^(b t) - a/b     a = G0 - G1, b = G1

   持ち時間（ふるえ→爆発）を出すと:

     アフワ   lim 約1.97 warn .70 → 約 0.78 秒   ゆったり
     チャフワ lim 約2.30 warn .80 → 約 0.46 秒
     ギンマ   lim 約2.45 warn .84 → 約 0.37 秒   ただし lim の幅が広い
     ブルマ   lim 約2.85 warn .88 → 約 0.32 秒   一瞬

   人の側は「ふるえてから何秒ねばるか」を選ぶ。
   反応の遅さ（react）がそのまま持ち時間を食うので、
   **反応が遅い人はブルマでは必ず爆発する。** そこが腕前の差になる。
   ========================================================================= */

var TURNS = 5;
var LAST_X = 2;
var G0 = 0.55, G1 = 0.35;

var CHARA = {
  afuwa:   { nm: 'アフワ',   lo: 1.70, hi: 2.25, warn: 0.70 },
  chafuwa: { nm: 'チャフワ', lo: 2.00, hi: 2.60, warn: 0.78 },
  ginma:   { nm: 'ギンマ',   lo: 1.85, hi: 3.05, warn: 0.80 },
  buruma:  { nm: 'ブルマ',   lo: 2.45, hi: 3.25, warn: 0.83 }
};
var ORDER = ['afuwa', 'chafuwa', 'ginma', 'buruma', 'buruma'];

/* 腕前3段。
     react … ふるえを見てから指が離れるまで（秒）
     greed … 持ち時間ぜんぶのうち、どこまで攻めるか（1.0 で限界ちょうど）
     err   … 持ち時間の見積もりのずれ（±の割合）
     pre   … ふるえを待たずに、こわくなって先に離してしまう割合 */
var SKILLS = [
  { nm: 'てきとうに離す人', react: 0.55, greed: 1.06, err: 0.35, pre: 0.42 },
  { nm: 'ふつうに遊ぶ人',   react: 0.30, greed: 0.92, err: 0.15, pre: 0.08 },
  { nm: '上手い人',         react: 0.14, greed: 0.97, err: 0.04, pre: 0.00 }
];

var A = G0 - G1, B = G1, K = A / B;

/* s0 から t 秒たったときの大きさ */
function grow(s0, t) { return (s0 + K) * Math.exp(B * t) - K; }
/* s0 から s1 まで何秒かかるか */
function span(s0, s1) { return Math.log((s1 + K) / (s0 + K)) / B; }

function pts(s) { return Math.round((s - 1) * 100); }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

/* 1回ぶん。点を返す（爆発したら0） */
function turnScore(key, sk) {
  var c = CHARA[key];
  var lim = c.lo + Math.random() * (c.hi - c.lo);
  var warnS = lim * c.warn;

  /* こわくなって、ふるえる前に離した */
  if (Math.random() < sk.pre) {
    return pts(1.1 + Math.random() * Math.max(0.05, warnS - 1.1));
  }

  var win = span(warnS, lim);                       /* 持ち時間 */
  var est = win * (1 + (Math.random() * 2 - 1) * sk.err);   /* 本人の見積もり */
  var frac = clamp((1 - sk.react / Math.max(0.02, est)) * sk.greed, 0, 1.6);

  var hold = frac * win + sk.react;                 /* 実際に押していた時間 */
  if (hold >= win) { return 0; }                    /* 爆発 */
  return pts(grow(warnS, hold));
}

function play(sk) {
  var sum = 0, booms = 0;
  for (var i = 0; i < TURNS; i++) {
    var p = turnScore(ORDER[i], sk);
    if (p === 0) { booms++; }
    sum += p * (i === TURNS - 1 ? LAST_X : 1);
  }
  return { sum: sum, booms: booms };
}

function med(a) {
  a = a.slice().sort(function (x, y) { return x - y; });
  return a[a.length >> 1];
}

var N = parseInt(process.argv[2], 10) || 3000;

console.log('アフロ盛り 実測　' + N + '回ずつ　' + TURNS + '回勝負（さいごは' + LAST_X + '倍）');
console.log('出る順: ' + ORDER.map(function (k) { return CHARA[k].nm; }).join(' → '));
console.log('');

console.log('■ キャラごとの「ふるえてから爆発までの持ち時間」');
console.log('  キャラ      限界           ふるえ出す  持ち時間(秒)   満点');
Object.keys(CHARA).forEach(function (k) {
  var c = CHARA[k];
  var mid = (c.lo + c.hi) / 2;
  var w = mid * c.warn;
  console.log('  ' + c.nm.padEnd(10) +
    (c.lo.toFixed(2) + '〜' + c.hi.toFixed(2)).padStart(12) +
    String(Math.round(c.warn * 100) + '%').padStart(11) +
    span(w, mid).toFixed(2).padStart(13) +
    String(pts(mid)).padStart(8));
});

console.log('');
console.log('■ 腕前ごとの合計点');
console.log('  腕前                  点(中央)  点(平均)  爆発(5回中)  最高点');
var table = {};
SKILLS.forEach(function (s) {
  var ss = [], bs = 0, best = 0;
  for (var i = 0; i < N; i++) {
    var r = play(s);
    ss.push(r.sum); bs += r.booms;
    if (r.sum > best) { best = r.sum; }
  }
  table[s.nm] = med(ss);
  console.log('  ' + s.nm.padEnd(22) +
    String(med(ss)).padStart(7) +
    String(Math.round(ss.reduce(function (a, b) { return a + b; }, 0) / N)).padStart(10) +
    (bs / N).toFixed(2).padStart(11) +
    String(best).padStart(9));
});

console.log('');
console.log('■ キャラ1回ぶんの点（上手い人／ふつうの人）');
console.log('  キャラ      上手い(中央)  ふつう(中央)  上手い人の爆発率');
Object.keys(CHARA).forEach(function (k) {
  var a = [], b = [], boom = 0;
  for (var i = 0; i < N; i++) {
    var x = turnScore(k, SKILLS[2]);
    if (x === 0) { boom++; }
    a.push(x);
    b.push(turnScore(k, SKILLS[1]));
  }
  console.log('  ' + CHARA[k].nm.padEnd(10) +
    String(med(a)).padStart(11) + String(med(b)).padStart(14) +
    (boom * 100 / N).toFixed(0).padStart(16) + '%');
});

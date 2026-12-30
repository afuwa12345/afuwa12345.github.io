/* ============================================================
   アフロだるまの、成績の境目を決めるための実測

       node _art/daruma/measure.js [回数]

   歩く速さ・間（ま）・戻される距離・点は ../../js/daruma-core.js を読む。
   **ここには写さない。** 写すと、片方だけ直したときに数字が嘘になる。

   相手のいないゲームなので強さの段は要らないが、
   **境目は勘で決めない**（手順書の決まり）。
   このゲームで効くのは**指を放す反応の遅さ**だけなので、そこを3段にする:

     はじめて触る人 … 420ms
     ふつうに遊ぶ人 … 260ms
     さっと放せる人 … 170ms

   にせの指のやりかた（どの段も同じ）:
     ・合図（warn）が見えたら、反応ぶんおくれて指を放す
     ・かかしが背を向けたら（back）、反応ぶんおくれてまた押す
     ・見つかって動けなくなったあと（free）も、反応ぶんおくれて押す
   合図から振りむくまでの間より反応が遅ければ、**動いたまま振りむかれて捕まる**。
   ゴールに近づくほどその間が短くなるので、遅い人ほど終盤で止められる。
   ============================================================ */

var path = require('path');
var ROOT = path.join(__dirname, '..', '..');
var C = require(path.join(ROOT, 'js', 'daruma-core.js')).DarumaCore;

/* 腕前のちがいは「**合図のあと、どこまで歩きつづけるか**」。
   このゲームでいちばん時間を食うのは、かかしが背を向けるのを待つ間なので、
   反応が速いだけの人は速くならない（早く止まるぶん、進まない）。
   上手い人は、合図のあと**振りむく直前まで歩いて**から放す。

     はじめて触る人 … 合図を見てから放す（420ms、ばらつき130ms）
     ふつうに遊ぶ人 … 間を見こして、振りむく0.25秒前をねらう
     ねらって放す人 … 0.10秒前をねらう
     ［ぴったり］   … 0.02秒前。**人には出せない上限のめやす**

   margin が null の人は「見てから放す」。数字のある人は、
   その面の間（ま）を知っている前提で、そこから margin だけ手前をねらう。 */
var LEVELS = [
  { name: 'はじめて触る人', margin: null, react: 0.420, sd: 0.130, resume: 0.42 },
  { name: 'ふつうに遊ぶ人', margin: 0.25, react: 0, sd: 0.060, resume: 0.22 },
  { name: 'ねらって放す人', margin: 0.10, react: 0, sd: 0.035, resume: 0.15 },
  { name: '［ぴったり］',   margin: 0.02, react: 0, sd: 0,     resume: 0 }
];

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* いつも同じ速さで反応するのではなく、たまに大きく遅れるのが本当の指に近い */
function gauss(rnd) {
  var u = 1 - rnd(), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function run(L, seed) {
  var rnd = mulberry(seed * 104729 + 11);
  var g = C.game();
  function jitter(sd) { return sd ? gauss(rnd) * sd : 0; }
  for (var n = 1; n <= C.STAGES; n++) {
    var c = C.conf(n);
    var st = C.start(c, seed * 31 + n);
    var goAt = 0, stopAt = Infinity;
    while (!st.done) {
      var holding = st.t >= goAt && st.t < stopAt;
      var ev = C.step(st, C.DT, holding);
      for (var i = 0; i < ev.length; i++) {
        var k = ev[i].kind;
        if (k === 'warn') {
          var wait;
          if (L.margin === null) {
            wait = L.react + jitter(L.sd);          /* 見てから放す */
          } else {
            wait = ev[i].lead - L.margin + jitter(L.sd);  /* 直前をねらう */
          }
          if (wait < 0) wait = 0;
          stopAt = st.t + wait;
        } else if (k === 'back' || k === 'free') {
          goAt = st.t + L.resume + jitter(L.sd * 0.5);
          stopAt = Infinity;
        } else if (k === 'caught') {
          stopAt = Infinity;
        }
      }
    }
    g.score += C.points(c, st.t);
    g.caught += st.caught;
    g.time += st.t;
  }
  return g;
}

function med(a) { var b = a.slice().sort(function (p, q) { return p - q; }); return b[(b.length / 2) | 0]; }
function pct(a, q) { var b = a.slice().sort(function (p, q2) { return p - q2; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }
function pad(s, n) { while (s.length < n) s += ' '; return s; }
function num(v, n) { var s = String(v); while (s.length < n) s = ' ' + s; return s; }

var N = parseInt(process.argv[2], 10) || 300;

console.log('道の長さ ' + C.GOAL + '　歩く速さ ' + C.SPEED + '（まっすぐで '
          + (C.GOAL / C.SPEED).toFixed(1) + '秒）　見つかると ' + C.BACK + '戻る');
console.log('');
console.log('面ごとのかかしの癖');
for (var n = 1; n <= C.STAGES; n++) {
  var c = C.conf(n);
  console.log('  ' + n + '面  背中 ' + c.backMin.toFixed(1) + '〜' + c.backMax.toFixed(1) + '秒'
            + '　合図から振りむくまで ' + c.lead0.toFixed(2) + '→' + c.lead1.toFixed(2) + '秒'
            + '　向いている ' + c.faceMin.toFixed(1) + '〜' + c.faceMax.toFixed(1) + '秒'
            + '　par ' + c.par + '秒');
}
console.log('');
console.log('腕前               点(中央)   点(上1割)   かかった秒   見つかった回数');
console.log('------------------------------------------------------------------------');

LEVELS.forEach(function (L) {
  var sc = [], tm = [], ca = [];
  for (var i = 0; i < N; i++) {
    var g = run(L, i + 1);
    sc.push(g.score); tm.push(g.time); ca.push(g.caught);
  }
  console.log(pad(L.name, 16) + num(med(sc), 9) + num(pct(sc, 0.9), 12)
            + num(med(tm).toFixed(1), 13) + num(med(ca), 17));
});

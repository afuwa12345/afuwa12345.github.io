/* ============================================================
   アフロおどりの、成績の境目を決めるための実測

       node _art/odori/measure.js [回数]

   譜面と採点は ../../js/odori-core.js、曲は ../../js/afro-sfx.js を読む。
   **どちらもここに写さない。** 写すと、片方だけ直したときに数字が嘘になる。

   afro-sfx.js はブラウザ向けの1枚（window.Sfx に入れて終わる）なので、
   node では**にせの window を作って読みこみ**、Sfx.pattern('odori') で
   16歩の並びを取り出している。こうしておけば、曲を直したら譜面も
   実測もいっしょに変わる。

   腕前のちがいは「タップがどれだけずれるか」だけ:
     はじめて触る人 … ずれ ±120ms くらい、ときどき押し忘れる
     ふつうに遊ぶ人 … ずれ ±55ms
     合わせられる人 … ずれ ±22ms

   出た点の中央値から、境目は人が決める。勘で決めないこと（手順書の決まり）。
   ============================================================ */

var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..', '..');
var C = require(path.join(ROOT, 'js', 'odori-core.js')).OdoriCore;

/* ---------- 曲を、ブラウザのファイルから借りてくる ---------- */

function loadSfx() {
  var src = fs.readFileSync(path.join(ROOT, 'js', 'afro-sfx.js'), 'utf8');
  var win = {};
  var store = {};
  var localStorage = {
    getItem: function (k) { return k in store ? store[k] : null; },
    setItem: function (k, v) { store[k] = String(v); }
  };
  /* AudioContext は渡さない。音は鳴らないが、pattern() は表を返すだけなので要らない */
  new Function('window', 'localStorage', src)(win, localStorage);
  if (!win.Sfx || !win.Sfx.pattern) {
    throw new Error('afro-sfx.js から Sfx.pattern が取れない。あちらを直したら、ここも見ること');
  }
  return win.Sfx;
}

var Sfx = loadSfx();
var PAT = Sfx.pattern('odori');
if (!PAT) throw new Error("SONGS['odori'] が無い");

var CHART = C.chart(PAT);
var SPB = 60 / PAT.bpm / 4;

/* ---------- 腕前 ---------- */

var LEVELS = [
  { name: 'はじめて触る人', sd: 0.120, skip: 0.10 },
  { name: 'ふつうに遊ぶ人', sd: 0.055, skip: 0.02 },
  { name: '合わせられる人', sd: 0.022, skip: 0.002 }
];

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 正規分布のずれ（箱ミュラー）。いつも同じずれ幅ではなく、
   たまに大きく外すのが本当の指に近い */
function gauss(rnd) {
  var u = 1 - rnd(), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function play(L, seed) {
  var rnd = mulberry(seed * 7919 + 13);
  var st = C.start(CHART.length), i;
  for (i = 0; i < CHART.length; i++) {
    if (rnd() < L.skip) { C.miss(st); continue; }   /* 押し忘れ */
    var dt = gauss(rnd) * L.sd;
    var j = C.judge(dt);
    if (j) C.hit(st, j); else C.miss(st);
  }
  return st;
}

/* ---------- まとめ ---------- */

function med(a) {
  var b = a.slice().sort(function (p, q) { return p - q; });
  return b[(b.length / 2) | 0];
}
function pct(a, q) {
  var b = a.slice().sort(function (p, q2) { return p - q2; });
  return b[Math.min(b.length - 1, Math.floor(b.length * q))];
}
function pad(s, n) { while (s.length < n) s += ' '; return s; }
function num(v, n) { var s = String(v); while (s.length < n) s = ' ' + s; return s; }

var N = parseInt(process.argv[2], 10) || 60;

console.log('曲 odori  bpm ' + PAT.bpm + '  1歩 ' + (SPB * 1000).toFixed(1) + 'ms');
console.log('音ぷ ' + CHART.length + '個  長さ ' + (C.BARS * C.STEPS * SPB).toFixed(1) + '秒'
          + '  ぜんぶぴったりで ' + C.perfectScore(CHART.length) + '点');
console.log('判定の幅 ぴったり±' + (C.W_PERF * 1000) + ' / よし±' + (C.W_GOOD * 1000)
          + ' / おしい±' + (C.W_OK * 1000) + 'ms');
console.log('1段 ' + N + '回ずつ');
console.log('');
console.log('腕前               点(中央)   点(上1割)   ぴったり   よし   おしい   ミス   最大つなぎ');
console.log('--------------------------------------------------------------------------------------');

LEVELS.forEach(function (L) {
  var sc = [], p = [], g = [], o = [], m = [], cb = [];
  for (var i = 0; i < N; i++) {
    var st = play(L, i + 1);
    sc.push(st.score); p.push(st.n.perfect); g.push(st.n.good);
    o.push(st.n.ok); m.push(st.n.miss); cb.push(st.best);
  }
  console.log(pad(L.name, 16) + num(med(sc), 9) + num(pct(sc, 0.9), 12)
            + num(med(p), 11) + num(med(g), 7) + num(med(o), 9)
            + num(med(m), 7) + num(med(cb), 13));
});

/* レーンの散らばりも見ておく。1本に寄っていたら譜面として失敗 */
var lane = [0, 0, 0, 0];
CHART.forEach(function (n) { lane[n.lane]++; });
console.log('');
console.log('レーンごとの音ぷ数 ' + lane.join(' / ') + '（かたよっていたら laneOf を見なおす）');

/* 連続する音ぷの間が、指で押せる速さか */
var tight = 0, min = 99;
for (var i = 1; i < CHART.length; i++) {
  var d = (CHART[i].t - CHART[i - 1].t) * SPB;
  if (d > 0 && d < min) min = d;
  if (d > 0 && d < 0.12) tight++;
}
console.log('いちばん短い間 ' + (min * 1000).toFixed(0) + 'ms　120ms より短い所 ' + tight + 'か所');

/* ============================================================
   アフロとばしの、成績の境目を決めるための実測

       node _art/tobashi/measure.js [回数]

   放物線・当たり・点は ../../js/tobashi-core.js を読む。
   **ここには写さない。** 写すと、片方だけ直したときに数字が嘘になる。

   相手のいないゲームなので強さの段は要らないが、
   **境目は勘で決めない**（手順書の決まり）。腕前のちがいは
   「ねらいがどれだけずれるか」だけにしてある:

     はじめて触る人 … 角度 ±12度 / 力 ±25%
     ふつうに遊ぶ人 … 角度 ±5度  / 力 ±10%
     ねらえる人     … 角度 ±2度  / 力 ±4%

   にせの指のねらいかた:
     1. のこっている的ぜんぶについて、ぴったり当てる投げかたを出す
     2. その投げかたを面の写しの上でためして、**入る点がいちばん高いもの**を選ぶ
        （途中の的に当たる道、風船を先に割る道が、ここで自然に選ばれる）
     3. 選んだ投げかたを、上のぶれ幅でずらして放す
   どの腕前も1と2は同じ。**ちがうのは3のぶれだけ。**
   ============================================================ */

var path = require('path');
var ROOT = path.join(__dirname, '..', '..');
var C = require(path.join(ROOT, 'js', 'tobashi-core.js')).TobashiCore;

var LEVELS = [
  { name: 'はじめて触る人', deg: 12, pow: 0.25 },
  { name: 'ふつうに遊ぶ人', deg: 5,  pow: 0.10 },
  { name: 'ねらえる人',     deg: 2,  pow: 0.04 },
  /* ぶれゼロ。**人には出せない上限のめやす。**
     ここに近い点が出たら、境目が甘すぎるということ */
  { name: '［ぶれなし］',   deg: 0,  pow: 0 }
];

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* いつも同じだけ外すのではなく、たまに大きく外すのが本当の指に近い */
function gauss(rnd) {
  var u = 1 - rnd(), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* どこをねらうか。
   のこっている的ぜんぶについて「ぴったり当てる投げかた」を出し、
   **その通りに投げたら何点入るかを写しの上で1回ためして**、
   いちばん高いものを選ぶ。
   こうすると「ニンジンをねらうと、途中の的にも当たる」「風船を先に割ると
   あとが倍になる」といった、人が見れば分かる得な投げかたを選ぶようになる。
   どの腕前もこの考えかたは同じで、**ちがうのは手もとのぶれだけ**。
   ねらいが良くても指がぶれると連鎖が崩れるので、ここで差が出る */
function plan(s) {
  var best = null;
  for (var i = 0; i < s.targets.length; i++) {
    var t = s.targets[i];
    if (t.dead) continue;
    var a = C.aim(t.x, t.y, s.wind);
    if (!a) continue;                             /* 届かない的 */
    var trial = C.clone(s);
    var v = C.fromAim(a.angle, a.power);
    var f = C.flight(v.vx, v.vy);
    while (f.alive) C.advance(f, trial, 0.25);
    /* 同じ点なら、弱い力のほう（外しにくい）を選ぶ */
    var val = f.score - a.power * 50;
    if (!best || val > best.val) best = { val: val, aim: a, target: t };
  }
  return best;
}

function play(L, seed) {
  var rnd = mulberry(seed * 104729 + 7);
  var st = C.start();
  var reach = 0, lost = 0;

  for (var n = 1; n <= C.STAGES; n++) {
    var s = C.stage(n);
    st.stage = n;
    st.fling = 0;
    while (st.fling < s.flings) {
      var p = plan(s);
      if (!p) break;            /* のこりが届かない的だけ。放しても意味がない */
      st.fling++;
      var ang = p.aim.angle + gauss(rnd) * L.deg * Math.PI / 180;
      var pw = p.aim.power * (1 + gauss(rnd) * L.pow);
      var v = C.fromAim(ang, pw);
      var f = C.flight(v.vx, f_zero(v));
      while (f.alive) C.advance(f, s, 0.25);
      st.score += f.score;
      st.hits += f.chain;
      if (C.cleared(s)) {
        st.score += C.clearBonus(st, s);
        st.cleared++;
        break;
      }
    }
    if (!C.cleared(s)) lost++;
    reach = n;
  }
  st.reach = reach;
  return st;
}
/* flight(vx, vy) に渡す vy。読みやすさのために分けただけ */
function f_zero(v) { return v.vy; }

function med(a) { var b = a.slice().sort(function (p, q) { return p - q; }); return b[(b.length / 2) | 0]; }
function pct(a, q) { var b = a.slice().sort(function (p, q2) { return p - q2; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }
function pad(s, n) { while (s.length < n) s += ' '; return s; }
function num(v, n) { var s = String(v); while (s.length < n) s = ' ' + s; return s; }

var N = parseInt(process.argv[2], 10) || 200;

console.log('世界 ' + C.W + 'x' + C.H + '　落ちる強さ ' + C.G + '　いちばん速く ' + C.VMAX);
console.log('1面 ' + C.FLINGS + '回　ぜんぶで ' + C.STAGES + '面');
console.log('');
console.log('面ごとの的（面, 数, 中身, 風）');
var full = 0;
for (var n = 1; n <= C.STAGES; n++) {
  var s = C.stage(n);
  var kinds = {};
  s.targets.forEach(function (t) { kinds[t.kind] = (kinds[t.kind] || 0) + 1; });
  var reachable = s.targets.filter(function (t) { return !!C.aim(t.x, t.y, s.wind); }).length;
  console.log('  ' + n + '面  的' + s.targets.length + '（届く ' + reachable + '）  '
            + Object.keys(kinds).map(function (k) { return k + 'x' + kinds[k]; }).join(' ')
            + '  風 ' + s.wind.toFixed(0));
  full += s.targets.reduce(function (a, t) { return a + C.PT[t.kind]; }, 0);
}
console.log('  （的の点だけを足すと ' + full + '点。連鎖・倍・のこり回数のぶんは別）');
console.log('');
console.log('腕前               点(中央)   点(上1割)   当てた的   消しきった面');
console.log('--------------------------------------------------------------------------------');

LEVELS.forEach(function (L) {
  var sc = [], hit = [], rc = [], cl = [];
  for (var i = 0; i < N; i++) {
    var st = play(L, i + 1);
    sc.push(st.score); hit.push(st.hits); rc.push(st.reach); cl.push(st.cleared);
  }
  console.log(pad(L.name, 16) + num(med(sc), 9) + num(pct(sc, 0.9), 12)
            + num(med(hit), 11) + num(med(cl), 13) + ' / ' + C.STAGES + '面');
});

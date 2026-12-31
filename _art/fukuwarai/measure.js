/* アフロふくわらいの強さを実測する。
       node _art/fukuwarai/measure.js [回数]
   ゲーム本体と同じ js/fukuwarai-core.js を読む。ここで出た数字から、
   game/fukuwarai.html の成績の境目を決める。**目分量で決めない。**

   ふくわらいで差がつくのは、指の速さではなく

     ・どれだけ正しい場所を覚えているか（ずれの大きさ sd）
     ・かたむいた顔に、ちゃんと合わせられるか（tilt）
     ・揺れている顔を、放す瞬間で読めるか（lag）

   の3つ。とくに2つめは大きい。慣れていない人は、顔がかたむいていても
   まっすぐの顔のつもりで置いてしまう。 */
var C = require('../../js/fukuwarai-core.js');

var LEVELS = [
  { name: 'はじめて触る人', sd: 0.075, tilt: 0.40, lag: 0.40 },
  { name: 'ふつうに遊ぶ人', sd: 0.045, tilt: 0.72, lag: 0.25 },
  { name: 'ねらって置く人', sd: 0.026, tilt: 0.90, lag: 0.14 },
  { name: '［ぴったり］',   sd: 0.004, tilt: 1.00, lag: 0.02 }
];

var STEP = 1.8;   /* パーツ1個にかける秒 */

function rnd(st) {               /* 同じ種なら同じ結果になる乱数 */
  st.s = (st.s * 1103515245 + 12345) & 0x7fffffff;
  return st.s / 0x7fffffff;
}
function gauss(st, sd) {         /* ずれは正規分布で */
  var u = rnd(st) || 1e-9, v = rnd(st);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd;
}

function playRound(lv, n, st) {
  var c = C.conf(n), placed = [], t = 0;
  for (var i = 0; i < C.ORDER.length; i++) {
    var key = C.ORDER[i], s = C.SPOT[key];
    /* **先に時計を進めてから、ねらう。** つまんだその時の顔を見て決めるので。
       （ここを逆にすると、lag ではなく1個ぶんの間が丸ごとずれて、
         上手い人まで揺れに振りまわされた） */
    t += STEP * (0.6 + rnd(st) * 0.8);
    /* ねらう場所。かたむきを読めていないほど、まっすぐの顔のつもりになる */
    var aim = C.rotate(s.x, s.y, C.angleAt(c, t) * lv.tilt);
    var lx = aim.x + gauss(st, lv.sd);
    var ly = aim.y + gauss(st, lv.sd);
    /* ねらってから放すまでに、顔は揺れて動いている */
    placed.push(C.place(c, t + lv.lag, key, lx, ly));
  }
  return { pt: C.roundScore(placed), placed: placed };
}

function play(lv, seed) {
  var st = { s: seed }, total = 0, zero = 0, far = 0;
  for (var n = 1; n <= C.ROUNDS; n++) {
    var r = playRound(lv, n, st);
    total += r.pt;
    for (var i = 0; i < r.placed.length; i++) {
      if (r.placed[i].pt === 0) zero++;
      far += r.placed[i].d;
    }
  }
  return { pt: total, zero: zero, far: far / (C.ROUNDS * C.ORDER.length) };
}

var runs = parseInt(process.argv[2], 10) || 400;
function pick(a, p) { return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }

console.log('');
console.log('アフロふくわらい  ' + runs + '回ずつ（満点 ' +
            ((C.PT * C.ORDER.length + C.SYM) * C.ROUNDS) + '点）');
console.log('');
console.log(['腕前'.padEnd(16), '点(中央)'.padStart(10), '点(上1割)'.padStart(11),
             '平均のずれ'.padStart(12), '0点だった数'.padStart(13)].join(''));
console.log('-'.repeat(74));
LEVELS.forEach(function (lv, k) {
  var pts = [], zero = 0, far = 0;
  for (var i = 0; i < runs; i++) {
    var r = play(lv, 7777 + i * 131 + k * 999331);
    pts.push(r.pt); zero += r.zero; far += r.far;
  }
  pts.sort(function (a, b) { return a - b; });
  console.log([lv.name.padEnd(16),
               String(pick(pts, 0.5)).padStart(10),
               String(pick(pts, 0.9)).padStart(11),
               (far / runs).toFixed(3).padStart(12),
               (zero / runs).toFixed(1).padStart(13)].join(''));
});
console.log('');

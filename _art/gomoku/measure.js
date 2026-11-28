/* 強さの実測。腕前ちがいの打ち手2人に、10段それぞれと戦わせる。
   使い方: node gomoku-measure.js [1段あたりの局数] */
var E = require('./engine.js');
var N = E.N, ME = E.ME, CP = E.CP;

var GAMES = parseInt(process.argv[2], 10) || 300;

/* 再現できる乱数（毎回おなじ結果にしたいので） */
function rngOf(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* 打ち手A「てきとうに打つ人」
   5つにできるのは見逃さない。相手のリーチは8割ふさぐ。
   それ以外は、半分は近くにてきとう、半分は自分の形をのばす */
function playerA(b, rnd) {
  var ms = E.cands(b, 1);
  var w = E.winCells(b, ME, ms);
  if (w.length) { return w[0]; }
  var l = E.winCells(b, CP, ms);
  if (l.length && rnd() < 0.8) { return l[0]; }
  if (rnd() < 0.5) { return ms[rnd() * ms.length | 0]; }
  var best = -Infinity, pick = ms[0];
  for (var k = 0; k < ms.length; k++) {
    var s = E.cellScore(b, ms[k], ME) * (1 + (rnd() - 0.5) * 0.5);
    if (s > best) { best = s; pick = ms[k]; }
  }
  return pick;
}

/* 打ち手B「考えて打つ人」
   リーチは必ずふさぐ。両取りも見る。攻めと守りを両方見て打つ */
function playerB(b, rnd) {
  var ms = E.cands(b, 2);
  var w = E.winCells(b, ME, ms);
  if (w.length) { return w[0]; }
  var l = E.winCells(b, CP, ms);
  if (l.length) { return l[0]; }
  var mine = E.forkCells(b, ME, ms);
  if (mine.length) { return mine[0]; }
  var theirs = E.forkCells(b, CP, ms);
  if (theirs.length) { return theirs[0]; }
  var best = -Infinity, pick = ms[0];
  for (var k = 0; k < ms.length; k++) {
    var s = E.cellScore(b, ms[k], ME) + E.cellScore(b, ms[k], CP) * 1.0;
    s *= 1 + (rnd() - 0.5) * 0.06;
    if (s > best) { best = s; pick = ms[k]; }
  }
  return pick;
}

/* 1局。アフワ（人）が先手。返り値 1=人の勝ち 2=ブルマの勝ち 0=ひきわけ */
function game(human, L, rnd) {
  var b = new Array(N * N).fill(0);
  var turn = ME, moves = 0;
  while (moves < N * N) {
    var i = turn === ME ? human(b, rnd) : E.think(b, L, rnd);
    if (i < 0 || b[i]) {
      /* 置けない手を返したら、空いているところへ */
      var free = [];
      for (var k = 0; k < b.length; k++) { if (!b[k]) { free.push(k); } }
      if (!free.length) { break; }
      i = free[rnd() * free.length | 0];
    }
    b[i] = turn; moves++;
    if (E.winLine(b, i)) { return { w: turn, moves: moves }; }
    turn = turn === ME ? CP : ME;
  }
  return { w: 0, moves: moves };
}

console.log('1段あたり ' + GAMES + ' 局（打ち手ごと）');
console.log('段  名まえ      A勝率  B勝率  平均手数  1局ms');
var rows = [];
for (var lv = 1; lv <= 10; lv++) {
  var L = E.LV[lv - 1];
  var out = [];
  var t0 = Date.now(), totalMoves = 0, winMoves = [];
  [playerA, playerB].forEach(function (human, idx) {
    var win = 0;
    for (var g = 0; g < GAMES; g++) {
      var r = game(human, L, rngOf(lv * 100000 + idx * 50000 + g));
      totalMoves += r.moves;
      if (r.w === ME) { win++; if (idx === 0) { winMoves.push(r.moves); } }
    }
    out.push(Math.round(win / GAMES * 100));
  });
  var ms = (Date.now() - t0) / (GAMES * 2);
  var avg = Math.round(totalMoves / (GAMES * 2));
  rows.push([lv, L.nm, out[0], out[1], avg, ms]);
  console.log('Lv%s %s  %s%%  %s%%   %s手    %s',
    String(lv).padEnd(2), L.nm.padEnd(8), String(out[0]).padStart(3),
    String(out[1]).padStart(3), String(avg).padStart(3), ms.toFixed(1));
}

/* 勝ったときの手数のちらばり（点数の設計に使う） */
var mv = [];
for (var g = 0; g < 400; g++) {
  var r = game(playerB, E.LV[4], rngOf(777000 + g));
  if (r.w === ME) { mv.push(Math.ceil(r.moves / 2)); }
}
mv.sort(function (a, b) { return a - b; });
if (mv.length) {
  console.log('\nLv5 に B が勝ったときの「自分の手数」: 最短 %d / 下1/4 %d / まん中 %d / 上1/4 %d / 最長 %d（%d局）',
    mv[0], mv[(mv.length * 0.25) | 0], mv[(mv.length / 2) | 0], mv[(mv.length * 0.75) | 0], mv[mv.length - 1], mv.length);
}

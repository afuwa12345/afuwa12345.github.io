/* アフロもちつきの成績の境目を、実際に遊ばせて決める。
 *
 *     node _art/mochi/measure.js 400
 *
 * 目分量で境目を決めない。腕前のちがう4人に何百回も遊んでもらって、
 * 出てきた点を見てから game/mochi.html の grades を書く。
 *
 * 人の模型（拍もののゲームなので、ほぼ「拍からのずれ」だけで決まる）:
 *   sd      … 拍からのずれのばらつき（秒）
 *   bias    … いつも遅れるぶん（秒）。人は拍より少しあとに叩く
 *   confuse … つくとかえすを取りちがえる率（ここが「失敗」になる）
 *   forget  … そもそも手が出ない率
 */
var path = require('path');
var C = require(path.join(__dirname, '..', '..', 'js', 'mochi-core.js'));

var LEVELS = [
  { name: 'はじめて触る人', sd: 0.150, bias: 0.055, confuse: 0.17, forget: 0.11 },
  { name: 'ふつうに遊ぶ人', sd: 0.090, bias: 0.030, confuse: 0.055, forget: 0.040 },
  { name: 'ねらって叩く人', sd: 0.048, bias: 0.012, confuse: 0.015, forget: 0.012 },
  { name: '［ぴったり］',   sd: 0.005, bias: 0.000, confuse: 0.000, forget: 0.000 }
];

var DT = 1 / 240;

function gauss() {
  var u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* その臼のあいだに、この人がいつ何をするかを先に決めておく */
function plan(st, lv) {
  var out = [];
  for (var i = 0; i < C.BEATS; i++) {
    if (Math.random() < lv.forget) continue;
    var kind = C.kindOf(i);
    if (Math.random() < lv.confuse) {
      kind = (kind === 'pound') ? 'flip' : 'pound';
    }
    out.push({ t: C.beatTime(st, i) + lv.bias + gauss() * lv.sd, kind: kind });
  }
  out.sort(function (a, b) { return a.t - b.t; });
  return out;
}

function play(lv) {
  var st = C.start();
  var todo = plan(st, lv);
  var guard = 0;
  while (!st.done && guard++ < 200000) {
    var ev = C.step(st, DT);
    while (todo.length && todo[0].t <= st.t) {
      var a = todo.shift();
      C.input(st, a.kind, a.t);   /* きざみ（1/240秒）のぶん損させない */
    }
    for (var i = 0; i < ev.length; i++) {
      if (ev[i].type === 'actstart') todo = plan(st, lv);
    }
  }
  return st;
}

function pct(a, p) {
  var b = a.slice().sort(function (x, y) { return x - y; });
  return b[Math.min(b.length - 1, Math.floor(b.length * p))];
}

function avg(a) {
  var s = 0;
  for (var i = 0; i < a.length; i++) s += a[i];
  return s / a.length;
}

var N = parseInt(process.argv[2], 10) || 200;
console.log('アフロもちつき　' + N + '回ずつ　満点 ' + C.maxScore() + '点\n');
console.log('  腕前              中ほど    1/4    3/4    下10%   上10%   つやつや率');
console.log('  ' + new Array(74).join('-'));

LEVELS.forEach(function (lv) {
  var sc = [], shiny = 0, oops = 0, miss = 0;
  for (var i = 0; i < N; i++) {
    var st = play(lv);
    sc.push(st.score);
    oops += st.hits.oops;
    miss += st.hits.miss;
    for (var k = 0; k < st.acts.length; k++) {
      if (st.acts[k].stage === 'done') shiny++;
    }
  }
  console.log('  ' + lv.name + new Array(Math.max(1, 18 - lv.name.length * 2)).join(' ')
    + String(pct(sc, 0.5)).padStart(6)
    + String(pct(sc, 0.25)).padStart(7)
    + String(pct(sc, 0.75)).padStart(7)
    + String(pct(sc, 0.10)).padStart(8)
    + String(pct(sc, 0.90)).padStart(8)
    + (100 * shiny / (N * C.ACTS)).toFixed(0).padStart(9) + '%'
    + '   手を叩いた ' + (oops / N).toFixed(1) + '回/回'
    + '  とりこぼし ' + (miss / N).toFixed(1));
});

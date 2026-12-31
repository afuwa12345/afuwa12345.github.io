/* アフロかきぞめの成績の境目を、実際に書かせて決める。
 *
 *     node _art/kakizome/measure.js 400
 *
 * 目分量で境目を決めない。腕前のちがう4人に何百回も書いてもらって、
 * 出てきた点を見てから game/kakizome.html の grades を書く。
 *
 * 人の模型（このゲームで効くのは指の正確さだけ。速さは点にならない）:
 *   wob   … 指がゆらぐ大きさ。なぞっている間にじわじわ外れていく
 *   jit   … 1点ごとの細かいふるえ
 *   off   … 書き出しの位置がずれる大きさ（線ぜんぶが平行にずれる）
 *   cut   … 線の端をなぞり残す／行きすぎる割合
 *
 * **ゆらぎ（wob）は「じわじわ外れる」もの、ふるえ（jit）は「その場で細かく
 * 揺れる」もの。** 分けてあるのは、下手な人ほど前者が大きいから。
 * 細かいふるえは誰にでもあるが、長い線でじわじわ外れるのは下手な人だけ。
 */
var C = require('../../js/kakizome-core.js');

var LEVELS = [
  { name: 'はじめて書く人',  wob: 0.055, jit: 0.012, off: 0.040, cut: 0.14 },
  { name: 'ふつうに書く人',  wob: 0.028, jit: 0.007, off: 0.020, cut: 0.07 },
  { name: 'ていねいに書く人', wob: 0.013, jit: 0.004, off: 0.009, cut: 0.03 },
  { name: '［ぴったり］',    wob: 0.002, jit: 0.001, off: 0.001, cut: 0.004 }
];

/* 毎回おなじ結果が出るように、乱数は自前で持つ */
function rng(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function gauss(r) {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

/* お手本を1本、その腕前でなぞってみる */
function trace(model, lv, r) {
  var n = 48;
  var pts = C.resample(model, n);

  /* 端をなぞり残す／行きすぎる */
  var a = Math.round((r() * 2 - 1) * lv.cut * n);
  var b = Math.round((r() * 2 - 1) * lv.cut * n);
  var i0 = Math.max(0, a), i1 = Math.min(n - 1, n - 1 - b);
  if (i1 - i0 < 2) { i0 = 0; i1 = n - 1; }

  /* 書き出しの位置ずれ。線ぜんぶが平行にずれる */
  var ox = gauss(r) * lv.off, oy = gauss(r) * lv.off;

  /* じわじわ外れるぶん。線に対して直角の向きへ歩かせる */
  var drift = 0;
  var out = [];
  for (var i = i0; i <= i1; i++) {
    drift += gauss(r) * lv.wob * 0.26;
    if (drift > lv.wob * 2.2) drift = lv.wob * 2.2;
    if (drift < -lv.wob * 2.2) drift = -lv.wob * 2.2;

    var p = pts[i];
    var q = pts[Math.min(n - 1, i + 1)];
    var dx = q[0] - p[0], dy = q[1] - p[1];
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;   /* 線に直角の向き */

    out.push([
      p[0] + ox + nx * drift + gauss(r) * lv.jit,
      p[1] + oy + ny * drift + gauss(r) * lv.jit
    ]);
  }
  return out;
}

function play(lv, seed) {
  var r = rng(seed);
  var st = C.start();
  var guard = 0;
  while (!st.done && guard++ < 200) {
    C.submit(st, trace(C.strokeOf(st), lv, r));
  }
  return st.score;
}

function pct(a, p) { return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }

var runs = parseInt(process.argv[2], 10) || 400;
console.log('アフロかきぞめ　' + runs + '回ずつ　（満点 ' + C.maxScore() + '点）\n');
console.log('  腕前                中ほど    1/4    3/4    下10%   上10%   花まる');
console.log('  ---------------------------------------------------------------------');
LEVELS.forEach(function (lv, k) {
  var all = [], maru = 0;
  for (var i = 0; i < runs; i++) {
    var r = rng(k * 100000 + i * 7919);
    var st = C.start();
    var guard = 0;
    while (!st.done && guard++ < 200) C.submit(st, trace(C.strokeOf(st), lv, r));
    all.push(st.score);
    for (var j = 0; j < st.sheets.length; j++) if (st.sheets[j].maru) maru++;
  }
  all.sort(function (a, b) { return a - b; });
  console.log('  ' + (lv.name + '                ').slice(0, 18)
    + String(pct(all, 0.5)).padStart(6)
    + String(pct(all, 0.25)).padStart(7)
    + String(pct(all, 0.75)).padStart(7)
    + String(pct(all, 0.10)).padStart(8)
    + String(pct(all, 0.90)).padStart(8)
    + ((maru / (runs * C.CHARS.length) * 100).toFixed(0) + '%').padStart(9));
});

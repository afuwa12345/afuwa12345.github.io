/* アフロはねつきの強さ10段を、実際に戦わせて決める。
 *
 *     node _art/hanetsuki/measure.js 200
 *
 * **目分量で「だいたい強い」と決めない。** 腕前のちがう3人に、
 * 10段それぞれと何百回も戦ってもらって、勝率を見てから数字を決める。
 *
 * 人の模型は、ブルマと同じ作りのものを下側に置く。ちがうのは
 * 板の速さだけ本物と同じ PSPD で固定（人は指で動かすので、
 * ブルマのように段ごとに速くはならない）。
 *   react … 羽根の行き先を見なおすまでの間（秒）
 *   aim   … 行き先の読みちがい（画面はば）
 *   edge  … 返すとき、どれだけ端をねらうか
 *   slip  … その打ちを丸ごとサボる割合
 */
var C = require('../../js/hanetsuki-core.js');

var PLAYERS = [
  { name: 'はじめて触る人', react: 0.52, aim: 0.130, edge: 0.03, slip: 0.16 },
  { name: 'ふつうに遊ぶ人', react: 0.28, aim: 0.065, edge: 0.25, slip: 0.05 },
  { name: 'うまい人',       react: 0.14, aim: 0.028, edge: 0.55, slip: 0.01 }
];

var DT = 1 / 60;
var MAX_T = 400;        /* 1試合の打ち切り（秒）。無限ラリーよけ */

/* 下側の人の模型。ブルマの cpu() と同じ考えかた */
function think(st, me, mem, dt) {
  mem.t -= dt;
  if (mem.t <= 0) {
    mem.t = me.react;
    if (st.r() < me.slip) {
      mem.skip = true;
    } else {
      mem.skip = false;
      var p = C.predict(st.hane, C.PY[0]);
      if (p === null) {
        p = 0.5 + (st.px[0] - 0.5) * (1 - me.edge) * 0.6;
      } else {
        p += (st.r() * 2 - 1) * me.aim;
        var away = (st.px[1] < 0.5) ? -1 : 1;   /* 相手から遠い所へ */
        p += away * C.PW * 0.72 * me.edge;
      }
      mem.aim = C.clamp(p, C.WALL, 1 - C.WALL);
    }
  }
  if (mem.skip) return;
  C.aim(st, 0, mem.aim);
}

function match(me, lv, seed) {
  var st = C.start(lv, 1, seed);
  var mem = { t: 0, aim: 0.5, skip: false };
  var t = 0;
  while (!st.over && t < MAX_T) {
    think(st, me, mem, DT);
    C.step(st, DT);
    t += DT;
  }
  return { win: st.winner === 0, pts: st.pts.slice(), best: st.best,
           hits: st.hits, score: C.score(st), t: t, cut: t >= MAX_T };
}

var runs = parseInt(process.argv[2], 10) || 200;
console.log('アフロはねつき　1組 ' + runs + '試合　（先に' + C.WIN_PTS + '点で勝ち）\n');

console.log('■ 勝率（下の人から見て、%）');
var head = '  腕前              ';
for (var L = 1; L <= 10; L++) head += ('Lv' + L).padStart(6);
console.log(head);
console.log('  ' + '-'.repeat(78));

var table = [];
PLAYERS.forEach(function (me, pi) {
  var row = '  ' + (me.name + '                ').slice(0, 18);
  var rec = [];
  for (var lv = 1; lv <= 10; lv++) {
    var w = 0, cut = 0, sc = [];
    for (var i = 0; i < runs; i++) {
      var m = match(me, lv, (pi * 1000 + lv) * 99991 + i * 7919 + 1);
      if (m.win) w++;
      if (m.cut) cut++;
      sc.push(m.score);
    }
    sc.sort(function (a, b) { return a - b; });
    rec.push({ lv: lv, win: w * 100 / runs, cut: cut, mid: sc[Math.floor(runs / 2)],
               hi: sc[Math.floor(runs * 0.9)] });
    row += (Math.round(w * 100 / runs) + '').padStart(6);
  }
  table.push({ me: me, rec: rec });
  console.log(row);
});

console.log('\n■ 記録の点（1点ごとに レベル×' + C.PT_LV + '　＋　打ち返し×' + C.PT_HIT
  + '）。記録がつくのは Lv' + C.RANK_FROM + ' 以上');
console.log('  腕前              ' + 'Lv5    Lv6    Lv7    Lv8    Lv9   Lv10'
  .split(/\s+/).map(function (s) { return s.padStart(7); }).join(''));
console.log('  ' + '-'.repeat(60));
table.forEach(function (row) {
  var s = '  ' + (row.me.name + '                ').slice(0, 18);
  for (var lv = C.RANK_FROM; lv <= 10; lv++) s += String(row.rec[lv - 1].mid).padStart(7);
  console.log(s);
});
console.log('  （中ほどの点。上10%は下に）');
table.forEach(function (row) {
  var s = '  ' + (row.me.name + ' 上10%          ').slice(0, 18);
  for (var lv = C.RANK_FROM; lv <= 10; lv++) s += String(row.rec[lv - 1].hi).padStart(7);
  console.log(s);
});

var cuts = 0;
table.forEach(function (r) { r.rec.forEach(function (x) { cuts += x.cut; }); });
console.log('\n  打ち切り（' + MAX_T + '秒で終わらなかった試合）: ' + cuts + ' 件');

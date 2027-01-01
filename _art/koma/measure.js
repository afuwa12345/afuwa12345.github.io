/* アフロこままわし — 腕前ちがいの人に遊ばせて、点を実測する
 *
 *     node _art/koma/measure.js [回数]
 *
 * **成績の境目を目分量で決めないため**のもの。
 * ページと同じ js/koma-core.js を読むので、中身がずれることはない。
 *
 * 遊ぶ人の中身は measure_lib.js に置いてある。
 * そちらは、**コアの数字をいじった別ものでも回せる**ようにしてあり、
 * 「回転の落ちかた×外へ逃げる力」の総あたりはそれで出した。
 */
var C = require('../../js/koma-core.js');
var M = require('./measure_lib.js');

function pad(s, n) {
  s = String(s);
  var w = 0, i;
  for (i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0xff ? 2 : 1;
  while (w < n) { s += ' '; w++; }
  return s;
}

var N = parseInt(process.argv[2], 10) || 200;
console.log('アフロこままわし　ひとり ' + N + ' 回');

var rows = M.run(C, N);

console.log('\n■ 点（' + C.PT_SEC + '点/秒　＋　金の輪 ' + C.PT_RING + '点）');
console.log('  ' + pad('腕前', 18) + pad('中ほど', 9) + pad('上10%', 9)
            + pad('下10%', 9) + pad('秒', 8) + pad('輪', 6) + '盤から落ちた');
console.log('  ' + new Array(70).join('-'));
rows.forEach(function (r) {
  console.log('  ' + pad(r.p.name, 18)
    + pad(M.med(r.sc), 9) + pad(M.pct(r.sc, 0.9), 9) + pad(M.pct(r.sc, 0.1), 9)
    + pad(M.med(r.secs).toFixed(1), 8) + pad(M.med(r.rings), 6)
    + Math.round(r.offs * 100 / N) + '%');
});
console.log('\n  ※ 残りは「回転が尽きて」終わった分。'
  + '**両方がそこそこ起きていないと、回転か金の輪のどちらかがかざりになる。**');

/* ============================================================
   「今週の重賞分析」バナーの帯に、そのレース名を入れる。

   どのレースを出すかの決めかたは js/keiko.js の kotoshu() と同じ。
   いちばん近い先の開催日と、その3日のうちに走るものをまとめる
   （土日に2つ3つ重なるため。2027年は土曜→火曜の回があるので3日）。全部終わっていたら最後の回。

   先に js/keiko-index.js（KEIKO_RACES）を読みこんでおくこと。
   無いページでは何もしない。HTML に書いてある既定の文字のまま出る。
   ============================================================ */
(function () {
  var el = document.getElementById('kkBandRace');
  if (!el || typeof KEIKO_RACES === 'undefined' || !KEIKO_RACES.length) { return; }

  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) +
           '-' + ('0' + d.getDate()).slice(-2);
  }
  function tasu(s, n) {
    var p = s.split('-');
    return ymd(new Date(+p[0], +p[1] - 1, +p[2] + n));
  }

  var t = ymd(new Date());
  var saki = KEIKO_RACES.filter(function (r) { return r.d >= t; });
  var list;
  if (!saki.length) {
    list = KEIKO_RACES.slice(-1);
  } else {
    var kagiri = tasu(saki[0].d, 3);
    list = saki.filter(function (r) { return r.d <= kagiri; });
  }

  el.textContent = list.map(function (r) { return r.n; }).join('・');
})();

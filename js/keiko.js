/* ============================================================
   今週の重賞の傾向（keiko.html）

   もとは Instagram のカルーセル（carousel_web）。**めくる形のまま**
   ウェブに持ってきている。縦に積むと4000pxを超えて読む気が失せるため。

   KEIKO_INDEX（js/keiko-index.js・台本から自動生成）から今週の
   レースを決めて、その1レースぶんだけ data/keiko/<id>.json を取る。
   全部で411KBあるので、まとめては読まない。

   ▼ 今週とは
     きょう以降でいちばん近い開催日から2日ぶん（土・日・月曜祝日）。
     先のレースが無くなったら、いちばん最後にやったレースを出す。
   ============================================================ */
(function () {
  var tabsEl = document.getElementById('kkTabs');
  var deckEl = document.getElementById('kkDeck');
  var dotsEl = document.getElementById('kkDots');
  var prevEl = document.getElementById('kkPrev');
  var nextEl = document.getElementById('kkNext');
  if (!deckEl || typeof KEIKO_INDEX === 'undefined') return;

  /* ---------- 小物 ---------- */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  /* 台本の title と say には <em> <b> <br> だけが入っている。
     そのまま出したいが、ほかのタグは通さない */
  function rich(v) {
    return esc(v).replace(/&lt;(\/?)(em|b|br)&gt;/g, '<$1$2>');
  }
  var YOUBI = ['日', '月', '火', '水', '木', '金', '土'];
  function hidsuke(s) {
    var p = String(s).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '月' + (+p[2]) + '日（' + YOUBI[d.getDay()] + '）';
  }
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) +
           '-' + ('0' + d.getDate()).slice(-2);
  }
  function tasu(s, n) {
    var p = String(s).split('-');
    return ymd(new Date(+p[0], +p[1] - 1, +p[2] + n));
  }

  /* p値を言葉にする。数字だけでは伝わらず、隠すと信用できない */
  function sigTag(pv) {
    if (pv == null) return '';
    var k = pv < 0.05 ? 2 : (pv < 0.15 ? 1 : 0);
    var t = pv < 0.01 ? 'はっきり差がある'
          : pv < 0.05 ? '差がありそう'
          : pv < 0.15 ? 'かたよってはいる' : '差とは言えない';
    return '<span class="kk-sig s' + k + '">' + t + '</span>';
  }
  function kao(w) {
    return w ? 'images/keiko/' + w + '.webp' : '';
  }
  function talk(w, say) {
    if (!w || !say) return '';
    return '<div class="kk-talk">' +
      '<div class="kk-bub">' + rich(say) + '</div>' +
      '<img src="' + kao(w) + '" alt="" loading="lazy">' +
    '</div>';
  }

  /* ---------- 今週のレース ---------- */
  var all = Object.keys(KEIKO_INDEX).map(function (k) {
    var i = k.indexOf('|');
    return { date: k.slice(0, i), name: k.slice(i + 1), id: KEIKO_INDEX[k] };
  }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });

  function kotoshu() {
    var t = ymd(new Date());
    var saki = all.filter(function (r) { return r.date >= t; });
    if (!saki.length) return all.slice(-1);
    var d2 = tasu(saki[0].date, 2);
    return saki.filter(function (r) { return r.date <= d2; });
  }

  var q = (location.search.match(/[?&]r=([a-z0-9]+)/) || [])[1];
  var week = q ? all.filter(function (r) { return r.id === q; }) : kotoshu();
  if (!week.length) {
    deckEl.innerHTML = '<div class="kk-empty">今週は重賞がありません。<br>' +
      'また来週のぞいてみてください。</div>';
    return;
  }

  /* ---------- カードを組む ---------- */
  function card(no, cap, inner) {
    return '<div class="kk-card"><span class="kk-no">' + no + '</span>' +
      (cap ? '<p class="kk-cap">' + cap + '</p>' : '') + inner + '</div>';
  }

  function cHyoshi(d) {
    var w = (d.chara || {}).chara || d.w_jiku || 'afuwa';
    return '<div class="kk-card kk-face"><span class="kk-no">01</span>' +
      '<div>' +
        '<span class="kk-g">' + esc(d.grade) + '</span>' +
        '<h2 class="kk-race">' + esc(d.race) + '</h2>' +
        '<p class="kk-when">' + hidsuke(d.date) + '　' +
          esc(d.course) + '　' + esc(d.dist) + '</p>' +
        '<img src="' + kao(w) + '" alt="">' +
        '<p class="kk-runs">過去' + d.eds + '年・のべ' + d.runs + '頭を数えました<br>' +
          'よこにめくってください</p>' +
      '</div>' +
    '</div>';
  }

  function cHaran(d, no) {
    var h = d.haran || {};
    if (!h.pop || !h.pop.length) return '';
    var cells = h.pop.map(function (p, i) {
      return '<div class="kk-y ' + (p <= 3 ? 'p1' : (p <= 7 ? 'p2' : 'p3')) + '">' +
        '<b>' + p + '</b><i>' + (h.y0 + i) + '</i></div>';
    }).join('');
    return card(no, 'UPSETS',
      '<h3 class="kk-h">勝ったのは、<em>何番人気</em>か。</h3>' +
      '<p class="kk-sub">数字が大きい年ほど荒れています。</p>' +
      '<div class="kk-main"><div class="kk-years">' + cells + '</div>' +
        (h.line ? '<p class="kk-sub" style="margin-top:14px">' + esc(h.line) + '</p>' : '') +
      '</div>');
  }

  function bars(items, base) {
    var top = 40;
    items.forEach(function (i) { top = Math.max(top, i.a.v, i.b.v); });
    top = Math.max(top, (base || 0) + 8);
    function row(x, hi) {
      return '<div class="kk-row' + (hi ? ' hi' : '') + '">' +
        '<div class="kk-row-l">' + esc(x.l) + (x.s ? '<i>' + esc(x.s) + '</i>' : '') + '</div>' +
        '<div class="kk-track">' +
          '<span class="kk-fill" style="width:' + (x.v / top * 100).toFixed(1) + '%"></span>' +
          (base ? '<span class="kk-base" style="left:' + (base / top * 100).toFixed(1) + '%"></span>' : '') +
        '</div>' +
        '<div class="kk-row-v">' + x.v + '<i>' + x.n + '頭</i></div>' +
      '</div>';
    }
    return items.map(function (it) {
      return '<div class="kk-ax">' +
        '<div class="kk-ax-h"><span class="kk-ax-n">' + esc(it.axis) + '</span>' +
          sigTag(it.pv) + '</div>' +
        row(it.a, it.a.v >= it.b.v) + row(it.b, it.b.v > it.a.v) +
      '</div>';
    }).join('');
  }

  function cJiku(d, no) {
    if (!d.jiku || !d.jiku.length) return '';
    return card(no, 'FACTORS',
      '<h3 class="kk-h">' + (d.t_jiku ? rich(d.t_jiku) : '効いていた<em>条件</em>。') + '</h3>' +
      '<p class="kk-sub">3着以内に入った割合（%）。' +
        (d.base ? '<b>｜</b>の線がレース全体の平均 ' + d.base + '%。' : '') + '</p>' +
      '<div class="kk-main">' + bars(d.jiku, d.base) + '</div>' +
      talk(d.w_jiku, d.s_jiku));
  }

  function cKyaku(d, no) {
    if (!d.kyaku) return '';
    var k = d.kyaku;
    var steps = (d.steps || []).slice(0, 4);
    var top = Math.max(40, Math.max.apply(null, steps.map(function (s) { return s.v; }) || [40]));
    var rows = steps.map(function (s, i) {
      return '<div class="kk-row' + (i === 0 ? ' hi' : '') + '">' +
        '<div class="kk-row-l">' + esc(s.l) + '</div>' +
        '<div class="kk-track"><span class="kk-fill" style="width:' +
          (s.v / top * 100).toFixed(1) + '%"></span></div>' +
        '<div class="kk-row-v">' + s.v + '<i>' + s.n + '頭</i></div>' +
      '</div>';
    }).join('');
    return card(no, 'RUNNING STYLE',
      '<h3 class="kk-h">' + (d.t_kyaku ? rich(d.t_kyaku) : '<em>脚質</em>と、前走。') + '</h3>' +
      '<div class="kk-main">' +
        bars([{ axis: '脚質', pv: k.pv, a: k.a, b: k.b }], d.base) +
        (rows ? '<p class="kk-sub" style="margin:14px 0 7px">どのレースから来たか</p>' + rows : '') +
      '</div>' +
      talk(d.w_kyaku, d.s_kyaku));
  }

  var WAKU = ['', ['#FFFFFF', '#1A1E18'], ['#1A1E18', '#FFF'], ['#1A1E18', '#FFF'],
              ['#C9302B', '#FFF'], ['#C9302B', '#FFF'], ['#24609E', '#FFF'],
              ['#24609E', '#FFF'], ['#E0AC1C', '#1A1E18'], ['#E0AC1C', '#1A1E18']];
  function cAna(d, no) {
    var a = d.ana;
    if (!a || !a.top || !a.top.length) return '';
    var rows = a.top.map(function (h) {
      var c = WAKU[h.waku] || ['#555', '#fff'];
      return '<div class="kk-horse">' +
        '<span class="kk-waku" style="background:' + c[0] + ';color:' + c[1] + '">' +
          (h.waku || '') + '</span>' +
        '<span class="kk-hn">' + esc(h.nm) +
          '<i>' + esc(h.y) + '年　' + h.p + '番人気で' + h.chaku + '着</i></span>' +
        '<span class="kk-od">' + esc(h.od) + '<i>単勝</i></span>' +
      '</div>';
    }).join('');
    return card(no, 'LONGSHOTS',
      '<h3 class="kk-h">' + (d.t_ana ? rich(d.t_ana) :
        '10年で<em>' + a.n + '頭</em>。<br>この馬たちが、来た。') + '</h3>' +
      '<p class="kk-sub">単勝20倍以上で3着以内に入った馬' +
        (a.top.length < a.n ? '（上位' + a.top.length + '頭）' : '') + '。</p>' +
      '<div class="kk-main">' + rows + '</div>' +
      talk(d.w_ana, d.s_ana));
  }

  function cKyotsu(d, no) {
    var a = d.ana || {};
    if (!a.kyotsu || !a.kyotsu.length) return '';
    var rows = a.kyotsu.map(function (t) {
      return '<div class="kk-li">' +
        '<span class="kk-li-l">' + esc(t.lab) + ' ' +
          '<span class="kk-sig s' + (t.sig ? 2 : 0) + '">' +
            (t.sig ? '差がありそう' : '差とは言えない') + '</span>' +
          '<i>' + esc(t.cat) + '　ほかの馬は' + t.pb + '%</i></span>' +
        '<span class="kk-li-r"><b>' + t.pa + '%</b><i>' + t.ka + '/' + t.na + '頭</i></span>' +
      '</div>';
    }).join('');
    return card(no, 'IN COMMON',
      '<h3 class="kk-h">' + (d.t_kyo ? rich(d.t_kyo) : '並べてみると、<br><em>こうなっていた</em>。') + '</h3>' +
      '<p class="kk-sub">穴をあけた<b>' + a.n + '頭しかいない話</b>です。話半分で。</p>' +
      '<div class="kk-main">' + rows + '</div>' +
      talk(d.w_kyo, d.s_kyo));
  }

  function cKetto(d, no) {
    var k = d.ketto;
    if (!k || !k.list || !k.list.length) return '';
    var nashi = k.list.every(function (x) { return !x.sig; });
    var rows = k.list.slice(0, 5).map(function (x) {
      return '<div class="kk-li">' +
        '<span class="kk-li-l">' + esc(x.line) +
          '<i>' + x.n + '頭走って　' + (x.sig ? 'このコースが得意' : '平均なみ') + '</i></span>' +
        '<span class="kk-li-r"><b>' + x.v + '%</b><i>平均' + k.base + '%</i></span>' +
      '</div>';
    }).join('');
    return card(no, 'SIRES',
      '<h3 class="kk-h">このコースで走る<em>父</em>。</h3>' +
      '<p class="kk-sub">' + esc(k.course) + 'での3着内率。全体（' + k.n + '頭）の平均は' +
        k.base + '%。' + (nashi ? '<br><b>父による差は、はっきり出ていません。</b>' : '') + '</p>' +
      '<div class="kk-main">' + rows + '</div>');
  }

  function cNote(no) {
    return card(no, 'DISCLAIMER',
      '<h3 class="kk-h">これは<em>予想ではありません</em>。</h3>' +
      '<div class="kk-main"><p class="kk-note">' +
        '過去に起きたことを数えて並べただけです。<br>' +
        '「◯◯が来る」ではなく「これまで◯◯が来ていた」。<br>' +
        'つぎも同じとは限りません。<br><br>' +
        '頭数の少ない条件は、たまたまそうなっただけのことがよくあります。だから' +
        '<b>何頭ぶんの話なのかを、必ず横に書いています</b>。<br>' +
        'そこを見ずに、率だけ見ないでください。' +
      '</p></div>');
  }

  /* ---------- 描く ---------- */
  function kaku(d) {
    var parts = [cHyoshi(d)];
    [cHaran, cJiku, cKyaku, cAna, cKyotsu, cKetto].forEach(function (f) {
      var h = f(d, ('0' + (parts.length + 1)).slice(-2));
      if (h) parts.push(h);
    });
    parts.push(cNote(('0' + (parts.length + 1)).slice(-2)));

    deckEl.innerHTML = parts.join('');
    dotsEl.innerHTML = parts.map(function (_, i) {
      return '<span class="kk-dot' + (i ? '' : ' is-on') + '"></span>';
    }).join('');
    deckEl.scrollLeft = 0;
    ugoki();
    document.title = d.race + 'の傾向｜過去' + d.eds + '年を並べただけ - AFRO Horse';
  }

  /* ---------- めくる ---------- */
  function ima() {
    var c = deckEl.firstElementChild;
    if (!c) return 0;
    var w = c.getBoundingClientRect().width + 12;   /* 12 は gap */
    return Math.round(deckEl.scrollLeft / w);
  }
  function ugoki() {
    var i = ima(), n = dotsEl.children.length;
    [].forEach.call(dotsEl.children, function (d, j) {
      d.classList.toggle('is-on', j === i);
    });
    prevEl.disabled = i <= 0;
    nextEl.disabled = i >= n - 1;
  }
  function susumu(d) {
    var c = deckEl.firstElementChild;
    if (!c) return;
    var w = c.getBoundingClientRect().width + 12;
    deckEl.scrollTo({ left: (ima() + d) * w, behavior: 'smooth' });
  }
  prevEl.addEventListener('click', function () { susumu(-1); });
  nextEl.addEventListener('click', function () { susumu(1); });
  deckEl.addEventListener('scroll', ugoki, { passive: true });
  addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') susumu(1);
    if (e.key === 'ArrowLeft') susumu(-1);
  });

  function yomu(r) {
    deckEl.innerHTML = '<div class="kk-empty">読み込んでいます…</div>';
    dotsEl.innerHTML = '';
    fetch('data/keiko/' + r.id + '.json')
      .then(function (res) { if (!res.ok) throw 0; return res.json(); })
      .then(kaku)
      .catch(function () {
        deckEl.innerHTML = '<div class="kk-empty">データが読めませんでした。<br>' +
          '時間をおいて、もう一度ひらいてみてください。</div>';
      });
  }

  if (week.length > 1) {
    tabsEl.hidden = false;
    tabsEl.innerHTML = week.map(function (r, i) {
      return '<button type="button" class="kk-tab' + (i === 0 ? ' is-on' : '') +
        '" data-i="' + i + '">' + esc(r.name) + '</button>';
    }).join('');
    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.kk-tab');
      if (!b) return;
      [].forEach.call(tabsEl.children, function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      yomu(week[+b.getAttribute('data-i')]);
    });
  }
  yomu(week[0]);
})();

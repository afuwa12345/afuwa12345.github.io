/* ============================================================
   重賞の傾向（keiko.html）
   Instagram のカルーセル7枚を、そのまま横にめくれるように並べる。

   **絵はここで作っていない。** ひな形は js/keiko-slides.js にあり、
   その元は carousel_web/index.html の PAGES。見た目を直したいときは
   carousel_web/index.html を直してから _art/tools/keiko.py を走らせる。

   ひな形は iframe の中で動き、親にこの3つを見に来る：
     window.__RACE   … 台本でのレース名
     window.__CHARA  … キャラを指定したいとき（空ならレースごとの担当）
     window.__SERIF  … 台詞の差しかえ（サイトでは使わないので空）
   ============================================================ */
(function () {
  var RACES = window.KEIKO_RACES || [];
  var SLIDES = window.KEIKO_SLIDES || [];
  var W = 540, H = 675;            /* ひな形が作られている大きさ */

  var deck = document.getElementById('kkDeck');
  var tabs = document.getElementById('kkTabs');
  var dots = document.getElementById('kkDots');
  var bar = document.getElementById('kkBar');
  var prev = document.getElementById('kkPrev');
  var next = document.getElementById('kkNext');

  var THEMES = {};
  var ima = null;                  /* いま出しているレース */

  /* ===== 今週のレースを決める ===== */
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) +
           '-' + ('0' + d.getDate()).slice(-2);
  }
  function tasu(s, n) {
    var p = s.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return ymd(d);
  }
  function kotoshu() {
    /* いちばん近い先の開催日と、その3日のうちに走るものをまとめて出す。
       土日に2つ3つ重なるため。2027年は土曜→火曜（12/28 ホープフルS）が
       あるので3日にしてある。全部終わっていたら最後の回を出す */
    var t = ymd(new Date());
    var saki = RACES.filter(function (r) { return r.d >= t; });
    if (!saki.length) return RACES.slice(-1);
    var kagiri = tasu(saki[0].d, 3);
    return saki.filter(function (r) { return r.d <= kagiri; });
  }

  /* ===== 色（カルーセル作成ツールと同じ決めかた） ===== */
  function kijun(r) {
    if (r.g === 'G1') return 'g1gold';
    var m = +r.m;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }
  function rgb(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) || 0; });
  }
  function mazeru(fg, bg, p) {
    return 'rgb(' + fg.map(function (f, i) {
      return Math.round(f * p + bg[i] * (1 - p));
    }).join(',') + ')';
  }
  /* ひな形は --m6 や --a30 のような「薄い色」を使う。
     もとは color-mix() だったが、画像保存に使えないので具体的な rgb にする */
  var USUIRO = [['m', 6], ['m', 9], ['m', 13], ['m', 16], ['m', 24],
                ['a', 10], ['a', 11], ['a', 12], ['a', 14], ['a', 15], ['a', 30], ['a', 40],
                ['b', 11], ['b', 18], ['s', 10]];
  function themeCSS(k) {
    var v = (THEMES[k] || {}).vars;
    if (!v) return '';
    var moto = { m: v['--text'], a: v['--accent'], b: v['--accent2'], s: v['--text-sub'] };
    var bg = rgb(v['--bg']);
    var css = ':root{';
    ['--bg', '--bg2', '--accent', '--accent2', '--text'].forEach(function (n) {
      if (v[n]) css += n + ':' + v[n] + ';';
    });
    if (v['--text-sub']) css += '--sub:' + v['--text-sub'] + ';';
    USUIRO.forEach(function (x) {
      if (moto[x[0]]) css += '--' + x[0] + x[1] + ':' + mazeru(rgb(moto[x[0]]), bg, x[1] / 100) + ';';
    });
    return css + '}';
  }

  /* ===== 7枚を書き出す ===== */
  var maisu = 0;                   /* いま出している枚数 */

  function kaku(r) {
    ima = r;
    window.__RACE = r.k;
    window.__CHARA = '';
    window.__SERIF = {};
    var css = themeCSS(kijun(r));

    /* **データが無い枚は出さない。**
       ひな形は自分のレースが見つからないと、ファイルの先頭にある
       別のレースを描いてしまう。どの枚を出せるかは keiko-index.js の s */
    var maku = (r.s && r.s.length) ? r.s : [1, 2, 3, 4, 5, 6, 7];
    maisu = maku.length;

    deck.innerHTML = maku.map(function (no, i) {
      return '<div class="kk-cell"><div class="kk-fr">' +
             '<iframe id="kkF' + i + '" title="' + r.n + '　' + (i + 1) +
             ' / ' + maisu + '" scrolling="no"></iframe></div></div>';
    }).join('');

    maku.forEach(function (no, i) {
      var f = document.getElementById('kkF' + i);
      var d = f.contentDocument;
      d.open(); d.write(SLIDES[no - 1]); d.close();
      if (css) {
        var st = d.createElement('style');
        st.textContent = css;
        d.head.appendChild(st);
      }
    });

    dots.innerHTML = maku.map(function (_, i) {
      return '<span class="kk-dot' + (i ? '' : ' is-on') + '"></span>';
    }).join('');
    bar.hidden = false;
    awaseru();
    deck.scrollLeft = 0;
    ugoki();
    if (history.replaceState) history.replaceState(null, '', '?r=' + encodeURIComponent(r.n));
  }

  /* ===== 枠の幅に合わせて縮める ===== */
  function awaseru() {
    var fr = deck.querySelector('.kk-fr');
    if (!fr) return;
    var k = Math.min(1, fr.clientWidth / W);
    var h = Math.round(H * k);
    Array.prototype.forEach.call(deck.querySelectorAll('.kk-fr'), function (x) {
      x.style.height = h + 'px';
      var f = x.querySelector('iframe');
      if (f) f.style.transform = 'scale(' + k + ')';
    });
  }
  var machi;
  window.addEventListener('resize', function () {
    clearTimeout(machi);
    machi = setTimeout(awaseru, 120);
  });

  /* ===== めくる ===== */
  function nanmai() {
    var c = deck.querySelector('.kk-cell');
    return c ? c.getBoundingClientRect().width : 1;
  }
  function imanomai() {
    return Math.round(deck.scrollLeft / nanmai());
  }
  function ugoki() {
    var n = imanomai();
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.classList.toggle('is-on', i === n);
    });
    prev.disabled = n <= 0;
    next.disabled = n >= maisu - 1;
  }
  function susumu(d) {
    deck.scrollTo({ left: (imanomai() + d) * nanmai(), behavior: 'smooth' });
  }
  prev.onclick = function () { susumu(-1); };
  next.onclick = function () { susumu(1); };
  var oto;
  deck.addEventListener('scroll', function () {
    clearTimeout(oto);
    oto = setTimeout(ugoki, 70);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') susumu(-1);
    if (e.key === 'ArrowRight') susumu(1);
  });

  /* ===== きりかえ ===== */
  function tabsWo(list) {
    if (list.length < 2) { tabs.hidden = true; return; }
    tabs.hidden = false;
    tabs.innerHTML = list.map(function (r, i) {
      return '<button type="button" class="kk-tab' + (i ? '' : ' is-on') +
             '" data-i="' + i + '">' + r.n + '</button>';
    }).join('');
    tabs.onclick = function (e) {
      var b = e.target.closest('.kk-tab');
      if (!b) return;
      Array.prototype.forEach.call(tabs.children, function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      kaku(list[+b.dataset.i]);
    };
  }

  /* ===== はじめ ===== */
  function hajime() {
    if (!RACES.length || !SLIDES.length) {
      deck.innerHTML = '<div class="kk-empty">まだデータがありません。</div>';
      return;
    }
    var list = kotoshu();
    /* ?r=レース名 で、その回を直に見られる */
    var q = new URLSearchParams(location.search).get('r');
    if (q) {
      var hit = RACES.filter(function (r) { return r.n === q; });
      if (hit.length) list = hit;
    }
    tabsWo(list);
    kaku(list[0]);
  }

  fetch('keiko/テーマ.json')
    .then(function (r) { return r.json(); })
    .catch(function () { return {}; })
    .then(function (t) { THEMES = t; hajime(); });
})();

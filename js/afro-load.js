/* ============================================================
   はじめて開いたときのローディング演出。
   使うのは トップ・ミュージック・あそぶ・アフロワールド・マンガ の5ページだけ。
   競馬・SNS・ゲーム1本ずつには付けない（急いで見る人、何度も開く人を待たせるため）。

   <body> のすぐ下に、これを置く:
     <script src="js/afro-load.js" data-load="top"></script>
   data-load は top / music / game / world / comic。

   ・待つのは「最初に見えている絵」だけ。曲やゲームが増えても長くならない
   ・長くても SAICHO で必ず開く。押せばすぐ飛ばせる
   ・同じページでは、サイトを開いているあいだに1回だけ
   ・動きを減らす設定の端末では出さない
   ・何度も見たいとき（確認用）は URL のうしろに ?load=1
     止めたまま見たいときは ?load=stop（押せば開く）
   ============================================================ */
(function () {
  var SAITAN = { top: 1000, music: 1200, game: 1200, world: 1300, comic: 1300 };   /* 演出として見せる時間 */
  var SAICHO = 3000;                                     /* これ以上は待たせない */

  var me = document.currentScript;
  var kata = me && me.getAttribute('data-load');
  if (!kata || !SAITAN[kata]) { return; }

  if (kata === 'top') { window.addEventListener('load', function () { setTimeout(sakiyomi, 1500); }); }

  var kakunin = /[?&]load=/.test(location.search);
  var tomete = /[?&]load=stop/.test(location.search);
  if (!kakunin) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    try {
      if (sessionStorage.getItem('afroLoad:' + kata)) { return; }
      sessionStorage.setItem('afroLoad:' + kata, '1');
    } catch (e) { return; }   /* 覚えられない端末では、毎回出てしまうので出さない */
  }

  var CSS = [
    '.al{position:fixed;inset:0;z-index:9999;overflow:hidden;touch-action:none;cursor:pointer;',
    '  -webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '.al img{display:block;max-width:none;height:auto;-webkit-user-drag:none}',
    /* まんなかの小さなかたまり。絵がそろうまでは隠しておき、そろったら ok が付いて動きだす */
    '.al-n{position:absolute;left:50%;top:50%;width:200px;height:172px;margin:-86px 0 0 -100px;opacity:0;transition:opacity .12s}',
    '.al.ok .al-n{opacity:1}.al:not(.ok) *{animation:none!important}',
    '.al-uma{position:absolute;left:50%;background-size:300% 100%;background-repeat:no-repeat}',
    /* LOADING の字は止めておいて、点3つだけ順番に跳ねる */
    '.al-ld{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:flex-end;gap:3px}',
    '.al-ld img:first-child{width:112px}.al-ld img+img{width:11px;margin-bottom:1px;animation:al-ten .9s infinite}',
    '.al-ld img:nth-child(3){animation-delay:.14s}.al-ld img:nth-child(4){animation-delay:.28s}',
    '@keyframes al-ten{0%,55%,100%{transform:none}25%{transform:translateY(-9px)}}',
    '@keyframes al-koma{0%{background-position:0 0}50%{background-position:50% 0}}',

    /* トップ: 走ってきて、幕がまんなかから左右に開く */
    '.al-to{position:absolute;top:0;bottom:0;width:50.2%;background:#14583A;transition:transform .5s cubic-bezier(.7,0,.25,1)}',
    '.al-to.h{left:0}.al-to.m{right:0}',
    '.al-top .al-uma{width:130px;height:130px;margin-left:-60px;top:0;background-image:url(images/load/top.webp)}',
    '.al-top.ok .al-uma{animation:al-koma .3s steps(1) infinite,al-kuru .5s cubic-bezier(.2,.8,.3,1) both}',
    '.al-top.owari .al-to.h{transform:translateX(-101%)}.al-top.owari .al-to.m{transform:translateX(101%)}',
    '.al-top.ok.owari .al-uma{background-position:100% 0;animation:al-iku .4s ease-in both}.al-top.owari .al-ld{opacity:0}',
    '@keyframes al-kuru{from{transform:translateX(60vw)}to{transform:none}}',
    '@keyframes al-iku{to{transform:translateX(calc(-50vw - 140px))}}',

    /* ミュージック: 回るレコードの前で踊る */
    '.al-music{background:#1C1230}',
    '.al-ban{position:absolute;left:50%;top:0;width:132px;margin-left:-66px;animation:al-mawaru 1.8s linear infinite}',
    '.al-music .al-uma{width:92px;height:120px;margin-left:-46px;top:14px;background-image:url(images/load/music.webp);transform-origin:50% 100%;',
    '  animation:al-koma .84s steps(1) infinite,al-noru .42s ease-in-out infinite alternate}',
    '.al-music.owari .al-uma{animation:none;background-position:100% 0}',
    '@keyframes al-mawaru{to{transform:rotate(360deg)}}',
    '@keyframes al-noru{from{transform:scale(1.04,.95)}to{transform:none}}',

    /* あそぶ: ニンジンの生垣を跳ぶ */
    '.al-game{background:#4A2E72}',
    '.al-game .al-uma{width:94px;height:110px;margin-left:-52px;top:26px;background-image:url(images/load/game.webp);animation:al-tobi 1.15s infinite,al-hasi 1.15s steps(1) infinite}',
    '.al-saku{position:absolute;left:50%;top:99px;width:48px;margin-left:-24px;animation:al-saku 1.15s linear infinite}',
    '@keyframes al-tobi{0%,26%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.4,1)}',
    '  50%{transform:translateY(-50px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}76%,100%{transform:none}}',
    '@keyframes al-hasi{0%{background-position:0 0}13%{background-position:50% 0}26%{background-position:100% 0}76%{background-position:0 0}88%{background-position:50% 0}}',
    '@keyframes al-saku{0%{transform:translateX(150px);opacity:0}14%,86%{opacity:1}100%{transform:translateX(-150px);opacity:0}}',

    /* アフロワールド: 小舟をこいで島へ。地の色は島のまわりの海（css/afro-shima.css の --umi）と同じ。
       着いたら舟は右へぬけて、海がそのまま うすれて島になる */
    '.al-world{background:#00CAFD;transition:opacity .42s .12s}',
    '.al-fune{position:absolute;left:50%;top:0;width:121px;height:140px;margin-left:-60px;transform-origin:50% 90%;animation:al-yure 1.1s ease-in-out infinite alternate}',
    '.al-world .al-n{height:188px;margin-top:-94px}.al-world .al-uma{width:121px;height:140px;margin-left:-60px;top:0;background-image:url(images/load/world.webp);animation:al-koma .8s steps(1) infinite}',
    '.al-world.ok .al-n{animation:al-kogu .6s cubic-bezier(.2,.8,.3,1) both}',
    '.al-nami{position:absolute;left:0;right:0;top:117px;height:36px;background:url(images/load/nami.webp) 0 0/auto 100% repeat-x;',
    '  -webkit-mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);animation:al-nami 1.3s linear infinite}',
    '.al-world.owari{opacity:0}.al-world .al-ld,.al-world .al-nami{transition:opacity .14s}.al-world.owari .al-ld,.al-world.owari .al-nami{opacity:0}.al-world.owari .al-uma{animation:none;background-position:100% 0}',
    '.al-world.owari .al-fune{animation:al-tsuku .5s ease-in both}',
    '@keyframes al-yure{from{transform:rotate(-4deg)}to{transform:rotate(4deg) translateY(-4px)}}',
    '@keyframes al-kogu{from{transform:translateX(-60px);opacity:0}to{transform:none;opacity:1}}',
    '@keyframes al-tsuku{to{transform:translateX(70px)}}',
    '@keyframes al-nami{to{background-position:-87.6px 0}}',

    /* マンガ: 本をめくって読み、最後は画面ごと1ページめくれる。地の赤は帯の絵（images/comic/banner.webp）に合わせた */
    '.al-comic{background:#EE1212;transform-origin:0 50%;transition:transform .55s cubic-bezier(.55,0,.75,.6),opacity .12s .43s}',
    '.al-comic .al-uma{width:110px;height:136px;margin-left:-56px;top:0;background-image:url(images/load/comic.webp);animation:al-koma .8s steps(1) infinite}',
    '.al-pe{position:absolute;left:50%;top:52px;width:30px;margin-left:-15px;opacity:0;animation:al-pe 1.6s ease-out infinite}',
    '.al-pe+.al-pe{animation-name:al-pe2;animation-delay:.8s}',
    '.al-comic.owari .al-pe{animation:none;opacity:0}.al-comic.owari .al-uma{animation:none;background-position:100% 0}',
    '.al-comic.owari{transform:perspective(1200px) rotateY(-92deg);opacity:0;box-shadow:0 0 40px rgba(0,0,0,.5)}',
    '@keyframes al-pe{0%{transform:none;opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translate(100px,-62px) rotate(200deg);opacity:0}}',
    '@keyframes al-pe2{0%{transform:none;opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translate(-100px,-62px) rotate(-200deg);opacity:0}}',

    /* ミュージックとあそぶの終わりかた: まんなかから丸く開く */
    '.al-music.owari,.al-game.owari{-webkit-mask:radial-gradient(circle at 50% 50%,transparent var(--ana,0%),#000 calc(var(--ana,0%) + .3%));',
    '  mask:radial-gradient(circle at 50% 50%,transparent var(--ana,0%),#000 calc(var(--ana,0%) + .3%))}',
    '.al.owari{pointer-events:none}'
  ].join('');

  function e(na, cls) { return '<img class="' + (cls || '') + '" src="images/load/' + na + '.webp" alt="">'; }
  var USHIRO = {
    top: '',
    music: e('record', 'al-ban'),
    game: e('ninjin', 'al-saku'),
    world: '',
    comic: e('page', 'al-pe') + e('page', 'al-pe')
  };
  var NAKA = (kata === 'top' ? '<div class="al-to h"></div><div class="al-to m"></div>' : '')
    + '<div class="al-n">' + USHIRO[kata]
    + (kata === 'world' ? '<div class="al-fune"><div class="al-uma"></div></div><div class="al-nami"></div>' : '<div class="al-uma"></div>')
    + '<div class="al-ld">' + e(kata + '_ld') + e(kata + '_ten') + e(kata + '_ten') + e(kata + '_ten') + '</div></div>';

  var st = document.createElement('style');
  st.textContent = CSS;
  var maku = document.createElement('div');
  maku.className = 'al al-' + kata;
  maku.setAttribute('aria-hidden', 'true');
  maku.innerHTML = NAKA;
  document.body.appendChild(st);
  document.body.appendChild(maku);

  var hiraita = Date.now();
  var hajime = 0;        /* 演出の絵がそろって、動きだした時刻 */
  var owatta = false;
  var matsu = null;      /* 待っている絵。ページを読み終えるまでは null */

  /* 演出の絵そのものを待つ。遅い回線では 0.9秒で見切って始める */
  var obi = new Image();
  obi.src = 'images/load/' + kata + '.webp';
  var jibun = [].slice.call(maku.querySelectorAll('img')).concat(obi);

  function tomeru(e) { e.preventDefault(); }
  maku.addEventListener('touchmove', tomeru, { passive: false });
  maku.addEventListener('wheel', tomeru, { passive: false });
  maku.addEventListener('click', tojiru);

  function mieru() {
    var h = window.innerHeight;
    matsu = [].slice.call(document.images).filter(function (g) {
      if (maku.contains(g)) { return false; }
      var r = g.getBoundingClientRect();
      return r.width > 0 && r.top < h && r.bottom > 0;
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mieru);
  } else { mieru(); }

  var tokei = setInterval(function () {
    var ima = Date.now();
    if (!hajime) {
      if (ima - hiraita < 900 && !jibun.every(function (g) { return g.complete; })) { return; }
      hajime = ima;
      maku.classList.add('ok');
    }
    var t = ima - hajime;
    var sorotta = matsu && matsu.every(function (g) { return g.complete; });
    if ((t >= SAITAN[kata] && sorotta) || ima - hiraita >= SAICHO) {
      if (!tomete) { tojiru(); }
    }
  }, 50);

  function tojiru() {
    if (owatta) { return; }
    owatta = true;
    clearInterval(tokei);
    maku.classList.add('owari');
    if (kata === 'music' || kata === 'game') {
      var t0 = Date.now();
      var ana = setInterval(function () {
        var p = Math.min((Date.now() - t0) / 420, 1);
        maku.style.setProperty('--ana', (p * p * 105) + '%');
        if (p >= 1) { clearInterval(ana); }
      }, 16);
    }
    setTimeout(function () {
      if (maku.parentNode) { maku.parentNode.removeChild(maku); }
      if (st.parentNode) { st.parentNode.removeChild(st); }
    }, 620);
  }

  /* トップを見ているあいだに、ミュージックとあそぶの絵を裏で読んでおく。
     曲そのものは重いので読まない。通信量を節約する設定と、遅い回線ではやらない */
  function sakiyomi() {
    var c = navigator.connection;
    if (c && (c.saveData || /2g|3g/.test(c.effectiveType || ''))) { return; }
    ['images/music/banner.webp', 'images/game/banner.webp'].forEach(yomu);
    var s = document.createElement('script');
    s.src = 'js/afro-music.js';
    s.onload = function () {
      if (typeof TRACKS !== 'undefined') {
        TRACKS.slice(0, 6).forEach(function (t) { if (t.art) { yomu(t.art); } });
      }
    };
    document.body.appendChild(s);
  }
  function yomu(u) { var g = new Image(); g.decoding = 'async'; g.src = u; }
})();

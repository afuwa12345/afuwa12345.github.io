/* ============================================================
   MUSIC ページ（music.html）の中身

   曲は js/afro-music.js の TRACKS。このファイルは、それを
   ならべて、えらばれた曲を鳴らすだけ。

   ▼ 覚えておくと直しやすいところ
     ・音は <audio id="muAudio"> 1つを使いまわしている。
       曲を変えるときは src を差しかえるだけ
     ・バーの動きは本物の音量をひろっている（WebAudio）。
       使えないブラウザでは、バーだけ静かに消える
     ・操作は指だけ。キーの操作は足していない
   ============================================================ */
(function () {
  'use strict';

  var list = document.getElementById('muList');
  if (!list) { return; }

  var tracks = (typeof TRACKS !== 'undefined' && TRACKS) ? TRACKS : [];
  var sitei = (typeof MUSIC_ART !== 'undefined' && MUSIC_ART) ? MUSIC_ART : '';

  if (!tracks.length) {
    list.innerHTML = '<li class="mu-empty">曲はまだありません。<br>もうすこし待ってください。</li>';
    return;
  }

  var el = {
    now:   document.getElementById('muNow'),
    head:  document.getElementById('muListHead'),
    count: document.getElementById('muCount'),
    art:   document.getElementById('muArt'),
    name:  document.getElementById('muName'),
    by:    document.getElementById('muBy'),
    note:  document.getElementById('muNote'),
    lyrBtn:   document.getElementById('muLyrBtn'),
    pv:       document.getElementById('muPv'),
    lyrLabel: document.getElementById('muLyrLabel'),
    lyr:      document.getElementById('muLyr'),
    viz:   document.getElementById('muViz'),
    cur:   document.getElementById('muCur'),
    dur:   document.getElementById('muDur'),
    seek:  document.getElementById('muSeek'),
    play:  document.getElementById('muPlay'),
    icon:  document.getElementById('muPlayIcon'),
    prev:  document.getElementById('muPrev'),
    next:  document.getElementById('muNext'),
    shuf:  document.getElementById('muShuf'),
    rep:   document.getElementById('muRep'),
    audio: document.getElementById('muAudio'),

    /* 再生画面（ポップ）と、下の小さい帯 */
    pop:      document.getElementById('muPop'),
    popBg:    document.getElementById('muPopBg'),
    close:    document.getElementById('muClose'),
    grab:     document.getElementById('muGrab'),
    card:     document.getElementById('muNow'),
    mini:     document.getElementById('muMini'),
    miniOpen: document.getElementById('muMiniOpen'),
    miniArt:  document.getElementById('muMiniArt'),
    miniName: document.getElementById('muMiniName'),
    miniBy:   document.getElementById('muMiniBy'),
    miniPlay: document.getElementById('muMiniPlay'),
    miniIcon: document.getElementById('muMiniIcon'),
    miniProg: document.getElementById('muMiniProg')
  };

  var ima = -1;          // いま選ばれている曲の番号。まだなら -1
  var random = false;
  var kurikaesi = false;
  var tsumami = false;   // 送りのつまみを押している間
  var rows = [];

  /* ---- 曲をまるごと手元に置く ----
     Cloudflare が「途中から配る」(Range) に対応していないので、
     ふつうに <audio src> で鳴らすと、まだ落としていない先へは飛べない
     （0 にもどってしまう）。
     そこで裏で fetch して1曲まるごと受けとり、そちらに差しかえる。
     fetch は再生と違って速度を絞られないので、たいてい数秒で終わる。
       zenbu[id]   … まるごと読めた曲の URL
       yomichu[id] … いま読んでいる最中 */
  var zenbu = {};
  var yomichu = {};

  var ICON_PLAY = 'M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1l-10.6-6.8A.6.6 0 0 0 8 5.2z';
  /* 一覧のジャケットにのせる小さな▶ */
  var SANKAKU = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">'
              + '<path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1l-10.6-6.8A.6.6 0 0 0 8 5.2z"/></svg>';
  var ICON_STOP = 'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z';

  /* ---------- 細かい道具 ---------- */

  function jikan(s) {
    if (!isFinite(s) || s < 0) { return '0:00'; }
    var m = Math.floor(s / 60);
    var b = Math.floor(s % 60);
    return m + ':' + (b < 10 ? '0' : '') + b;
  }

  function e(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function art(t) { return t.art || sitei; }
  function by(t) { return t.artist || 'AFRO Horse'; }

  /* ---------- 一覧を組みたてる ---------- */

  function tsukuru() {
    var h = '';
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      var a = e(art(t));
      h += '<li>'
        +  '<button type="button" class="mu-row" data-i="' + i + '">'
        /* うしろに敷くジャケット（ぼかし用）と、その上の暗い幕 */
        +    '<span class="mu-rowbg" aria-hidden="true" style="background-image:url(&#39;' + a + '&#39;)"></span>'
        +    '<span class="mu-rowveil" aria-hidden="true"></span>'
        /* 番号と長さは、絵のかどにのせるのでここに入れてある。
           ▶よりあとに置くこと（あとのものが上にのる） */
        +    '<span class="mu-rowjk">'
        +      '<img class="mu-rowart" src="' + a + '" alt="" loading="lazy" decoding="async">'
        +      '<span class="mu-rowplay" aria-hidden="true"><i>' + SANKAKU + '</i></span>'
        +      '<span class="mu-eq" aria-hidden="true"><i></i><i></i><i></i></span>'
        +      '<span class="mu-rowno">' + (i < 9 ? '0' : '') + (i + 1) + '</span>'
        +      '<span class="mu-rowtime" data-t="' + i + '">–:––</span>'
        +    '</span>'
        +    '<span class="mu-rowtxt">'
        +      '<span class="mu-rowname">' + e(t.title) + '</span>'
        +      '<span class="mu-rowby">' + e(by(t)) + '</span>'
        +    '</span>'
        +  '</button>'
        +  '</li>';
    }
    list.innerHTML = h;
    rows = [].slice.call(list.querySelectorAll('.mu-row'));

    el.count.textContent = tracks.length + '曲';
    el.head.hidden = false;

    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var i = Number(r.getAttribute('data-i'));
        /* 同じ曲をもう一度おしたら、止めずに再生画面をひらく */
        if (i === ima) { hiraku(); } else { erabu(i, true); }
      });
    });
  }

  /* 一覧に流れる時間を入れる。音そのものはまだ読まない */
  function nagasa() {
    tracks.forEach(function (t, i) {
      var a = new Audio();
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', function () {
        var span = list.querySelector('[data-t="' + i + '"]');
        if (span) { span.textContent = jikan(a.duration); }
      });
      a.src = t.src;
    });
  }

  /* ---------- 曲をまるごと読む ---------- */

  function marugoto(t) {
    if (zenbu[t.id] || yomichu[t.id]) { return; }
    if (!window.fetch || !window.URL || !URL.createObjectURL) { return; }
    yomichu[t.id] = true;
    fetch(t.src).then(function (r) {
      if (!r.ok) { throw new Error('よめない'); }
      return r.blob();
    }).then(function (b) {
      zenbu[t.id] = URL.createObjectURL(b);
      yomichu[t.id] = false;
      /* 止まっているうちに差しかえておけば、音が途切れない */
      if (ima >= 0 && tracks[ima].id === t.id && el.audio.paused) { sashikae(); }
    })['catch'](function () {
      yomichu[t.id] = false;      /* 読めなくても、ふつうの再生はできる */
    });
  }

  /* まるごと読んだほうに差しかえる。鳴っていた場所と状態はそのまま。
     tobi を渡すと、その秒数へ飛ぶ */
  function sashikae(tobi) {
    if (ima < 0) { return false; }
    var u = zenbu[tracks[ima].id];
    if (!u || el.audio.src === u) { return false; }
    var basho = (typeof tobi === 'number') ? tobi : el.audio.currentTime;
    var natteta = !el.audio.paused;
    var modosu = function () {
      el.audio.removeEventListener('loadedmetadata', modosu);
      try { el.audio.currentTime = basho; } catch (err) { /* 無視 */ }
      if (natteta) { narasu(); }
    };
    el.audio.addEventListener('loadedmetadata', modosu);
    el.audio.src = u;
    el.audio.load();
    return true;
  }

  /* えらばれていない曲の分は捨てる。持ちっぱなしだと重くなる */
  function katazuke(nokosu) {
    Object.keys(zenbu).forEach(function (k) {
      if (k !== nokosu) { URL.revokeObjectURL(zenbu[k]); delete zenbu[k]; }
    });
  }

  /* ---------- 曲をえらぶ・鳴らす ---------- */

  /* ===== 歌詞 =====
     js/afro-lyrics.js にその曲の id があればボタンを出す。
     無ければボタンごと出さない（空の枠だけ残るのはみっともない） */
  /* ===== PV =====
     曲に pv（YouTubeのURL）があればボタンを出す。
     押したら曲を止める。止めないと、別タブのPVと音が重なる */
  function pv(t) {
    if (!el.pv) { return; }
    if (!t.pv) {
      el.pv.hidden = true;
      el.pv.removeAttribute('href');
      return;
    }
    el.pv.href = t.pv;
    el.pv.hidden = false;
  }

  function kashi(t) {
    if (!el.lyrBtn) { return; }
    var zen = (typeof LYRICS === 'object' && LYRICS) ? LYRICS[t.id] : null;

    /* 曲が変わったら、まずとじた状態に戻す */
    el.lyr.hidden = true;
    el.lyrBtn.setAttribute('aria-expanded', 'false');
    el.lyrLabel.textContent = '歌詞をみる';

    if (!zen || !zen.length) { el.lyrBtn.hidden = true; el.lyr.innerHTML = ''; return; }
    el.lyrBtn.hidden = false;

    var ha = '';
    zen.forEach(function (k) {
      ha += '<div class="mu-lyr-blk">';
      if (k.tag) { ha += '<span class="mu-lyr-tag">' + e(k.tag) + '</span>'; }
      (k.lines || []).forEach(function (g) { ha += '<p>' + e(g) + '</p>'; });
      ha += '</div>';
    });
    el.lyr.innerHTML = ha;
  }

  if (el.pv) {
    el.pv.addEventListener('click', function () { kiru(); });
  }

  if (el.lyrBtn) {
    el.lyrBtn.addEventListener('click', function () {
      var deteru = el.lyr.hidden;
      el.lyr.hidden = !deteru;
      el.lyrBtn.setAttribute('aria-expanded', deteru ? 'true' : 'false');
      el.lyrLabel.textContent = deteru ? '歌詞をとじる' : '歌詞をみる';
      /* 開いたときは、歌詞の頭が見えるところまで寄せる */
      if (deteru) {
        setTimeout(function () {
          el.lyrBtn.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }, 30);
      }
    });
  }

  /* shizuka … 曲が終わって自動で進むとき。再生画面をとじている人の前に
     勝手に出てこないように、ひらかずに鳴らす */
  function erabu(i, sugu, shizuka) {
    if (i < 0 || i >= tracks.length) { return; }
    var t = tracks[i];
    ima = i;
    el.audio.src = zenbu[t.id] || t.src;
    katazuke(t.id);      /* 差しかえた後に捨てる。先に捨てると一瞬エラーになる */
    marugoto(t);
    el.art.src = art(t);
    el.art.alt = t.title + ' のジャケット';
    el.name.textContent = t.title;
    el.by.textContent = by(t);
    el.note.textContent = t.note || '';
    kashi(t);
    pv(t);
    if (window.AFRO_NIGHT) { window.AFRO_NIGHT.kyoku(t); }
    el.seek.value = 0;
    el.seek.style.setProperty('--p', '0%');
    el.cur.textContent = '0:00';
    el.dur.textContent = '0:00';

    el.miniArt.src = art(t);
    el.miniName.textContent = t.title;
    el.miniBy.textContent = by(t);
    el.miniProg.style.width = '0%';
    el.mini.hidden = false;
    document.body.classList.add('has-mini');

    rows.forEach(function (r, n) { r.classList.toggle('is-on', n === i); });
    shirase(t);

    if (sugu) { if (!shizuka) { hiraku(); } narasu(); }
  }

  function narasu() {
    if (ima < 0) { erabu(0, false); }
    oto();                                   // 音をひろう用意（最初のタップで）
    var p = el.audio.play();
    if (p && p.catch) { p.catch(function () { /* 止められたときは何もしない */ }); }
  }

  function kiru() { el.audio.pause(); }

  /* 次の曲へ。最後の曲の次は、1曲目にもどる */
  function tsugi(temotode) {
    if (random && tracks.length > 1) {
      var n = ima;
      while (n === ima) { n = Math.floor(Math.random() * tracks.length); }
      erabu(n, true, !temotode);
      return;
    }
    erabu((ima + 1) % tracks.length, true, !temotode);
  }

  function mae() {
    /* 3秒より後なら、まず頭にもどす（よくある動き） */
    if (el.audio.currentTime > 3) { el.audio.currentTime = 0; return; }
    if (ima - 1 >= 0) { erabu(ima - 1, true); }
    else { erabu(tracks.length - 1, true); }
  }

  /* スマホのロック画面にも曲名を出す */
  function shirase(t) {
    if (!('mediaSession' in navigator) || !window.MediaMetadata) { return; }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title,
        artist: by(t),
        album: 'AFRO Horse',
        artwork: [{ src: new URL(art(t), location.href).href, sizes: '512x512' }]
      });
      navigator.mediaSession.setActionHandler('play', narasu);
      navigator.mediaSession.setActionHandler('pause', kiru);
      navigator.mediaSession.setActionHandler('previoustrack', mae);
      navigator.mediaSession.setActionHandler('nexttrack', function () { tsugi(true); });
    } catch (err) { /* 使えない端末では黙って飛ばす */ }
  }

  /* ---------- 音に合わせて動くバー ---------- */

  var ac = null, kaiseki = null, hako = null, vctx = null, mawasu = 0;

  function oto() {
    if (ac || !el.viz) { return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { el.viz.style.display = 'none'; return; }
    try {
      ac = new AC();
      var moto = ac.createMediaElementSource(el.audio);
      kaiseki = ac.createAnalyser();
      kaiseki.fftSize = 128;
      kaiseki.smoothingTimeConstant = 0.78;
      moto.connect(kaiseki);
      kaiseki.connect(ac.destination);        /* つなぎ忘れると音が出なくなる */
      hako = new Uint8Array(kaiseki.frequencyBinCount);
      vctx = el.viz.getContext('2d');
      habawo();
    } catch (err) {
      ac = null;
      el.viz.style.display = 'none';          /* 使えないなら、ただ消す */
    }
  }

  function habawo() {
    if (!vctx) { return; }
    var r = window.devicePixelRatio || 1;
    var w = el.viz.clientWidth || 320;
    var h = el.viz.clientHeight || 54;
    el.viz.width = Math.round(w * r);
    el.viz.height = Math.round(h * r);
    vctx.setTransform(r, 0, 0, r, 0, 0);
  }

  function egaku() {
    mawasu = requestAnimationFrame(egaku);
    if (!vctx || !kaiseki) { return; }
    kaiseki.getByteFrequencyData(hako);

    var w = el.viz.clientWidth, h = el.viz.clientHeight;
    vctx.clearRect(0, 0, w, h);

    var kazu = 34;
    var haba = w / kazu;
    var futo = Math.max(2, haba * 0.52);
    for (var i = 0; i < kazu; i++) {
      /* 低い音ばかり見ても面白くないので、下から上へ広く拾う */
      var p = Math.floor(Math.pow(i / kazu, 1.45) * (hako.length - 1));
      var v = hako[p] / 255;
      var takasa = Math.max(2, v * h);
      var x = i * haba + (haba - futo) / 2;
      var y = h - takasa;
      var g = vctx.createLinearGradient(0, y, 0, h);
      g.addColorStop(0, 'rgba(201,166,255,.95)');
      g.addColorStop(1, 'rgba(138,92,240,.28)');
      vctx.fillStyle = g;
      vctx.beginPath();
      if (vctx.roundRect) { vctx.roundRect(x, y, futo, takasa, futo / 2); }
      else { vctx.rect(x, y, futo, takasa); }
      vctx.fill();
    }
  }

  function tomeru() {
    if (mawasu) { cancelAnimationFrame(mawasu); mawasu = 0; }
    if (vctx) { vctx.clearRect(0, 0, el.viz.clientWidth, el.viz.clientHeight); }
  }

  /* ---------- 画面の出し入れ ---------- */

  function sugata(nagareteru) {
    el.now.classList.toggle('is-play', nagareteru);
    list.classList.toggle('mu-now-playing', nagareteru);
    odori(nagareteru);
    var michi = el.icon.querySelector('path');
    if (michi) { michi.setAttribute('d', nagareteru ? ICON_STOP : ICON_PLAY); }
    el.play.setAttribute('aria-label', nagareteru ? '一時停止' : '再生');
    el.miniIcon.setAttribute('d', nagareteru ? ICON_STOP : ICON_PLAY);
    el.miniPlay.setAttribute('aria-label', nagareteru ? '一時停止' : '再生');
  }

  /* ---------- 再生画面（ポップ）の出し入れ ----------
     とじても音は止めない。下の小さい帯から、またひらける。 */

  /* AFRO NIGHT（js/afro-night.js）。画面をとじている間は踊らせない（電池のむだ） */
  function odori(nagareteru) {
    if (window.AFRO_NIGHT) { window.AFRO_NIGHT.nagareru(nagareteru && aita); }
  }

  var aita = false;
  var modorisaki = 0;   /* ポップを出したときの、ページの位置 */

  /* うしろを動かなくする。body ごと貼りつけてしまう */
  function tometeoku() {
    modorisaki = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.style.top = (-modorisaki) + 'px';
    /* パソコンでは、スクロールバーが消えたぶん中身が右にずれる。
       同じはばを足して、ずれないようにしておく */
    var sukima = window.innerWidth - document.documentElement.clientWidth;
    if (sukima > 0) { document.body.style.paddingRight = sukima + 'px'; }
    document.documentElement.classList.add('mu-lock');
    document.body.classList.add('mu-lock');
  }

  function modosu() {
    document.documentElement.classList.remove('mu-lock');
    document.body.classList.remove('mu-lock');
    document.body.style.top = '';
    document.body.style.paddingRight = '';
    window.scrollTo(0, modorisaki);
  }

  function hiraku() {
    if (aita) { return; }
    aita = true;
    el.pop.hidden = false;
    odori(!el.audio.paused);
    tometeoku();
    /* hidden を外したそのフレームで class を足すと、せり上がりが出ない */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!aita) { return; }
        el.pop.classList.add('is-open');
        el.mini.classList.add('is-away');
        habawo();            /* 見えるようになってから、バーの幅をはかる */
      });
    });
  }

  function tojiru() {
    if (!aita) { return; }
    aita = false;
    el.pop.classList.remove('is-open', 'is-drag');
    el.card.style.transform = '';
    el.mini.classList.remove('is-away');
    modosu();

    var owari = function () {
      el.card.removeEventListener('transitionend', owari);
      if (!aita) { el.pop.hidden = true; odori(false); }
    };
    el.card.addEventListener('transitionend', owari);
    setTimeout(owari, 430);  /* transitionend が来ない端末のため */
  }

  /* 下にはらってとじる。つまみだけでなく、カードのどこからでも。
     ただし中身を上までスクロールしているときだけ。でないと、
     ふつうに中を下へスクロールできなくなる。操作は指だけ */
  (function () {
    var hajimeY = 0, hajimeX = 0, saigoY = 0;
    var oshiteru = false, kimatta = false, ue = false;

    function yy(ev) { return ev.touches ? ev.touches[0].clientY : ev.clientY; }
    function xx(ev) { return ev.touches ? ev.touches[0].clientX : ev.clientX; }

    function naka(ev, sagasu) {
      var t = ev.target;
      return !!(t && t.closest && t.closest(sagasu));
    }

    function sawaru(ev) {
      if (!aita) { return; }
      if (naka(ev, '.mu-seek')) { return; }   /* 送りのつまみの上では拾わない */
      oshiteru = true; kimatta = false;
      hajimeY = saigoY = yy(ev);
      hajimeX = xx(ev);
      /* つまみからなら、いつでも。それ以外は いちばん上にいるときだけ */
      ue = naka(ev, '.mu-grab') || el.card.scrollTop <= 0;
    }

    function ugoku(ev) {
      if (!oshiteru) { return; }
      saigoY = yy(ev);
      var dy = saigoY - hajimeY;
      var dx = Math.abs(xx(ev) - hajimeX);

      if (!kimatta) {
        if (Math.abs(dy) < 8 && dx < 8) { return; }   /* まだ向きが決まらない */
        if (dy > 0 && dy > dx && ue) {
          kimatta = true;
          el.pop.classList.add('is-drag');
        } else {
          oshiteru = false;        /* 上むき・横むきは、ふつうのスクロールに任せる */
          return;
        }
      }

      var d = Math.max(0, dy);
      el.card.style.transform = 'translateY(' + d + 'px)';
      el.pop.style.setProperty('--d', String(Math.max(0, 1 - d / 420)));
      if (ev.cancelable) { ev.preventDefault(); }
    }

    function hanasu() {
      if (!oshiteru) { return; }
      oshiteru = false;
      var susunda = saigoY - hajimeY;
      el.pop.classList.remove('is-drag');
      el.card.style.transform = '';
      el.pop.style.removeProperty('--d');
      if (kimatta && susunda > 86) { tojiru(); }
      kimatta = false;
    }

    el.card.addEventListener('touchstart', sawaru, { passive: true });
    el.card.addEventListener('touchmove', ugoku, { passive: false });
    el.card.addEventListener('touchend', hanasu);
    el.card.addEventListener('touchcancel', hanasu);
    el.card.addEventListener('mousedown', sawaru);
    document.addEventListener('mousemove', ugoku);
    document.addEventListener('mouseup', hanasu);
    /* 指やマウスを はなしたことを取りこぼすと、画面が
       中とちゅうで止まったままになる。拾える合図は全部拾う */
    document.addEventListener('pointerup', hanasu);
    document.addEventListener('pointercancel', hanasu);
    window.addEventListener('blur', hanasu);
    el.card.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
  })();

  /* ---------- つなぐ ---------- */

  el.close.addEventListener('click', tojiru);
  el.popBg.addEventListener('click', tojiru);
  el.miniOpen.addEventListener('click', hiraku);
  el.miniPlay.addEventListener('click', function () {
    if (el.audio.paused) { narasu(); } else { kiru(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (aita && (ev.key === 'Escape' || ev.key === 'Esc')) { tojiru(); }
  });

  el.play.addEventListener('click', function () {
    if (el.audio.paused) { narasu(); } else { kiru(); }
  });
  el.next.addEventListener('click', function () { tsugi(true); });
  el.prev.addEventListener('click', mae);

  el.shuf.addEventListener('click', function () {
    random = !random;
    el.shuf.classList.toggle('is-on', random);
    el.shuf.setAttribute('aria-pressed', random ? 'true' : 'false');
  });
  el.rep.addEventListener('click', function () {
    kurikaesi = !kurikaesi;
    el.rep.classList.toggle('is-on', kurikaesi);
    el.rep.setAttribute('aria-pressed', kurikaesi ? 'true' : 'false');
  });

  el.seek.addEventListener('input', function () {
    tsumami = true;
    var d = el.audio.duration;
    el.seek.style.setProperty('--p', (el.seek.value / 10) + '%');
    if (isFinite(d)) { el.cur.textContent = jikan(d * el.seek.value / 1000); }
  });
  el.seek.addEventListener('change', function () {
    tsumami = false;
    var d = el.audio.duration;
    if (!isFinite(d) || d <= 0) { return; }
    var saki = d * el.seek.value / 1000;
    var u = (ima >= 0) ? zenbu[tracks[ima].id] : null;

    if (u && el.audio.src === u) { el.audio.currentTime = saki; return; }
    if (u) { sashikae(saki); return; }

    /* まだ読みおわっていない。落としたところより先へ飛ぶと
       頭にもどされてしまうので、落ちている端で止めておく */
    var b = el.audio.buffered;
    var hashi = b.length ? b.end(b.length - 1) : 0;
    el.audio.currentTime = Math.min(saki, Math.max(0, hashi - 0.3));
  });

  el.audio.addEventListener('play', function () { sugata(true); if (ac) { if (ac.state === 'suspended') { ac.resume(); } tomeru(); egaku(); } });
  el.audio.addEventListener('pause', function () {
    sugata(false); tomeru();
    /* 止まっている間に差しかえておく。ただし曲が終わったときはやらない。
       ここで差しかえると「終わった」の合図が消えて、次の曲に行かなくなる */
    if (!el.audio.ended) { sashikae(); }
  });
  el.audio.addEventListener('ended', function () {
    /* リピート中は、ランダムより先に、いまの曲をもう一度 */
    if (kurikaesi) {
      if (!sashikae(0)) { el.audio.currentTime = 0; }
      narasu();
      return;
    }
    tsugi(false);
  });
  el.audio.addEventListener('loadedmetadata', function () {
    el.dur.textContent = jikan(el.audio.duration);
  });
  el.audio.addEventListener('timeupdate', function () {
    if (tsumami) { return; }
    var d = el.audio.duration;
    el.cur.textContent = jikan(el.audio.currentTime);
    if (isFinite(d) && d > 0) {
      var p = el.audio.currentTime / d * 1000;
      el.seek.value = p;
      el.seek.style.setProperty('--p', (p / 10) + '%');
      el.miniProg.style.width = (p / 10) + '%';
    }
  });
  el.audio.addEventListener('error', function () {
    el.note.textContent = '※この曲が読みこめませんでした';
  });

  window.addEventListener('resize', habawo);

  /* ---------- はじまり ---------- */

  tsukuru();
  nagasa();
  /* はじめは一覧だけ。曲をえらんで、はじめて再生画面が出る */
})();

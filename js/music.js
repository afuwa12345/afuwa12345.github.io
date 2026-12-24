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
    audio: document.getElementById('muAudio')
  };

  var ima = -1;          // いま選ばれている曲の番号。まだなら -1
  var random = false;
  var kurikaesi = false;
  var tsumami = false;   // 送りのつまみを押している間
  var rows = [];

  var ICON_PLAY = 'M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1l-10.6-6.8A.6.6 0 0 0 8 5.2z';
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
      h += '<li>'
        +  '<button type="button" class="mu-row" data-i="' + i + '">'
        +    '<span class="mu-no">' + (i + 1) + '</span>'
        +    '<span class="mu-eq" aria-hidden="true"><i></i><i></i><i></i></span>'
        +    '<img class="mu-rowart" src="' + e(art(t)) + '" alt="" loading="lazy" decoding="async">'
        +    '<span class="mu-rowtxt">'
        +      '<span class="mu-rowname">' + e(t.title) + '</span>'
        +      '<span class="mu-rowby">' + e(by(t)) + '</span>'
        +    '</span>'
        +    '<span class="mu-rowtime" data-t="' + i + '">–:––</span>'
        +  '</button>'
        +  '</li>';
    }
    list.innerHTML = h;
    rows = [].slice.call(list.querySelectorAll('.mu-row'));

    el.count.textContent = tracks.length + '曲';
    el.head.hidden = false;
    el.now.hidden = false;

    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var i = Number(r.getAttribute('data-i'));
        if (i === ima) { kiru(); } else { erabu(i, true); }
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

  /* ---------- 曲をえらぶ・鳴らす ---------- */

  function erabu(i, sugu) {
    if (i < 0 || i >= tracks.length) { return; }
    var t = tracks[i];
    ima = i;

    el.audio.src = t.src;
    el.art.src = art(t);
    el.art.alt = t.title + ' のジャケット';
    el.name.textContent = t.title;
    el.by.textContent = by(t);
    el.note.textContent = t.note || '';
    el.seek.value = 0;
    el.seek.style.setProperty('--p', '0%');
    el.cur.textContent = '0:00';
    el.dur.textContent = '0:00';

    rows.forEach(function (r, n) { r.classList.toggle('is-on', n === i); });
    shirase(t);

    if (sugu) { narasu(); }
  }

  function narasu() {
    if (ima < 0) { erabu(0, false); }
    oto();                                   // 音をひろう用意（最初のタップで）
    var p = el.audio.play();
    if (p && p.catch) { p.catch(function () { /* 止められたときは何もしない */ }); }
  }

  function kiru() { el.audio.pause(); }

  function tsugi(temotode) {
    if (random && tracks.length > 1) {
      var n = ima;
      while (n === ima) { n = Math.floor(Math.random() * tracks.length); }
      erabu(n, true);
      return;
    }
    if (ima + 1 < tracks.length) { erabu(ima + 1, true); }
    else if (temotode || kurikaesi) { erabu(0, true); }
    else { kiru(); }                          // 最後まで来たら、そこで止まる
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
    var michi = el.icon.querySelector('path');
    if (michi) { michi.setAttribute('d', nagareteru ? ICON_STOP : ICON_PLAY); }
    el.play.setAttribute('aria-label', nagareteru ? '一時停止' : '再生');
  }

  /* ---------- つなぐ ---------- */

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
    var d = el.audio.duration;
    if (isFinite(d)) { el.audio.currentTime = d * el.seek.value / 1000; }
    tsumami = false;
  });

  el.audio.addEventListener('play', function () { sugata(true); if (ac) { if (ac.state === 'suspended') { ac.resume(); } tomeru(); egaku(); } });
  el.audio.addEventListener('pause', function () { sugata(false); tomeru(); });
  el.audio.addEventListener('ended', function () {
    if (kurikaesi && tracks.length === 1) { el.audio.currentTime = 0; narasu(); return; }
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
    }
  });
  el.audio.addEventListener('error', function () {
    el.note.textContent = '※この曲が読みこめませんでした';
  });

  window.addEventListener('resize', habawo);

  /* ---------- はじまり ---------- */

  tsukuru();
  nagasa();
  erabu(0, false);     // 1曲目を出しておくだけ。鳴らすのはタップしてから
})();

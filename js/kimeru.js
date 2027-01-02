/* ============================================================
   アフロ馬で決めよう
   名前をつけたアフロ馬を走らせて、ビリ（または1着）を1人決める。

   ・着順は、走りだす前に crypto の乱数で決める（全員おなじ確率）。
     レースはその着順に着くように、抜きつ抜かれつの道すじを作って見せている
   ・決め手になる2頭（ビリ決めなら最後の2頭）は、かならず鼻の差にする
   ・「うしろに何頭身いるか」を b で持つ。0が先頭の目安。左に向かって走る
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var UMA = [
    { id: 'afuwa',    na: 'アフワ' },
    { id: 'buruma',   na: 'ブルマ' },
    { id: 'chafuwa',  na: 'チャフワ' },
    { id: 'ginma',    na: 'ギンマ' },
    { id: 'kurofuwa', na: 'クロフワ' },
    { id: 'momo',     na: 'モモ' },
    { id: 'midori',   na: 'ミドリ' },
    { id: 'lemon',    na: 'レモン' }
  ];
  var DAI = [
    { t: 'おごる人',     w: 'biri', k: 'おごり！' },
    { t: '買い出し',     w: 'biri', k: '買い出し！' },
    { t: '罰ゲーム',     w: 'biri', k: '罰ゲーム！' },
    { t: 'いいことある人', w: 'ichi', k: 'おめでとう！' },
    { t: 'じぶんで書く',  w: 'biri', k: '' }
  ];
  var MAX = 8, KEY = 'afro.kimeru';
  var set = { names: ['', '', '', ''], dai: 0, w: 'biri', jibun: '' };
  try {
    var o = JSON.parse(localStorage.getItem(KEY));
    if (o && Array.isArray(o.names) && o.names.length >= 2) {
      set.names = o.names.slice(0, MAX).map(function (s) { return String(s).slice(0, 8); });
      set.dai = DAI[o.dai] ? o.dai : 0;
      set.w = o.w === 'ichi' ? 'ichi' : 'biri';
      set.jibun = String(o.jibun || '').slice(0, 12);
    }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} }

  /* ---------- 入れる画面 ---------- */
  function face(i, mood) { return 'images/kimeru/' + UMA[i].id + '_' + mood + '.webp'; }
  function drawDai() {
    $('dais').innerHTML = '';
    DAI.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (i === set.dai ? ' on' : ''); b.textContent = d.t;
      b.onclick = function () { set.dai = i; set.w = d.w; drawDai(); save(); if (i === 4) $('dai').focus(); };
      $('dais').appendChild(b);
    });
    $('dai').hidden = set.dai !== 4; $('dai').value = set.jibun;
    $('who').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.w === set.w); });
  }
  $('dai').oninput = function () { set.jibun = this.value; save(); };
  $('who').onclick = function (e) { var w = e.target.dataset.w; if (w) { set.w = w; drawDai(); save(); } };
  function drawRows() {
    $('rows').innerHTML = '';
    set.names.forEach(function (n, i) {
      var r = document.createElement('div'); r.className = 'row';
      var im = document.createElement('img'); im.src = face(i, 'futsu'); im.alt = '';
      var t = document.createElement('input');
      t.maxLength = 8; t.placeholder = UMA[i].na; t.value = n; t.setAttribute('aria-label', (i + 1) + '人目の名前'); t.enterKeyHint = 'next';
      t.oninput = function () { set.names[i] = t.value; save(); };
      t.onkeydown = function (e) {
        if (e.key !== 'Enter' || e.isComposing) return;
        var all = $('rows').querySelectorAll('input');
        if (all[i + 1]) all[i + 1].focus(); else t.blur();
      };
      r.appendChild(im); r.appendChild(t);
      if (set.names.length > 2) {
        var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'この人をはずす');
        x.onclick = function () { set.names.splice(i, 1); drawRows(); save(); };
        r.appendChild(x);
      }
      $('rows').appendChild(r);
    });
    $('add').hidden = set.names.length >= MAX;
  }
  $('add').onclick = function () {
    set.names.push(''); drawRows(); save();
    var a = $('rows').querySelectorAll('input'); a[a.length - 1].focus();
  };

  /* ---------- 絵 ---------- */
  function load(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  var pic = {}, bg = null;
  function prep(n) {
    var l = [load('images/kimeru/bg.webp').then(function (i) { bg = i; })];
    for (var k = 0; k < n; k++) (function (k) {
      l.push(load('images/kimeru/' + UMA[k].id + '1.webp').then(function (a) { (pic[k] = pic[k] || [])[0] = a; }));
      l.push(load('images/kimeru/' + UMA[k].id + '2.webp').then(function (a) { (pic[k] = pic[k] || [])[1] = a; }));
      l.push(load(face(k, 'futsu')).then(function (a) { (pic[k] = pic[k] || [])[2] = a; })); 
      l.push(load(face(k, 'make')).then(function (a) { (pic[k] = pic[k] || [])[3] = a; })); l.push(load(face(k, 'kachi')).then(function (a) { (pic[k] = pic[k] || [])[4] = a; }));
    })(k);
    return Promise.all(l);
  }

  /* ---------- 乱数 ---------- */
  function rnd(n) {                     /* 0〜n-1 を、かたよりなく */
    var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
    do { crypto.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function R(a, b) { return a + Math.random() * (b - a); }

  /* ---------- 音 ---------- */
  var ac = null, hum = null;
  function audio() {
    if (!window.Sfx || !Sfx.enabled()) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
    return ac;
  }
  function thump(v) {
    var c = audio(); if (!c) return;
    var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(R(95, 125), t); o.frequency.exponentialRampToValueAtTime(42, t + .08);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .1);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .11);
  }
  function crowd() {                     /* 歓声。うすいノイズを流しておき、直線で大きくする */
    var c = audio(); if (!c || hum) return;
    var n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .6; g.gain.value = .015;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(); hum = { s: s, g: g };
  }
  function cheer(v) { if (hum) hum.g.gain.setTargetAtTime(v, ac.currentTime, .4); }
  function hush() { if (hum) { try { hum.s.stop(); } catch (e) {} hum = null; } }

  /* ---------- レースを組みたてる ---------- */
  var cv = $('cv'), cx = cv.getContext('2d'), VW = 0, VH = 0, DPR = 1;
  var hs, N, SZ, V, D, TL, t, prev, state, hold, zoom, calls, ends, order, pair, raf = 0, dust = [], step = 0, lastCall, focusX, focusY, slow;
  function size() {
    DPR = Math.min(2, window.devicePixelRatio || 1); VW = cv.clientWidth; VH = cv.clientHeight;
    cv.width = VW * DPR; cv.height = VH * DPR;
    if (N) lay();
  }
  function lay() {
    var top = VH * .405, bot = VH * .975;
    SZ = Math.min(VW * (N < 4 ? .44 : .36), (bot - top) / (N * .44 + .56), 250);
    var gap = N > 1 ? Math.min((bot - top - SZ) / (N - 1), SZ * (N < 4 ? .95 : .62)) : 0;
    var used = SZ + gap * (N - 1), y0 = top + (bot - top - used) * .6 + SZ;
    hs.forEach(function (h, i) { h.y = y0 + gap * i; h.s = SZ * (N > 1 ? .9 + .1 * i / (N - 1) : 1); });
  }
  function build(names) {
    N = names.length; order = shuffle(names.map(function (_, i) { return i; }));
    hs = names.map(function (n, i) { return { i: i, na: n, ph: R(0, 1), y: 0, s: 0 }; });
    size();
    var maxB = Math.min(2.6, (VW - SZ * 1.15) / SZ);          /* 画面に全員おさまる広がり */
    V = Math.max(4.2, 720 / SZ); TL = 15.5; D = V * TL;         /* 1頭身が1。TL秒で先頭が着く */
    pair = set.w === 'biri' ? [order[N - 2], order[N - 1]] : [order[0], order[1]];
    var fin = [0];
    for (var k = 1; k < N; k++) fin[k] = R(.3, .6);
    fin[set.w === 'biri' ? N - 1 : 1] = .07;                    /* 決め手の2頭は鼻の差 */
    if (set.w === 'biri' && N > 2) fin[N - 2] = .75;             /* その前は少しあける。ビリ争いだけを見せる */
    var sum = 0; for (k = 0; k < N; k++) { sum += fin[k]; fin[k] = sum; }
    var sc = sum > maxB ? maxB / sum : 1;
    var T = [0, 1.6, 4, 6.4, 8.8, 11.2, 13.4];
    order.forEach(function (hi, r) {
      var h = hs[hi], b = Math.max(.05, fin[r] * (r === 0 ? 1 : sc)); if (r === 0) b = 0;
      h.rank = r; h.fb = b; h.ft = TL + b / V;
      h.p = T.map(function (x, j) { return [x, j === 0 ? maxB * .85 * h.i / (N - 1) : j === 1 ? R(.1, maxB * .5) : R(0, maxB)]; });
      h.p[T.length - 1][1] = Math.min(maxB, Math.max(0, b + R(-.5, .5)));
      h.p.push([h.ft, b]);
    });
    /* 決め手の2頭は、残り2秒でいったん逆の順にしておく。最後に入れかわる */
    var a = hs[pair[0]], z = hs[pair[1]], j = T.length - 1;
    a.p[j][1] = Math.min(maxB, a.fb + .42); z.p[j][1] = Math.max(0, Math.min(z.fb - .22, a.p[j][1] - .25));
    /* 途中で1回は、ビリになる馬が先頭に立ち、勝つ馬がしんがりにいる */
    hs[order[N - 1]].p[3 + rnd(2)][1] = 0;
    hs[order[0]].p[3 + rnd(2)][1] = maxB * .95;
    script(T);
  }
  function bAt(h, x) {
    var p = h.p;
    if (x <= 0) return p[0][1];
    for (var i = 1; i < p.length; i++) if (x <= p[i][0]) {
      var u = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); u = u * u * (3 - 2 * u);
      return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u;
    }
    return p[p.length - 1][1];
  }
  function pos(h, x) { return V * x - bAt(h, x); }
  function rankAt(x) { return hs.slice().sort(function (a, b) { return bAt(a, x) - bAt(b, x); }); }

  /* 実況。道すじをたどって、ほんとうに起きることだけを言う */
  var UP = ['{n}、まくってきた！', '{n}、アフロに追い風！', '{n}、とつぜん本気！', '{n}、外からぐんぐん来た！', '{n}、にんじんを見つけた！'];
  var DOWN = ['{n}、よそ見してる！', '{n}、アフロが重い！', '{n}、くしゃみでブレーキ！', '{n}、手をふってる場合か！', '{n}、おなかが鳴った！'];
  function script(T) {
    var up = shuffle(UP.slice()), dn = shuffle(DOWN.slice()); calls = [[.05, 'いっせいにスタート！']]; ends = [];
    for (var j = 1; j < T.length - 1; j++) {
      var best = null, bad = null;
      hs.forEach(function (h) {
        var d = h.p[j + 1][1] - h.p[j][1];
        if (!best || d < best.d) best = { d: d, h: h };
        if (!bad || d > bad.d) bad = { d: d, h: h };
      });
      var m = (T[j] + T[j + 1]) / 2, useUp = j % 2 ? true : false, e = useUp ? best : bad;
      if (Math.abs(e.d) > .35) {
        calls.push([T[j] + .5, (useUp ? up : dn).pop().replace('{n}', e.h.na)]);
        ends.push({ a: T[j] + .3, b: T[j + 1], h: e.h, up: useUp });
      }
      var r = rankAt(T[j + 1] - .1);
      if (j === 2) calls.push([T[j + 1] - .1, '先頭は' + r[0].na + '！']);
      if (j === 3) calls.push([T[j + 1] - .1, 'いまビリは' + r[N - 1].na + '！']);
    }
    calls.push([11.5, 'さあ、最後の直線！']);
    var a = hs[pair[0]].na, z = hs[pair[1]].na;
    calls.push([13.5, set.w === 'biri' ? (N > 2 ? 'ビリ争いは ' + z + ' と ' + a + '！' : a + ' か、' + z + ' か！') : z + ' と ' + a + ' のたたき合い！']);
    calls.sort(function (x, y) { return x[0] - y[0]; });
  }

  /* ---------- えがく ---------- */
  function text(s, x, y, px, fill) {
    cx.font = '400 ' + px + 'px "Dela Gothic One", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.lineJoin = 'round'; cx.lineWidth = px * .34; cx.strokeStyle = '#1d1410'; cx.strokeText(s, x, y); cx.fillStyle = fill || '#fff'; cx.fillText(s, x, y);
  }
  function draw(dt) {
    var lead = V * t;
    var ax = VW * .5 - (SZ * Math.min(2.6, (VW - SZ * 1.15) / SZ)) / 2 - SZ * .41;   /* 先頭の馬（b=0）の、鼻先のx */
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    /* 決め手の2頭に寄る */
    var tx = VW / 2, ty = VH / 2, tz = 1;
    if (slow) {
      var h1 = hs[pair[0]], h2 = hs[pair[1]], mb = (bAt(h1, t) + bAt(h2, t)) / 2;
      tx = ax + mb * SZ + SZ * .3; ty = (h1.y + h2.y) / 2 - SZ * .5;
      var need = Math.abs(h1.y - h2.y) + SZ * 1.5; tz = Math.max(1.05, Math.min(1.75, VH * .78 / need));
    }
    var q = Math.min(1, dt * 7); zoom += (tz - zoom) * q; focusX += (tx - focusX) * q; focusY += (ty - focusY) * q;
    cx.translate(VW / 2, VH / 2); cx.scale(zoom, zoom);
    var fx = Math.max(VW / 2 / zoom, Math.min(VW - VW / 2 / zoom, focusX)), fy = Math.max(VH / 2 / zoom, Math.min(VH - VH / 2 / zoom, focusY));
    if (slow) fx = focusX;
    cx.translate(-fx, -fy);

    /* 背景。左へ走るので、絵は右へ流れる */
    var gy = VH * .46, bw = 0;
    cx.fillStyle = '#63cf27'; cx.fillRect(-VW, gy - 2, VW * 3, VH);
    var st = SZ * 1.3, o = (lead * SZ) % (st * 2);
    cx.fillStyle = '#8bea3c';
    for (var x = -VW - st * 2 + o; x < VW * 2; x += st * 2) { cx.beginPath(); cx.moveTo(x, VH); cx.lineTo(x + st, VH); cx.lineTo(x + st * .9, gy); cx.lineTo(x - st * .1, gy); cx.fill(); }
    if (bg) {
      /* 絵の下のはし（柵の下）を、地面の線に合わせて置く */
      bw = bg.width * gy / bg.height;
      var s0 = (lead * SZ * .42) % bw;
      for (x = s0 - bw * 2; x < VW * 2; x += bw) cx.drawImage(bg, 0, 0, bg.width, bg.height, x, 0, bw + 1, gy);
    }
    /* ゴール板 */
    var gx = ax - (D - lead) * SZ;
    if (gx > -VW && gx < VW * 2) {
      cx.save(); cx.translate(gx, 0);
      for (var y = gy - 6, c = 0; y < VH + 20; y += 13, c++) { cx.fillStyle = c % 2 ? '#1d1410' : '#fff'; cx.fillRect(-8, y, 8, 13); cx.fillStyle = c % 2 ? '#fff' : '#1d1410'; cx.fillRect(0, y, 8, 13); }
      cx.fillStyle = '#1d1410'; cx.fillRect(-7, gy - 150, 14, 150); cx.fillStyle = '#e8321e'; cx.strokeStyle = '#1d1410'; cx.lineWidth = 5;
      cx.beginPath(); cx.arc(0, gy - 160, 46, 0, 7); cx.fill(); cx.stroke(); text('ゴール', 0, gy - 159, 21, '#fff'); cx.restore();
    }
    /* 砂ぼこり */
    dust = dust.filter(function (d) { return (d.l -= dt) > 0; });
    /* 馬。奥のコースから */
    hs.forEach(function (h) {
      var s = h.s, x = ax + bAt(h, t) * SZ + s * .41, im = pic[h.i] || [];   /* x は馬のまん中 */
      var ev = null; if (state === 'run') ends.forEach(function (e) { if (e.h === h && t > e.a && t < e.b) ev = e; });
      var rate = ev ? (ev.up ? 1.35 : .72) : 1, run = state !== 'gate';
      if (run) h.ph += dt * 3.1 * rate;
      var p = h.ph % 1, two = p >= .5, hop = run ? Math.abs(Math.sin(p * Math.PI * 2)) * s * .075 : Math.abs(Math.sin(t * 3 + h.i)) * 2;
      cx.fillStyle = 'rgba(10,50,10,.28)'; cx.beginPath(); cx.ellipse(x, h.y - s * .02, s * (.36 - hop / s), s * .055, 0, 0, 7); cx.fill();
      dust.forEach(function (d) { if (d.h !== h) return; cx.globalAlpha = d.l * 1.6; cx.fillStyle = '#fff6dc'; cx.beginPath(); cx.arc(x + d.x + (1 - d.l * 2) * s * .55, h.y - d.y, d.r * (1.7 - d.l), 0, 7); cx.fill(); cx.globalAlpha = 1; });
      if (ev && ev.up) { cx.strokeStyle = '#fff'; cx.lineWidth = s * .035; cx.lineCap = 'round'; for (var k = 0; k < 4; k++) { var ly = h.y - s * (.25 + k * .18), lx = x + s * (.5 + ((t * 3 + k * .37) % 1) * .4); cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(lx + s * .34, ly); cx.stroke(); } }
      var g = (two && im[1]) || im[0];
      cx.save(); cx.translate(x, h.y - hop); cx.rotate((ev ? (ev.up ? -.1 : .09) : 0) + (run ? Math.sin(p * Math.PI * 2) * .03 : 0));
      if (g) cx.drawImage(g, -s * .5, -s, s, s);
      var fs = Math.min(s * .2, s * .74 / Math.max(2, h.na.length)); text(h.na, s * .02, -s * .84, Math.max(11, fs));
      cx.restore();
      if (ev && !ev.up) { cx.fillStyle = '#8fd8ff'; cx.strokeStyle = '#1d1410'; cx.lineWidth = 2; for (k = 0; k < 2; k++) { var dy = ((t * 1.6 + k * .5) % 1); cx.beginPath(); cx.ellipse(x - s * (.5 + dy * .1), h.y - s * (.8 - dy * .35) + k * 9, s * .03, s * .05, .3, 0, 7); cx.fill(); cx.stroke(); } }
    });
    /* いまの順番。左が先頭 */
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (state === 'run' && !slow) {
      var r = rankAt(t), w = Math.min(44, (VW - 92) / N), by = 78 + w / 2, bx = VW / 2 - (N * w) / 2;
      cx.font = '900 13px "Zen Kaku Gothic New", sans-serif'; cx.textBaseline = 'middle';
      r.forEach(function (h, i) {
        h.bx = h.bx === undefined ? i : h.bx + (i - h.bx) * Math.min(1, dt * 9);
        var f = (pic[h.i] || [])[2]; if (f) cx.drawImage(f, bx + h.bx * w + 1, by - w / 2, w - 2, w - 2);
      });
      cx.lineWidth = 4; cx.strokeStyle = '#1d1410'; cx.fillStyle = '#fff';
      cx.textAlign = 'right'; cx.strokeText('先頭', bx - 6, by); cx.fillText('先頭', bx - 6, by);
      cx.textAlign = 'left'; cx.strokeText('ビリ', bx + N * w + 6, by); cx.fillText('ビリ', bx + N * w + 6, by);
    }
  }
  function say(s) { if (s === lastCall) return; lastCall = s; var c = $('call'); c.textContent = s; c.classList.remove('don'); void c.offsetWidth; c.classList.add('don'); }
  function cue(s, cls) { $('cue').hidden = !s; $('cue').textContent = s || ''; $('cue').className = 'dela ' + (cls || ''); }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - prev) / 1000); prev = now;
    if (state === 'gate') {
      hold += dt; t = 0;
      var n = 3 - Math.floor(hold / .8);
      if (n !== step) { step = n; if (n > 0) { cue(String(n)); Sfx.count(); } else { cue('ドン！'); Sfx.start(); crowd(); state = 'run'; step = 0; setTimeout(function () { cue(''); }, 500); } }
    } else if (state === 'run') {
      var z = hs[pair[1]], left = z.ft - t;
      slow = left < .55;
      var k = left < .42 ? .2 : slow ? .45 : 1;
      t += dt * k;
      while (calls.length && calls[0][0] <= t) say(calls.shift()[1]);
      var s = Math.floor(t * 9); if (s !== step) { step = s; thump(slow ? .3 : .16); hs.forEach(function (h) { if (Math.random() < .5) dust.push({ h: h, l: .5, x: h.s * .34, y: h.s * R(.02, .1), r: h.s * R(.04, .085) }); }); }
      cheer(t > 11.5 ? .075 : .025);
      if (t >= z.ft) { t = z.ft; state = 'photo'; hold = 0; cue('写真判定', 'shashin'); cheer(.01); Sfx.hit(); say(hs[pair[0]].na + ' か、' + z.na + ' か…'); }
      dt *= k;
    } else if (state === 'photo') {
      hold += dt; dt = 0.0001;
      var q = Math.floor(hold / .16); if (q !== step) { step = q; thump(.22); }
      if (hold > 2.1) { cancelAnimationFrame(raf); result(); return; }
    }
    draw(dt);
  }

  /* ---------- けっか ---------- */
  function result() {
    hush(); cue('');
    var ichi = set.w === 'ichi', h = hs[ichi ? order[0] : order[N - 1]];
    $('oEye').textContent = ichi ? '1着は…' : 'ビリは…';
    $('oFace').src = face(h.i, ichi ? 'kachi' : 'make'); $('oName').textContent = h.na;
    $('oWhat').textContent = set.dai === 4 ? (set.jibun.trim() || 'けってい！') : DAI[set.dai].k;
    $('oList').innerHTML = '';
    order.forEach(function (i, r) {
      var li = document.createElement('li'), d = r ? hs[i].fb - hs[order[r - 1]].fb : 0; if (hs[i] === h) li.className = 'ata';
      var j = document.createElement('span'); j.className = 'j'; j.textContent = (r + 1) + '着';
      var im = document.createElement('img'); im.src = face(i, 'futsu'); im.alt = '';
      var n = document.createElement('span'); n.className = 'n'; n.textContent = hs[i].na;
      var s = document.createElement('span'); s.className = 's'; s.textContent = !r ? '' : d < .1 ? 'ハナ差' : d < .35 ? 'クビ差' : d < .6 ? '半馬身差' : '3/4馬身差';
      li.append(j, im, n, s); $('oList').appendChild(li);
    });
    $('race').hidden = true; $('out').hidden = false; $('out').scrollTop = 0;
    if (ichi) Sfx.record(); else Sfx.over();
    makeCard(h, ichi, $('oWhat').textContent);
  }

  /* ---------- 送る画像（1080×1350）。題字・決まった人・ゴールの瞬間 ---------- */
  var CARD = null, cardNo = 0, ji = null;
  function kakomi(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function card(h, ichi, what) {
    var W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
    var INK = '#1d1410', F = '"Dela Gothic One", sans-serif';
    function ji1(s, x, y, px, max, fill, line) {
      g.font = '400 ' + px + 'px ' + F; var w = g.measureText(s).width; if (w > max) { px *= max / w; g.font = '400 ' + px + 'px ' + F; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (line) { g.lineWidth = px * line; g.strokeStyle = INK; g.strokeText(s, x, y); }
      g.fillStyle = fill; g.fillText(s, x, y); return Math.min(w, max);
    }
    g.fillStyle = '#FFD21F'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.34)';
    for (var k = 0; k < 20; k++) { g.beginPath(); g.moveTo(300, 480); g.arc(300, 480, 1500, k * Math.PI / 10, k * Math.PI / 10 + Math.PI / 20); g.fill(); }
    if (ji) { var jh = 322, jw = ji.width * jh / ji.height; if (jw > 1000) { jh *= 1000 / jw; jw = 1000; } g.drawImage(ji, (W - jw) / 2, 16, jw, jh); }
    else ji1('アフロ馬で決めよう', W / 2, 130, 96, 980, '#fff', .3);
    /* 決まった人 */
    var f = (pic[h.i] || [])[ichi ? 4 : 3]; if (f) g.drawImage(f, 44, 312, 388, 388);
    ji1(ichi ? '1着は…' : 'ビリは…', 735, 384, 48, 540, INK);
    ji1(h.na, 735, 485, 140, 560, '#fff', .26);
    g.save(); g.translate(735, 627); g.rotate(-.035);
    g.font = '400 74px ' + F; var bw = Math.min(570, g.measureText(what).width + 70);
    kakomi(g, -bw / 2, -58, bw, 116, 22); g.fillStyle = '#E8321E'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    ji1(what, 0, 3, 74, bw - 60, '#fff'); g.restore();
    /* ゴールの瞬間 */
    var px = 40, py = 722, pw = 1000, ph = 530, gy = py + 178;
    g.save(); kakomi(g, px, py, pw, ph, 26); g.clip();
    g.fillStyle = '#63cf27'; g.fillRect(px, gy, pw, ph);
    if (bg) { var bh = 300, sw = pw * bg.height / bh; g.drawImage(bg, 60, 0, sw, bg.height, px, gy - bh, pw, bh); }
    var top = py + 62, bot = py + ph - 12, gr = N < 4 ? .42 : .21, s = Math.min(330, (bot - top) / (N * gr + 1 - gr)), gap = Math.min((bot - top - s) / (N - 1), s * .42);
    /* 決まった馬がかくれないように、いちばん手前に置く。競りあった相手は、いちばん奥 */
    var ai = hs[pair[0]] === h ? hs[pair[1]] : hs[pair[0]], narabi = [ai].concat(hs.filter(function (a) { return a !== h && a !== ai; }), [h]);
    var mb = Math.max.apply(null, hs.map(function (x) { return x.fb; })), ue = Math.min(s * 1.35, (pw - 130 - s) / mb), x0 = px + (pw - 60 - s - mb * ue) / 2 + 60, y0 = bot - gap * (N - 1);
    for (var y = gy, n = 0; y < py + ph; y += 15, n++) { g.fillStyle = n % 2 ? INK : '#fff'; g.fillRect(x0 - 16, y, 9, 15); g.fillStyle = n % 2 ? '#fff' : INK; g.fillRect(x0 - 7, y, 9, 15); }
    narabi.forEach(function (a, i) {
      var x = x0 + a.fb * ue - s * .09, yy = y0 + gap * i, im = (pic[a.i] || [])[i % 2];
      g.fillStyle = 'rgba(10,50,10,.28)'; g.beginPath(); g.ellipse(x + s / 2, yy - s * .02, s * .34, s * .05, 0, 0, 7); g.fill();
      if (im) g.drawImage(im, x, yy - s, s, s);
    });
    narabi.forEach(function (a, i) {
      var x = x0 + a.fb * ue - s * .09 + s * .52, yy = y0 + gap * i - s * .84;
      ji1(a.na, x, yy, Math.max(24, Math.min(s * .2, 44)), s * .8, a === h ? '#FFD21F' : '#fff', .34);
    });
    g.restore(); kakomi(g, px, py, pw, ph, 26); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    ji1('afro-horse.com/kimeru', W / 2, 1302, 38, 900, INK);
    return c;
  }
  function makeCard(h, ichi, what) {
    var no = ++cardNo; CARD = null; $('send').disabled = true; $('sMsg').textContent = '';
    var glyph = document.fonts ? document.fonts.load('400 30px "Dela Gothic One"', h.na + what + 'ビリは…1着afro-horse.com/kimeru').catch(function () {}) : null;
    Promise.all([glyph, ji || load('images/kimeru/ji.webp').then(function (i) { ji = i; })]).then(function () {
      if (no !== cardNo) return;
      card(h, ichi, what).toBlob(function (b) { if (no !== cardNo || !b) return; CARD = new File([b], 'afro-kimeru.png', { type: 'image/png' }); $('send').disabled = false; }, 'image/png');
    });
  }
  function hozon() {
    var u = URL.createObjectURL(CARD), a = document.createElement('a'); a.href = u; a.download = CARD.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 10000); $('sMsg').textContent = '画像を保存しました。';
  }
  $('send').onclick = function () {
    if (!CARD) return;
    if (navigator.canShare && navigator.canShare({ files: [CARD] })) {
      navigator.share({ files: [CARD] }).catch(function (e) { if (e && e.name !== 'AbortError') hozon(); });
    } else hozon();
  };

  function start() {
    Sfx.unlock(); audio(); save();
    var names = set.names.map(function (s, i) { return s.trim() || UMA[i].na; });
    $('go').disabled = $('again').disabled = true;
    var f = document.fonts ? document.fonts.load('400 30px "Dela Gothic One"', names.join('') + UP.join('') + DOWN.join('') + 'ゴール写真判定いっせいにスタート先頭は！いまビリ争いさあ、最後の直線とたたき合いか1着を決めるレース…').catch(function () {}) : null;
    Promise.all([prep(names.length), Promise.race([f, new Promise(function (k) { setTimeout(k, 2500); })])]).then(function () {
      $('go').disabled = $('again').disabled = false;
      $('in').hidden = true; $('out').hidden = true; $('race').hidden = false;
      build(names); t = 0; hold = 0; step = 9; state = 'gate'; zoom = 1; slow = false; dust = []; lastCall = ''; focusX = VW / 2; focusY = VH / 2;
      say(set.w === 'biri' ? 'ビリを決めるレース' : '1着を決めるレース');
      prev = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    });
  }
  function sndLbl() { $('snd').textContent = Sfx.enabled() ? '音 ON' : '音 OFF'; }
  $('snd').onclick = function () { Sfx.toggle(); sndLbl(); if (!Sfx.enabled()) hush(); else if (state === 'run') crowd(); };
  $('go').onclick = start; $('again').onclick = start;
  $('back').onclick = function () { $('out').hidden = true; $('in').hidden = false; window.scrollTo(0, 0); };
  window.addEventListener('resize', function () { if (!$('race').hidden) size(); });

  sndLbl(); drawDai(); drawRows();
}());

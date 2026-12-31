/* ============================================================
   AFRO NIGHT（music.html の再生画面で、曲に合わせて踊る5頭）

   ・拍は js/afro-music.js の曲ごとの bpm と haku（はじめの拍の秒）から
     計算している。音をひろって当てずっぽうに動かすのではなく、
     再生位置だけで決まるので、送りで飛ばしてもずれない。
     数字のはかりかたは _art/night/haku.py
   ・速さがゆれる曲は haku のかわりに hyou（8拍ごとの時刻）が入っている。
     そのあいだを割って、いま何拍目かを出す
   ・bpm の無い曲は 120 で踊る（拍とは合わない）
   ・絵は images/night/〇〇.webp。1頭につき4コマ横ならび
       0=左 1=右 2=ジャンプ 3=指さし
   ・music.js から AFRO_NIGHT.kyoku(曲) と AFRO_NIGHT.nagareru(true/false) で呼ばれる
   ============================================================ */
(function () {
  'use strict';

  var butai = document.getElementById('muNight');
  if (!butai) { return; }
  var audio = document.getElementById('muAudio');
  var ko = [].slice.call(butai.querySelectorAll('.nt-ko'));
  var hikari = butai.querySelector('.nt-hikari');
  var yowai = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 16拍でひとまわりのふりつけ。数字は絵のコマ */
  var FURI = [0, 1, 0, 1,  0, 1, 3, 3,  0, 1, 0, 1,  2, 3, 2, 3];
  var IRO = ['255,90,200', '90,220,255', '255,215,80', '170,110,255'];

  var byou = 0.5, hajime = 0;      /* 1拍の長さ（秒）と、はじめの拍 */
  var hyou = null, bai = 1;        /* 速さがゆれる曲の表と、1歩が何拍か */
  var mawasu = 0, maeHaku = null;

  /* いま何歩目か（小数つき） */
  function nanpo(t) {
    if (!hyou) { return (t - hajime) / byou; }
    var a = 0, b = hyou.length - 1;
    while (b - a > 1) { var c = (a + b) >> 1; if (hyou[c] <= t) { a = c; } else { b = c; } }
    return (a + (t - hyou[a]) / (hyou[a + 1] - hyou[a])) * 8 / bai;
  }

  function koma(i, n) {
    if (ko[i]._n === n) { return; }
    ko[i]._n = n;
    ko[i].style.backgroundPosition = (n * 100 / 3) + '% 0';
  }

  function odoru() {
    mawasu = requestAnimationFrame(odoru);
    var h = nanpo(audio.currentTime);
    var n = Math.floor(h), p = h - n;
    for (var i = 0; i < ko.length; i++) {
      var m = ((n % 16) + 16) % 16, q = p, f;
      if (m >= 8 && m < 12) {
        /* ここだけウェーブ。左から順にとぶ（1頭が半拍と少しずつおくれる） */
        var w = (m - 8 + p) - i * 0.6;
        if (w >= 0 && w < 1) { f = 2; q = w; }
        else { f = FURI[m]; }
      } else {
        f = FURI[m];
      }
      koma(i, f);
      /* 拍の頭でしずんで、まんなかで浮く */
      var uki = Math.sin(Math.PI * q);
      var takasa = (f === 2 ? 20 : 5) * uki;
      var tsubu = 1 - 0.09 * Math.pow(1 - q, 4);
      ko[i].style.transform = 'translate3d(0,' + (-takasa).toFixed(2) + '%,0) scale('
        + (2 - tsubu).toFixed(3) + ',' + tsubu.toFixed(3) + ')';
    }
    /* 照明。拍ごとに色を変えて、ふわっと弱まる。きつく点滅させない */
    if (n !== maeHaku) {
      maeHaku = n;
      hikari.style.setProperty('--iro', IRO[((n >> 1) % 4 + 4) % 4]);
    }
    hikari.style.opacity = (0.35 + 0.35 * Math.pow(1 - p, 2)).toFixed(3);
  }

  function tomaru() {
    if (mawasu) { cancelAnimationFrame(mawasu); mawasu = 0; }
    ko.forEach(function (k, i) { koma(i, i === 2 ? 3 : i % 2); k.style.transform = ''; });
    hikari.style.opacity = '';
  }

  window.AFRO_NIGHT = {
    nanpo: nanpo,                       /* たしかめる用 */
    kyoku: function (t) {
      var bpm = t.bpm || 120;
      byou = 60 / bpm;
      bai = bpm > 160 ? 2 : 1;          /* 速い曲は2拍で1歩。でないと、せわしない */
      byou *= bai;
      hajime = t.haku || 0;
      hyou = t.hyou && t.hyou.length > 1 ? t.hyou : null;
    },
    nagareru: function (iru) {
      butai.classList.toggle('is-on', iru);
      if (mawasu) { cancelAnimationFrame(mawasu); mawasu = 0; }
      if (iru && !yowai) { odoru(); } else { tomaru(); }
    }
  };
  tomaru();
})();

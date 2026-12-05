/* ============================================================
   タイトル画面の「説明」ポップアップ
   #howBtn を押すと #howPop が開く。中の「とじる」か、外側を押すと閉じる。
   ページに要素が無ければ何もしない。
   ============================================================ */
(function () {
  var btn = document.getElementById('howBtn');
  var pop = document.getElementById('howPop');
  if (!btn || !pop) return;

  var close = document.getElementById('howClose');

  function open() {
    pop.hidden = false;
    pop.classList.add('on');
    if (window.Sfx) Sfx.tap();
  }

  function shut() {
    pop.classList.remove('on');
    pop.hidden = true;
    if (window.Sfx) Sfx.tap();
  }

  btn.addEventListener('click', open);
  if (close) close.addEventListener('click', shut);

  /* カードの外側を押したら閉じる */
  pop.addEventListener('click', function (e) {
    if (e.target === pop) shut();
  });

  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pop.hidden) shut();
  });
})();

/* ============================================================
   タイトルのアイコン画像がまだ無いページは、文字の見出しに切り替える
   <h1 class="at-logo" data-name="アフロペア"><img ...></h1>
   ============================================================ */
(function () {
  var h = document.querySelector('.at-logo[data-name]');
  if (!h) return;
  var img = h.querySelector('img');
  if (!img) return;
  function swap() {
    var t = document.createElement('h1');
    t.className = 'at-ttl';
    t.textContent = h.getAttribute('data-name');
    if (h.parentNode) h.parentNode.replaceChild(t, h);
  }
  /* 読み込みに失敗したあとで登録される場合があるので、今の状態も見る */
  if (img.complete && !img.naturalWidth) swap();
  else img.addEventListener('error', swap);
})();

/* ============================================================
   はじく（スワイプ）で上下左右を決める

     AfroSwipe.on(function (d) { ... }, { repeat: true });

   d は 0=右 1=下 2=左 3=上。

   **画面ぜんぶで受ける。** 盤の上だけで受けていたころは、
   指をどこに置いたかで効いたり効かなかったりして、
   「操作性がびみょう」の正体になっていた（2026-12-05）。
   マス目のゲーム（めいろ・行列・あわせ・2048）はスワイプが定番で、
   スティックや十字ボタンはいらない。

   repeat:
     true  … 指を置いたまま、はじくたびに何度でも向きが変わる
             （めいろ・行列。曲がりつづけるゲーム）
     false … ひと触りにつき1回だけ（あわせ。1回の入力で盤が1回動く）

   ボタンやリンクの上から始めた指は無視する（SOUND・EXIT・結果画面）。
   ============================================================ */
window.AfroSwipe = (function () {
  var MIN = 18;        /* これだけ動いたら、はじいたとみなす（px） */

  function on(cb, opt) {
    opt = opt || {};
    var repeat = !!opt.repeat;
    var live = opt.when || function () { return true; };
    var sx = 0, sy = 0, down = false;

    addEventListener('pointerdown', function (e) {
      if (!live()) return;
      /* 押せるものの上から始めたら、そっちの用事 */
      if (e.target.closest && e.target.closest('button,a,input,select,textarea')) return;
      down = true; sx = e.clientX; sy = e.clientY;
    }, { passive: true });

    addEventListener('pointermove', function (e) {
      if (!down || !live()) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < MIN && Math.abs(dy) < MIN) return;
      cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3));
      if (repeat) { sx = e.clientX; sy = e.clientY; }
      else down = false;
    }, { passive: true });

    function up() { down = false; }
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }

  return { on: on };
})();

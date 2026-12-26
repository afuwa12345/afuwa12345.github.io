/* ============================================================
   見えたら浮き上がってくる動き（css/afro2.css と対）

   <head> で html に js-rise を付けておき、このファイルを
   </body> の手前で読むだけ。対象は .rise と .rise-kids > *。

   IntersectionObserver は、タブが裏にいるときなどに呼ばれない
   ことがあり、出てこないまま残る事故があった（トップで起きた）。
   なので位置を自分でくらべる。
   ============================================================ */
(function () {
  var yowai = window.matchMedia &&
              window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var mato = [].slice.call(document.querySelectorAll('.rise, .rise-kids > *'));
  function dasu(el) { el.classList.add('is-in'); }

  if (yowai) {
    mato.forEach(dasu);
    mato = [];
  }

  function miru() {
    var takasa = window.innerHeight || document.documentElement.clientHeight;
    for (var i = mato.length - 1; i >= 0; i--) {
      var w = mato[i].getBoundingClientRect();
      if (w.bottom > 0 && w.top < takasa - 40) { dasu(mato[i]); mato.splice(i, 1); }
    }
  }

  var machi = false;
  function yobu() {
    if (machi) { return; }
    machi = true;
    requestAnimationFrame(function () { machi = false; miru(); });
  }

  window.addEventListener('scroll', yobu, { passive: true });
  window.addEventListener('resize', yobu);
  window.addEventListener('load', function () { miru(); setTimeout(miru, 400); });
  miru();

  /* 上の帯のぶんを変数にしておく（貼りつく要素があるページ用） */
  var obi = document.querySelector('.nav');
  function obiTakasa() {
    if (obi) {
      document.documentElement.style.setProperty('--navh', obi.offsetHeight + 'px');
    }
  }
  obiTakasa();
  window.addEventListener('resize', obiTakasa);
})();

/* XIS ティザーLP2
   1) 各セクションを「スマホ1画面にぴったり収まる最大サイズ」に自動調整
   2) 追従LINEボタン */
(function fitSlides() {
  var slides = Array.prototype.slice.call(document.querySelectorAll(".sl"));
  var MAX_W = 480;
  function vh() { return window.innerHeight; }
  function fit() {
    var uw = Math.min(window.innerWidth, MAX_W) / 100;
    var H = vh();
    slides.forEach(function (s) {
      var pb = parseFloat(getComputedStyle(s).getPropertyValue("--pb")) || 0;
      if (s.classList.contains("with-bar")) pb = 84;
      s.classList.add("measuring");
      var u = uw;
      var fixedPx = s.classList.contains("fv") ? Math.min(window.innerWidth, MAX_W) * 0.42 : 0;
      for (var i = 0; i < 10; i++) {
        s.style.setProperty("--u", u + "px");
        var h = s.offsetHeight;
        if (h <= H + 0.5) break;
        // 高さは --u にほぼ比例（追従ボタン分の余白だけ固定）
        u = u * (H - pb - fixedPx) / (h - pb - fixedPx) * 0.995;
      }
      s.classList.remove("measuring");
    });
  }
  var t;
  function onResize() { clearTimeout(t); t = setTimeout(fit, 80); }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("load", fit);
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
})();

(function fixedCta() {
  var bar = document.getElementById("fixedCta");
  var fvBtn = document.querySelector('[data-cta="fv"]');
  var inline = Array.prototype.slice.call(document.querySelectorAll('.js-line:not([data-cta="fixed"])'));
  if (!bar || !fvBtn) return;
  function onScroll() {
    var past = fvBtn.getBoundingClientRect().bottom < 0;
    var h = window.innerHeight;
    var overlap = inline.some(function (b) { var r = b.getBoundingClientRect(); return r.top < h && r.bottom > 0; });
    bar.classList.toggle("show", past && !overlap);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();

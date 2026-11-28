/* PRIVATE GYM XIS ｜ セミパーソナルLP v3 */

function applyState(s) {
  var b = document.body;
  if (s.accent) b.setAttribute("data-accent", s.accent);
  
  if (typeof s.showTbd === "boolean") b.classList.toggle("show-tbd", s.showTbd);
}

(function init() {
  var s = Object.assign({}, window.XIS_DEFAULTS || {});
  var q = new URLSearchParams(location.search);
  ["accent"].forEach(function (k) { if (q.get(k)) s[k] = q.get(k); });
  if (q.get("tbd")) s.showTbd = q.get("tbd") !== "0";
  applyState(s);
  window.__xisState = s;
})();

(function reveal() {
  var els = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (e) { io.observe(e); });
})();

/* 固定ボタン：FVのボタンを過ぎたら表示、最終CTA付近で隠す */
(function fixedCta() {
  var bar = document.getElementById("fixedCta");
  var fvBtn = document.querySelector(".fv-hit");
  var final = document.querySelector(".final");
  function onScroll() {
    var past = fvBtn.getBoundingClientRect().bottom < 0;
    var nearFinal = final.getBoundingClientRect().top < window.innerHeight * 0.8;
    bar.classList.toggle("show", past && !nearFinal);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();

/* Tweaks（編集時のみ表示） */
(function tweaks() {
  var panel = document.createElement("div");
  panel.id = "xisTweaks";
  panel.innerHTML =
    '<style>' +
    '#xisTweaks{position:fixed;right:16px;bottom:16px;z-index:9999;width:270px;background:#fff;color:#222;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.25);font:13px/1.5 "Noto Sans JP",sans-serif;display:none;overflow:hidden}' +
    '#xisTweaks.on{display:block}' +
    '#xisTweaks header{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #eee;font-weight:700}' +
    '#xisTweaks header button{border:0;background:none;font-size:18px;cursor:pointer;color:#888}' +
    '#xisTweaks .tw{padding:10px 14px 14px;display:grid;gap:12px}' +
    '#xisTweaks label{font-size:11px;color:#888;display:block;margin-bottom:4px}' +
    '#xisTweaks .seg{display:flex;background:#f2f2f2;border-radius:8px;padding:2px}' +
    '#xisTweaks .seg button{flex:1;border:0;background:none;padding:6px 2px;border-radius:6px;cursor:pointer;font:inherit;font-size:11.5px;color:#555}' +
    '#xisTweaks .seg button.act{background:#fff;color:#111;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.15)}' +
    '#xisTweaks .sw{display:flex;gap:8px}' +
    '#xisTweaks .sw button{flex:1;height:34px;border-radius:8px;border:2px solid transparent;cursor:pointer;color:#fff;font-size:10.5px;font-weight:700}' +
    '#xisTweaks .sw button.act{border-color:#111;box-shadow:0 0 0 2px #fff inset}' +
    '</style>' +
    '<header>Tweaks<button type="button" data-close>×</button></header>' +
    '<div class="tw">' +
    '<div><label>アクセントカラー</label><div class="sw" data-key="accent">' +
      '<button data-v="green" style="background:oklch(0.55 0.13 155)">グリーン</button>' +
      '<button data-v="teal" style="background:oklch(0.58 0.10 195)">ティール</button>' +
      '<button data-v="navy" style="background:oklch(0.48 0.11 255)">ネイビー</button>' +
      '<button data-v="rose" style="background:oklch(0.62 0.13 5)">ローズ</button>' +
    '</div></div>' +
    seg("showTbd", "【要確認】表示", [["true", "表示"], ["false", "非表示"]]) +
    '</div>';
  function seg(key, title, opts) {
    return '<div><label>' + title + '</label><div class="seg" data-key="' + key + '">' +
      opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join("") +
      '</div></div>';
  }
  document.body.appendChild(panel);
  function sync() {
    var s = window.__xisState;
    panel.querySelectorAll("[data-key]").forEach(function (g) {
      var k = g.getAttribute("data-key");
      g.querySelectorAll("button").forEach(function (bt) { bt.classList.toggle("act", String(s[k]) === bt.getAttribute("data-v")); });
    });
  }
  panel.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) { panel.classList.remove("on"); window.parent.postMessage({ type: "__edit_mode_dismissed" }, "*"); return; }
    var bt = e.target.closest("[data-key] button"); if (!bt) return;
    var k = bt.parentNode.getAttribute("data-key"), v = bt.getAttribute("data-v");
    if (k === "showTbd") v = v === "true";
    window.__xisState[k] = v;
    var edit = {}; edit[k] = v;
    applyState(edit); sync();
    window.parent.postMessage({ type: "__edit_mode_set_keys", edits: edit }, "*");
  });
  window.addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.type === "__activate_edit_mode") { sync(); panel.classList.add("on"); }
    if (d.type === "__deactivate_edit_mode") panel.classList.remove("on");
  });
  window.parent.postMessage({ type: "__edit_mode_available" }, "*");
})();

/* Google口コミ スライダー */
(function reviews(){
  var tr = document.getElementById("revTrack"); if (!tr) return;
  var cards = tr.querySelectorAll(".rv-card"), dots = document.getElementById("revDots");
  cards.forEach(function(){ dots.appendChild(document.createElement("i")); });
  function idx(){ var w = cards[0].offsetWidth + 12; return Math.round(tr.scrollLeft / w); }
  function paint(){ var k = idx(); dots.querySelectorAll("i").forEach(function(d,n){ d.classList.toggle("on", n===k); }); }
  tr.addEventListener("scroll", paint, {passive:true}); paint();
  document.querySelectorAll(".rev-btn").forEach(function(b){
    b.addEventListener("click", function(){
      var k = Math.max(0, Math.min(cards.length-1, idx() + Number(b.dataset.dir)));
      tr.scrollTo({ left: cards[k].offsetLeft - tr.offsetLeft - 22 + 0, behavior: "smooth" });
    });
  });
})();

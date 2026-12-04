/* =========================================================
   計測設定（ティザーLP専用）
   ---------------------------------------------------------
   本番LP（js/tracking.js → Lead）とはイベントを分けています。
   ・LINEボタンクリック → CompleteRegistration（LINE先行登録）
   ・広告の最適化目標は「登録完了（CompleteRegistration）」に設定
   ※ IDが空のままなら何も送信しません（試作中は空でOK）
   ========================================================= */
var META_PIXEL_ID = "957511273963780";      // 例: "123456789012345"（本番LPと同じピクセルでOK）
var GA4_ID        = "";      // 例: "G-XXXXXXXXXX"
var CAPI_ENDPOINT = "";      // コンバージョンAPI中継先（サーバー側を用意した場合のみ）

var LINE_EVENT = "CompleteRegistration";

/* ---------- Meta Pixel 基本コード ---------- */
if (META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID);
  fbq('track', 'PageView', { page_type: "teaser" });
}

/* ---------- GA4 ---------- */
if (GA4_ID) {
  var g = document.createElement("script");
  g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", GA4_ID);
}

/* ---------- LINEボタンのクリック計測 ---------- */
function xisTrackLine(position) {
  var eventId = "teaser_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  var params = { content_name: "LINE先行登録（ティザー）", button_position: position };

  if (window.fbq) fbq("track", LINE_EVENT, params, { eventID: eventId });
  if (window.gtag) gtag("event", "teaser_line_click", { button_position: position });

  if (CAPI_ENDPOINT) {
    var body = JSON.stringify({
      event_name: LINE_EVENT, event_id: eventId,
      event_source_url: location.href, button_position: position,
      fbp: (document.cookie.match(/_fbp=([^;]+)/) || [])[1] || null,
      fbc: (document.cookie.match(/_fbc=([^;]+)/) || [])[1] || null
    });
    if (navigator.sendBeacon) navigator.sendBeacon(CAPI_ENDPOINT, body);
    else fetch(CAPI_ENDPOINT, { method: "POST", body: body, keepalive: true });
  }
}

document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest(".js-line");
  if (a) xisTrackLine(a.getAttribute("data-cta") || "unknown");
}, true);

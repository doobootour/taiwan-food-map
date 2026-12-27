// 모든 Leaflet 지도에 js/attractions.js의 관광지를 별 마커로 얹는다.
// worker.js가 leaflet.js 바로 뒤에 이 파일과 attractions.js를 끼워 넣으므로
// 지도 스크립트가 L.map()을 부르기 전에 훅이 등록된다. 지역을 추가하면 자동으로 별이 생긴다.
(function () {

// 마우스가 있는 기기에서는 마커에 커서를 올리면 팝업이 뜨고, 팝업 안으로 옮겨도 잠시 유지된다(링크 클릭 가능).
// 터치 기기는 기존처럼 탭으로 연다. 호버로 열린 뒤 클릭해도 닫히지 않게 한다.
function tfmHoverPopup(marker) {
  // 미디어쿼리 대신 실제 입력으로 판단: 터치 직후 따라오는 가짜 mouseover는 무시한다(터치 노트북 PC 대응).
  if (!window._tfmTouchHook) { window._tfmTouchHook = 1; window._tfmLastTouch = 0; document.addEventListener("touchstart", function () { window._tfmLastTouch = Date.now(); }, { capture: true, passive: true }); }
  var touchy = function () { return Date.now() - window._tfmLastTouch < 1000; };
  var t = null;
  var clear = function () { if (t) { clearTimeout(t); t = null; } };
  var later = function () { clear(); t = setTimeout(function () { marker.closePopup(); }, 250); };
  marker.off("click", marker._openPopup, marker);
  marker.on("click", function () { clear(); marker.openPopup(); });
  marker.on("mouseover", function () { if (touchy()) return; clear(); if (!marker.isPopupOpen()) marker.openPopup(); });
  marker.on("mouseout", function () { if (!touchy()) later(); });
  marker.on("popupopen", function (e) {
    var el = e.popup.getElement();
    if (el && !el._tfmHover) { el._tfmHover = 1; el.addEventListener("mouseenter", clear); el.addEventListener("mouseleave", function () { if (!touchy()) later(); }); }
  });
}
  window.tfmHoverPopup = tfmHoverPopup;
  // 관광지 안내 페이지(<region>-attractions)의 카드마다 가봤어요/가고싶어요/강추 버튼을 붙인다.
  // 정적 HTML은 생성 스크립트가 다시 굽기 때문에 HTML을 고치지 않고 여기서 넣는다.
  (function addCardReactions() {
    if (!window.TBReactions) return;
    var cards = document.querySelectorAll("article.att-card[id]");
    Array.prototype.forEach.call(cards, function (card) {
      if (card.querySelector(".tb-reactions-attraction")) return;
      var html = window.TBReactions.barHtml("attraction", card.id);
      if (!html) return;
      var h2 = card.querySelector("h2");
      if (h2) h2.insertAdjacentHTML("afterend", html); else card.insertAdjacentHTML("beforeend", html);
    });
  })();
  if (!window.L || !L.Map || typeof ATTRACTIONS === "undefined") return;
  var css = document.createElement("style");
  css.textContent =
    ".attr-star{font-size:18px;line-height:20px;text-align:center;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55));cursor:pointer}" +
    ".attr-popup .leaflet-popup-content-wrapper{border-radius:18px;padding:0;box-shadow:var(--shadow-lg,0 10px 30px rgba(0,0,0,.18))}" +
    ".attr-popup .leaflet-popup-content{margin:0;width:auto!important}" +
    ".attr-pop{box-sizing:border-box;width:min(240px,72vw);padding:14px 16px;font-family:var(--font-body,Pretendard,sans-serif)}" +
    ".attr-pop-badge{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;color:var(--terracotta-dark,#a8562c);background:var(--terracotta-tint,#f6e6da);padding:3px 9px;border-radius:999px;line-height:1.3}" +
    ".attr-pop-name{display:block;margin:10px 0 0;font-family:var(--font-display,inherit);font-weight:700;font-size:15px;line-height:1.35;color:var(--ink,#2b2420);word-break:keep-all;overflow-wrap:anywhere}" +
    ".attr-pop-zh{display:block;margin:2px 0 0;font-size:12px;line-height:1.4;color:var(--ink-faint,#9a8f86)}" +
    ".attr-pop-btn{display:block;margin:12px 0 0;padding:9px 12px;border-radius:12px;background:var(--terracotta,#c2703f);color:#fff!important;box-shadow:0 2px 6px rgba(156,82,40,.28);font-size:12.5px;font-weight:700;text-align:center;text-decoration:none}" +
    "@media (max-width:767px){body.attr-pop-open .map-fab-col{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .15s}}" +
    ".attr-pop-btn:hover,.attr-pop-btn:active{background:var(--terracotta-dark,#9c5228)}" +
    ".attr-pop-btn2{margin-top:6px;background:#fff;color:var(--terracotta-dark,#a8562c)!important;border:1px solid var(--terracotta,#c2703f);box-shadow:none}" +
    ".attr-popup a.leaflet-popup-close-button{top:8px;right:8px}" +
    ".attr-pop .tb-reactions{margin-top:10px;gap:4px}.attr-pop .tb-react-ico{display:none}" +
    ".attr-pop .tb-react-btn{font-size:11px;min-height:32px;padding:5px 2px;gap:3px;letter-spacing:-.02em}" +
    ".attr-pop .tb-react-count{padding:0 4px;font-size:10px}.attr-pop .tb-react-label{overflow:visible}" +
    ".att-card .tb-reactions-attraction{margin:12px 0 4px;max-width:420px}";
  document.head.appendChild(css);
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var MIN_ZOOM = 11;
  L.Map.addInitHook(function () {
    var _m = this; _m.on("popupopen", function (e) { if (e.popup.options.className === "attr-popup") document.body.classList.add("attr-pop-open"); }); _m.on("popupclose", function (e) { if (e.popup.options.className === "attr-popup") document.body.classList.remove("attr-pop-open"); });
    var map = this;
    // 관광지 전용 지도(#attractionsMap)는 항상 보이고, 다른 지도는 확대했을 때만 보인다
    var alwaysOn = map.getContainer && map.getContainer().id === "attractionsMap";
    var group = L.layerGroup();
    var icon = L.divIcon({ html: '<div class="attr-star">⭐</div>', className: "", iconSize: [20, 20], iconAnchor: [10, 10], popupAnchor: [0, -10] });
    Object.keys(ATTRACTIONS).forEach(function (regionId) {
      (ATTRACTIONS[regionId].items || []).forEach(function (it) {
        var href = "/" + regionId + "-attractions#" + it.id;
        var mk = L.marker([it.lat, it.lng], { icon: icon, zIndexOffset: 2000, title: it.ko + " " + it.zh, keyboard: true })
          .bindPopup(
            '<div class="attr-pop"><span class="attr-pop-badge">★ 관광지</span>' +
            '<span class="attr-pop-name">' + esc(it.ko) + '</span>' +
            '<span class="attr-pop-zh">' + esc(it.zh) + '</span>' +
            '<a class="attr-pop-btn" href="' + href + '">관광지 안내 보기 →</a>' +
            (window.TBReactions ? window.TBReactions.barHtml("attraction", it.id) : '') + '</div>',
            { className: "attr-popup", maxWidth: 280, minWidth: 0, offset: [0, -4], autoPan: true, autoPanPaddingTopLeft: L.point(8, 70), autoPanPaddingBottomRight: L.point(window.innerWidth < 768 ? 16 : 24, window.innerWidth < 768 ? 60 : 24) })
          .addTo(group);
        tfmHoverPopup(mk);
      });
    });
    if (typeof ACTIVITIES !== "undefined") {
      ACTIVITIES.forEach(function (it) {
        var mk = L.marker([it.lat, it.lng], { icon: icon, zIndexOffset: 2000, title: it.ko, keyboard: true })
          .bindPopup(
            '<div class="attr-pop"><span class="attr-pop-badge">★ 액티비티</span>' +
            '<span class="attr-pop-name">' + esc(it.ko) + '</span>' +
            '<span class="attr-pop-zh">' + esc(it.line) + '</span>' +
            '<a class="attr-pop-btn" href="' + esc(it.url) + '" target="_blank" rel="sponsored noopener">클룩에서 보기</a>' +
            (it.blog ? '<a class="attr-pop-btn attr-pop-btn2" href="' + esc(it.blog) + '">블로그 글 보기 →</a>' : '') + '</div>',
            { className: "attr-popup", maxWidth: 280, minWidth: 0, offset: [0, -4], autoPan: true, autoPanPaddingTopLeft: L.point(8, 70), autoPanPaddingBottomRight: L.point(window.innerWidth < 768 ? 16 : 24, window.innerWidth < 768 ? 60 : 24) })
          .addTo(group);
        tfmHoverPopup(mk);
      });
    }
    function sync() {
      var show = alwaysOn || map.getZoom() >= MIN_ZOOM;
      if (show && !map.hasLayer(group)) group.addTo(map);
      if (!show && map.hasLayer(group)) map.removeLayer(group);
    }
    map.on("zoomend", sync);
    map.whenReady(sync);
  });
})();

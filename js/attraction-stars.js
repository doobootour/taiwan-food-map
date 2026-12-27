// 모든 Leaflet 지도에 js/attractions.js의 관광지를 갈색 카메라 핀(맛집 지도의 관광지 카테고리 핀과 같은 모양)으로 얹는다.
// worker.js가 leaflet.js 바로 뒤에 이 파일과 attractions.js를 끼워 넣으므로
// 지도 스크립트가 L.map()을 부르기 전에 훅이 등록된다. 지역을 추가하면 자동으로 핀이 생긴다.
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
    ".attr-pin{cursor:pointer}.attr-pin .pin-ico .cat-ico{width:16px;height:16px}" +
    ".attr-pop.attr-pop-merged{box-sizing:border-box;width:100%;max-width:100%;margin:10px 0 0;padding:10px 0 0;border-top:1px solid rgba(0,0,0,.08);overflow-wrap:anywhere}" +
    ".attr-pop-merged .attr-pop-desc{box-sizing:border-box;max-width:100%}" +
    ".attr-pop-merged .attr-pop-btn{box-sizing:border-box;width:100%;max-width:100%;margin-top:8px;white-space:normal}" +
    ".attr-popup .leaflet-popup-content-wrapper{border-radius:18px;padding:0;box-shadow:var(--shadow-lg,0 10px 30px rgba(0,0,0,.18))}" +
    ".attr-popup .leaflet-popup-content{margin:0;width:auto!important}" +
    ".attr-pop{box-sizing:border-box;width:min(240px,72vw);padding:14px 16px;font-family:var(--font-body,Pretendard,sans-serif)}" +
    ".attr-pop-badge{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;color:var(--terracotta-dark,#a8562c);background:var(--terracotta-tint,#f6e6da);padding:3px 9px;border-radius:999px;line-height:1.3}" +
    ".attr-pop-name{display:block;margin:10px 0 0;font-family:var(--font-display,inherit);font-weight:700;font-size:15px;line-height:1.35;color:var(--ink,#2b2420);word-break:keep-all;overflow-wrap:anywhere}" +
    ".attr-pop-zh{display:block;margin:2px 0 0;font-size:12px;line-height:1.4;color:var(--ink-faint,#9a8f86)}" +
    ".attr-pop{width:min(264px,76vw)}" +
    ".attr-pop-desc{margin:8px 0 0;font-size:12.5px;line-height:1.55;color:var(--ink-soft,#5c534c);word-break:keep-all;overflow-wrap:anywhere}" +
    ".popup-card .attr-pop-desc-spot{margin:8px 0 2px;font-size:12.5px;line-height:1.55;color:var(--ink-soft,#5c534c);word-break:keep-all}" +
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
    var pinHtml = '<div class="spot-pin attr-pin"><span class="pin-ico"><span class="cat-ico" style="--cat-ico:url(/assets/icons/categories/attraction.svg)" aria-hidden="true"></span></span></div>';
    var icon = L.divIcon({ html: pinHtml, className: "", iconSize: [36, 36], iconAnchor: [18, 34], popupAnchor: [0, -30] });
    var popupOpts = { className: "attr-popup", maxWidth: 280, minWidth: 0, offset: [0, -4], autoPan: true, autoPanPaddingTopLeft: L.point(8, window.innerWidth < 768 ? 150 : 140), autoPanPaddingBottomRight: L.point(window.innerWidth < 768 ? 16 : 24, window.innerWidth < 768 ? 60 : 24) };
    function distM(aLat, aLng, bLat, bLng) {
      var R = 6371000, t = Math.PI / 180;
      var dLat = (bLat - aLat) * t, dLng = (bLng - aLng) * t;
      var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(aLat * t) * Math.cos(bLat * t) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
      return 2 * R * Math.asin(Math.sqrt(h));
    }
    // 같은 장소로 볼 거리. 맛집 지도 관광지 핀과 관광지 목록은 최대 75m, 클룩 액티비티와 관광지 목록은 최대 158m 떨어져 겹친다.
    // 서로 다른 장소인 타이페이 어린이공원과 국립대만과학교육관은 180m라서 그 사이 값으로 둔다.
    var DUP_SPOT_M = 120;
    var DUP_ACT_M = 170;
    var attractionEntries = [];
    function activityLinks(acts) {
      return acts.map(function (it) {
        return '<a class="attr-pop-btn" href="' + esc(it.url) + '" target="_blank" rel="sponsored noopener">클룩에서 보기</a>' +
          (it.blog ? '<a class="attr-pop-btn attr-pop-btn2" href="' + esc(it.blog) + '">블로그 글 보기 →</a>' : '');
      }).join('');
    }
    function attractionBody(entry, merged) {
      var it = entry.item;
      // 기존 DB 관광지 스팟 팝업에 병합할 때는 제목·반응 버튼이 이미 위에 있으므로
      // 관광지 배지 + 짧은 소개 + 안내 버튼만 넣는다(중복·가로 넘침 방지).
      if (merged) {
        return '<div class="attr-pop attr-pop-merged"><span class="attr-pop-badge">관광지</span>' +
          (it.summary ? '<p class="attr-pop-desc">' + esc(it.summary) + '</p>' : '') +
          '<a class="attr-pop-btn" href="' + entry.href + '">관광지 안내 보기 →</a>' + '</div>';
      }
      return '<div class="attr-pop"><span class="attr-pop-badge">관광지</span>' +
        '<span class="attr-pop-name">' + esc(it.ko) + '</span><span class="attr-pop-zh">' + esc(it.zh) + '</span>' +
        (it.summary ? '<p class="attr-pop-desc">' + esc(it.summary) + '</p>' : '') +
        '<a class="attr-pop-btn" href="' + entry.href + '">관광지 안내 보기 →</a>' +
        activityLinks(entry.activities) +
        (window.TBReactions ? window.TBReactions.barHtml("attraction", it.id) : '') + '</div>';
    }
    Object.keys(ATTRACTIONS).forEach(function (regionId) {
      (ATTRACTIONS[regionId].items || []).forEach(function (it) {
        var entry = { item: it, regionId: regionId, href: "/" + regionId + "-attractions#" + it.id, activities: [], marker: null };
        attractionEntries.push(entry);
      });
    });
    var standaloneActivities = [];
    var standaloneMarkers = [];
    if (typeof ACTIVITIES !== "undefined") {
      ACTIVITIES.forEach(function (act) {
        var best = null, bestM = DUP_ACT_M;
        attractionEntries.forEach(function (entry) {
          var m = distM(act.lat, act.lng, entry.item.lat, entry.item.lng);
          if (m < bestM) { bestM = m; best = entry; }
        });
        if (best) best.activities.push(act);
        else standaloneActivities.push(act);
      });
    }
    attractionEntries.forEach(function (entry) {
      var it = entry.item;
      var mk = L.marker([it.lat, it.lng], { icon: icon, zIndexOffset: 2000, title: it.ko + " " + it.zh, keyboard: true })
        .bindPopup(attractionBody(entry, false), popupOpts)
        .addTo(group);
      entry.marker = mk;
      tfmHoverPopup(mk);
    });
    standaloneActivities.forEach(function (it) {
      var mk = L.marker([it.lat, it.lng], { icon: icon, zIndexOffset: 2000, title: it.ko, keyboard: true })
        .bindPopup(
          '<div class="attr-pop"><span class="attr-pop-badge">액티비티</span>' +
          '<span class="attr-pop-name">' + esc(it.ko) + '</span>' +
          '<span class="attr-pop-zh">' + esc(it.line) + '</span>' +
          '<a class="attr-pop-btn" href="' + esc(it.url) + '" target="_blank" rel="sponsored noopener">클룩에서 보기</a>' +
          (it.blog ? '<a class="attr-pop-btn attr-pop-btn2" href="' + esc(it.blog) + '">블로그 글 보기 →</a>' : '') + '</div>',
          popupOpts)
        .addTo(group);
      standaloneMarkers.push(mk);
      tfmHoverPopup(mk);
    });
    function clustered() {
      return !!map._tbMarkerCluster;
    }
    function overlayShown() {
      // 클러스터가 있는 맛집 지도는 축소해도 관광지 핀을 클러스터 숫자에 포함한다.
      if (clustered()) return true;
      return alwaysOn || map.getZoom() >= MIN_ZOOM;
    }
    function host() {
      return map._tbMarkerCluster || group;
    }
    function detach(marker) {
      if (group.hasLayer(marker)) group.removeLayer(marker);
      if (map._tbMarkerCluster && map._tbMarkerCluster.hasLayer(marker)) map._tbMarkerCluster.removeLayer(marker);
    }
    function attach(marker) {
      var h = host();
      if (h !== group && group.hasLayer(marker)) group.removeLayer(marker);
      if (h === group && map._tbMarkerCluster && map._tbMarkerCluster.hasLayer(marker)) map._tbMarkerCluster.removeLayer(marker);
      if (!h.hasLayer(marker)) h.addLayer(marker);
    }
    function spotCovers(entry) {
      var list = map._tbVisibleAttractionSpots || [];
      for (var i = 0; i < list.length; i++) {
        var spt = list[i];
        if (spt && spt.category === "attraction" && distM(spt.lat, spt.lng, entry.item.lat, entry.item.lng) < DUP_SPOT_M) return true;
      }
      return false;
    }
    function syncDupes() {
      var cluster = map._tbMarkerCluster;
      if (cluster && map.hasLayer(group)) map.removeLayer(group);
      var shown = overlayShown();
      if (!cluster) {
        if (shown && !map.hasLayer(group)) group.addTo(map);
        if (!shown && map.hasLayer(group)) map.removeLayer(group);
      }
      attractionEntries.forEach(function (entry) {
        var hide = !shown || spotCovers(entry);
        if (hide) detach(entry.marker);
        else attach(entry.marker);
      });
      standaloneMarkers.forEach(function (mk) {
        if (!shown) detach(mk);
        else attach(mk);
      });
    }
    map._tbSyncAttractionDupes = syncDupes;
    map.on("popupopen", function (e) {
      var src = e.popup && e.popup._source;
      var spot = src && src.spotData;
      if (!spot || spot.category !== "attraction" || !overlayShown()) return;
      var best = null, bestM = DUP_SPOT_M;
      attractionEntries.forEach(function (entry) {
        var m = distM(spot.lat, spot.lng, entry.item.lat, entry.item.lng);
        if (m < bestM) { bestM = m; best = entry; }
      });
      if (!best) return;
      var el = e.popup.getElement();
      if (!el || el.querySelector(".attr-pop-merged")) return;
      var card = el.querySelector(".popup-card") || el.querySelector(".leaflet-popup-content");
      if (card) card.insertAdjacentHTML("beforeend", attractionBody(best, true));
      // 병합으로 팝업이 길어진 뒤에 다시 위치를 맞춰, 모바일에서 팝업 윗부분이
      // 검색창·필터 칩 뒤로 숨지 않게 한다(관광지 핀 팝업과 같은 상단 여백).
      var mp = e.popup;
      if (card && mp && typeof mp._adjustPan === "function") {
        var prevTL = mp.options.autoPanPaddingTopLeft;
        mp.options.autoPanPaddingTopLeft = L.point(8, window.innerWidth < 768 ? 150 : 140);
        try { mp._adjustPan(); } catch (err) {}
        mp.options.autoPanPaddingTopLeft = prevTL;
        if (mp._updatePosition) { try { mp._updatePosition(); } catch (err2) {} }
      }
    });
    // 맛집 지도에 관광지 카테고리로 등록된 곳(Supabase eats) 가운데 관광지 목록과 겹치지 않는 핀은
    // 맛집 팝업 모양 그대로라 설명이 없다. 이름 아래에 짧은 소개를 넣는다.
    var SPOT_ATTRACTION_DESC = {
      93: "송산 츠유궁(慈祐宮) 앞에서 시작하는 타이베이 대표 야시장이에요. 후추빵과 약초 돼지갈비탕 같은 먹거리로 유명해요.",
      101: "이란 다퉁(大同) 산골짜기의 지열 온천 지대예요. 온천 족욕과 온천수로 익힌 달걀·옥수수로 유명해요.",
      104: "스린 과학문화지구에 있는 어린이 놀이공원이에요. 여러 테마의 놀이시설이 있어 아이와 함께 가기 좋아요.",
      294: "가오슝 구산(鼓山) 네이웨이 지역의 야시장이에요. 저녁이면 다양한 대만 길거리 음식을 맛볼 수 있어요.",
      295: "네이웨이피 문화공원 안에 있는 가오슝의 시립 미술관이에요. 넓은 공원과 호수를 함께 산책하기 좋아요.",
      296: "옛 건물을 고쳐 만든 가오슝 네이웨이의 예술 공간이에요. 전시와 공연이 열리고 주변 공원과 이어져 있어요."
    };
    map.on("popupopen", function (e) {
      var src = e.popup && e.popup._source;
      var spot = src && src.spotData;
      if (!spot || spot.category !== "attraction") return;
      var desc = SPOT_ATTRACTION_DESC[spot.id];
      if (!desc) return;
      var el = e.popup.getElement();
      if (!el || el.querySelector(".attr-pop-desc-spot") || el.querySelector(".attr-pop-merged")) return;
      var card = el.querySelector(".popup-card");
      if (!card) return;
      var p = document.createElement("p");
      p.className = "attr-pop-desc-spot";
      p.textContent = desc;
      var head = card.querySelector(".popup-head");
      if (head) head.insertAdjacentElement("afterend", p); else card.insertBefore(p, card.firstChild);
    });
    function sync() {
      syncDupes();
    }
    map.on("zoomend", sync);
    map.whenReady(sync);
  });
})();

// English UI strings and attraction names for attraction / activity pins injected by worker.js on /en pages.
// Kept separate from js/attraction-stars.js so the attraction popup code stays untouched.
// Attraction names/summaries come from js/en-attractions-i18n.js (loaded just before this file).
(function () {
  var path = location.pathname || "/";
  if (!(path === "/en" || path.indexOf("/en/") === 0)) return;
  var MAP = {
    "관광지": "Attraction",
    "액티비티": "Activity",
    "관광지 안내 보기 →": "View attraction guide →",
    "클룩에서 보기": "View on Klook",
    "블로그 글 보기 →": "Read the blog post →"
  };
  var HANGUL = /[\uac00-\ud7a3]/;
  function data() { return window.TB_EN_ATTRACTIONS || null; }

  function activityByKo(D, ko) {
    var acts = D.activities || {};
    for (var k in acts) if (acts[k].ko === ko) return acts[k];
    return null;
  }

  // 병합 블록(기존 DB 스팟 팝업 아래 관광지 안내)은 중복 제목을 빼서 .attr-pop-name이 없다.
  // 안내 링크의 #id로 관광지를 찾아 소개 문구만 영어로 바꾼다.
  function fixMerged(pop, D) {
    var desc = pop.querySelector(".attr-pop-desc");
    var link = pop.querySelector(".attr-pop-btn[href]");
    if (!desc || !link) return;
    var href = link.getAttribute("href") || "";
    var hash = href.indexOf("#");
    if (hash < 0) return;
    var id = decodeURIComponent(href.slice(hash + 1));
    for (var k in D.byKo) {
      var hit = D.byKo[k];
      if (hit && hit.id === id) {
        if (hit.summary) desc.textContent = hit.summary;
        return;
      }
    }
  }

  function fixPopup(pop, D) {
    var nameEl = pop.querySelector(".attr-pop-name");
    if (!nameEl) {
      if (pop.classList.contains("attr-pop-merged")) fixMerged(pop, D);
      return;
    }
    var ko = (nameEl.textContent || "").trim();
    var hit = D.byKo[ko];
    if (hit) {
      nameEl.textContent = hit.name;
      var desc = pop.querySelector(".attr-pop-desc");
      if (desc && hit.summary) desc.textContent = hit.summary;
      return;
    }
    var act = activityByKo(D, ko);
    if (act) {
      nameEl.textContent = act.name;
      var line = pop.querySelector(".attr-pop-zh");
      if (line && act.line) line.textContent = act.line;
    }
  }

  // Spot popups (Supabase "attraction" category) that are not merged with an attraction entry.
  function fixSpotCard(card, D) {
    var idEl = card.querySelector("[data-id]");
    var id = idEl ? String(idEl.getAttribute("data-id")) : "";
    var spot = id && D.spots ? D.spots[id] : null;
    var nameEl = card.querySelector(".popup-name");
    if (spot && spot.name && nameEl) nameEl.textContent = spot.name;
    var desc = card.querySelector(".attr-pop-desc-spot");
    if (desc && spot && spot.summary) desc.textContent = spot.summary;
    var who = card.querySelector(".popup-contributor");
    if (who && HANGUL.test(who.textContent || "")) {
      var nick = (who.textContent || "").replace(/^\s*Added by\s*/, "").trim();
      who.textContent = "Added by " + (nick === "크리스김" ? "Chris Kim" : "a visitor");
    }
  }

  // Clustered markers are not in the DOM, and Leaflet copies options.title onto the icon
  // whenever the marker is (re)added, so translate the marker option itself too.
  function eachMarker(layer, fn) {
    if (!layer) return;
    if (typeof L !== "undefined" && layer instanceof L.Marker) { fn(layer); return; }
    if (typeof layer.getAllChildMarkers === "function") { layer.getAllChildMarkers().forEach(fn); return; }
    if (typeof layer.eachLayer === "function") layer.eachLayer(function (l) { eachMarker(l, fn); });
  }
  function translateTitle(D, t) {
    if (!t || !HANGUL.test(t)) return null;
    var parts = t.split(" ");
    for (var n = parts.length; n >= 1; n--) {
      var ko = parts.slice(0, n).join(" ");
      var hit = D.byKo[ko];
      var act = hit ? null : activityByKo(D, ko);
      if (hit || act) return (hit ? hit.name : act.name) + (parts.length > n ? " " + parts.slice(n).join(" ") : "");
    }
    return null;
  }
  function fixMarkerOptions(D) {
    if (typeof map === "undefined" || !map || !map.eachLayer) return;
    map.eachLayer(function (layer) {
      eachMarker(layer, function (mk) {
        var next = translateTitle(D, mk.options && mk.options.title);
        if (!next) return;
        mk.options.title = next;
        var el = mk.getElement && mk.getElement();
        if (el) el.setAttribute("title", next);
      });
    });
  }

  function fixTitles(D) {
    fixMarkerOptions(D);
    var els = document.querySelectorAll(".leaflet-marker-icon[title]");
    for (var i = 0; i < els.length; i++) {
      var t = els[i].getAttribute("title") || "";
      if (!HANGUL.test(t)) continue;
      var parts = t.split(" ");
      // title is "<ko> <zh>"; Korean names may contain spaces, so try longest prefixes.
      for (var n = parts.length; n >= 1; n--) {
        var ko = parts.slice(0, n).join(" ");
        var hit = D.byKo[ko];
        var act = hit ? null : activityByKo(D, ko);
        if (hit || act) {
          els[i].setAttribute("title", (hit ? hit.name : act.name) + (parts.length > n ? " " + parts.slice(n).join(" ") : ""));
          break;
        }
      }
    }
  }

  function fix(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll(".attr-pop-badge, .attr-pop-btn");
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || "").trim();
      if (MAP[t]) els[i].textContent = MAP[t];
    }
    if (root.classList && (root.classList.contains("attr-pop-badge") || root.classList.contains("attr-pop-btn"))) {
      var t2 = (root.textContent || "").trim();
      if (MAP[t2]) root.textContent = MAP[t2];
    }
    var D = data();
    if (!D) return;
    var pops = root.querySelectorAll(".attr-pop");
    for (var p = 0; p < pops.length; p++) fixPopup(pops[p], D);
    if (root.classList && root.classList.contains("attr-pop")) fixPopup(root, D);
    var cards = root.querySelectorAll(".popup-card");
    for (var c = 0; c < cards.length; c++) fixSpotCard(cards[c], D);
    if (root.classList && root.classList.contains("popup-card")) fixSpotCard(root, D);
    fixTitles(D);
  }

  function start() {
    // Remember Korean activity names so activity popups can be matched by their Korean title.
    var D = data();
    if (D && typeof ACTIVITIES !== "undefined") {
      ACTIVITIES.forEach(function (a) {
        var tr = D.activities[String(a.id)];
        if (tr) tr.ko = a.ko;
      });
    }
    fix(document);
    // English summaries wrap onto more lines than Korean, so on desktop the taller popup can
    // slide under the search/filter bars. Nudge the map so the popup stays below them.
    if (typeof map !== "undefined" && map && map.on) {
      map.on("popupopen", function () {
        if (window.innerWidth < 768) return;
        setTimeout(function () {
          var pop = document.querySelector(".leaflet-popup");
          if (!pop) return;
          var limit = 0;
          ["#mapFilterBar", ".map-search", ".search-box", "header"].forEach(function () {});
          var bars = document.querySelectorAll("#mapFilterBar, .leaflet-top");
          var chips = document.getElementById("mapFilterBar");
          if (chips) limit = chips.getBoundingClientRect().bottom;
          var search = document.querySelector("input[type=search], .map-search-input, #mapSearch, #searchInput");
          if (search) limit = Math.max(limit, search.getBoundingClientRect().bottom);
          if (!limit) return;
          var top = pop.getBoundingClientRect().top;
          var gap = 10;
          if (top < limit + gap) map.panBy([0, top - (limit + gap)], { animate: true });
        }, 450);
      });
    }
    setInterval(function () { var D = data(); if (D) fixTitles(D); }, 1500);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          if (added[j].nodeType === 1) fix(added[j]);
        }
        if (muts[i].type === "attributes" && muts[i].target) fix(muts[i].target.parentNode || document);
      }
      if (D || data()) fixTitles(data());
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["title"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

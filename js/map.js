/* =========================================================================
   지도 페이지 로직 — Supabase(eats / eats_confirmations) 실연동
   ========================================================================= */

/* ===================== URL params ===================== */
const params = new URLSearchParams(location.search);
const initialCat = params.get("cat");
const initialRegion = params.get("region");
const initialAdd = params.get("add") === "1";
const initialLat = parseFloat(params.get("lat"));
const initialLng = parseFloat(params.get("lng"));
const hasInitialLatLng = !isNaN(initialLat) && !isNaN(initialLng);
// 다중 선택 카테고리 필터 — 기본은 전체 선택, ?cat=xxx로 들어오면 그 카테고리만 선택
let activeCats = new Set(initialCat ? [initialCat] : CATEGORIES.map(c => c.id));

/* ===================== Map init ===================== */
const startView = hasInitialLatLng
  ? { center: [initialLat, initialLng], zoom: 15 }
  : (initialRegion && REGION_VIEWS[initialRegion]) || DEFAULT_VIEW;
const map = L.map("map", { zoomControl: false }).setView(startView.center, startView.zoom);
L.control.zoom({ position: "bottomleft" }).addTo(map);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19,
}).addTo(map);

// 핀이 겹칠 때 자동으로 묶어서 "몇 개 있는지" 숫자 뱃지로 보여주는 클러스터 레이어
let markerLayer = L.markerClusterGroup({
  // 축소된(전국) 화면에서는 반경을 좁혀 타이베이·이란처럼 멀리 떨어진 지역이 한 뭉치로 묶이지 않게 함
  maxClusterRadius: (zoom) => (zoom <= 9 ? 40 : 50),
  spiderfyOnMaxZoom: true,
  showCoverageOnHover: false,
  iconCreateFunction: (cluster) => {
    const count = cluster.getChildCount();
    const size = count < 10 ? "small" : count < 50 ? "medium" : "large";
    const px = size === "small" ? 38 : size === "medium" ? 46 : 56;
    cluster.setZIndexOffset(count); // 숫자 큰 클러스터가 작은 클러스터/핀 위로 오도록
    // 클러스터 안에 최근 등록된 핀이 하나라도 있으면, 확대해서 낱개 핀으로 풀기 전에도
    // 새 맛집이 있다는 걸 알 수 있도록 클러스터 뱃지에도 NEW 표시를 얹는다
    const hasNew = cluster.getAllChildMarkers().some(m => isNewSpot(m.spotData));
    return L.divIcon({
      html: `<div class="spot-cluster ${size}">${count}${hasNew ? '<span class="new-badge cluster-new-badge">NEW</span>' : ''}</div>`,
      className: "",
      iconSize: [px, px],
      iconAnchor: [px / 2, px / 2],
    });
  },
}).addTo(map);
map._tbMarkerCluster = markerLayer;
if (typeof map._tbSyncAttractionDupes === "function") map._tbSyncAttractionDupes();
let spots = []; // Supabase eats 테이블 캐시
let votedIds = new Set(JSON.parse(localStorage.getItem("tfm_voted_ids") || "[]"));

function catById(id) { return CATEGORIES.find(c => c.id === id); }
function isAdmin() { return !!(window.tfmAdmin && window.tfmAdmin.isUnlocked()); }

const NEW_SPOT_WINDOW_MS = 1000 * 60 * 60 * 72; // 최근 등록 뱃지 노출 기간(72시간)
function isNewSpot(spot) {
  return !!spot && !!spot.created_at && (Date.now() - new Date(spot.created_at).getTime()) < NEW_SPOT_WINDOW_MS;
}

function pinIcon(spot, opts = {}) {
  const cat = catById(spot.category);
  const verified = spot.recommend_count >= VERIFIED_THRESHOLD;
  const html = `
    <div class="spot-pin ${verified ? "verified" : ""} ${opts.highlight ? "highlight" : ""}">
      <span class="pin-ico">${catIconHtml(cat)}</span>
      ${verified ? '<span class="verified-badge">✓</span>' : ''}
      ${isNewSpot(spot) ? '<span class="new-badge">NEW</span>' : ''}
    </div>`;
  return L.divIcon({ html, className: "", iconSize: [36, 36], iconAnchor: [18, 34], popupAnchor: [0, -30] });
}

// 지역 페이지의 "지도에서 보기" 링크(?lat=&lng=)로 들어왔을 때, 클러스터 속에서도
// 어떤 핀인지 바로 알 수 있도록 해당 핀을 한 번 강조하고 팝업을 열어줌
let didFocusInitialSpot = false;
function findInitialSpot(list) {
  if (!hasInitialLatLng) return null;
  const TOL = 0.0002; // 약 20m 이내 오차는 같은 핀으로 간주
  return list.find(s => Math.abs(s.lat - initialLat) < TOL && Math.abs(s.lng - initialLng) < TOL) || null;
}

function popupHtml(spot) {
  const cat = catById(spot.category);
  const lang = getLang();
  const catLabel = cat ? cat[lang] : "";
  const verified = spot.recommend_count >= VERIFIED_THRESHOLD;
  const voted = votedIds.has(spot.id);
  return `
    <div class="popup-card">
      <div class="popup-head">
        <div class="popup-ico">${catIconHtml(cat)}</div>
        <div class="cat-line">
          <span class="popup-name">${spot.name || catLabel || t("popup_fallback_name")}</span>
          <span class="popup-sub">${catLabel}${verified ? `<span class="verified-tag">${t("popup_verified")}</span>` : ''}</span>
        </div>
      </div>
      ${spot.address ? `<p class="popup-address">📍 ${spot.address}</p>` : ''}
      ${spot.review ? `<p class="review">${spot.review}</p>` : ''}
      <a class="popup-link" href="${googleMapsUrl(spot, catLabel)}" target="_blank" rel="noopener">${typeof googleMapsLinkLabel === "function" ? googleMapsLinkLabel(spot, lang) + " →" : t("popup_link")}</a>
      <div class="vote-row">
        <button class="vote-btn up" data-id="${spot.id}" data-vote="recommend" ${voted ? "disabled" : ""}>${t("popup_vote_up")}</button>
        <button class="vote-btn down" data-id="${spot.id}" data-vote="not_suited" ${voted ? "disabled" : ""}>${t("popup_vote_down")}</button>
      </div>
      <div class="vote-counts"><span>${t("popup_recommend_count", { n: spot.recommend_count })}</span><span>${t("popup_not_suited_count", { n: spot.not_suited_count })}</span></div>
      ${window.TBReactions ? window.TBReactions.barHtml("spot", spot.id) : ""}
      ${spot.nickname ? `<p class="popup-contributor">${t("popup_registered_by", { name: spot.nickname })}</p>` : ''}
      ${isAdmin() ? `
      <div class="admin-spot-actions">
        <button class="admin-edit-btn" data-id="${spot.id}">${t("admin_edit_btn")}</button>
        <button class="admin-delete-btn" data-id="${spot.id}">${t("admin_delete_btn")}</button>
      </div>` : ''}
    </div>`;
}

async function castVote(spot, type, marker) {
  if (votedIds.has(spot.id)) { showToast(t("toast_already_confirmed")); return; }

  const { error: insertErr } = await sb.from("eats_confirmations").insert({
    spot_id: spot.id, user_id: tfmUid(), vote: type,
  });
  if (insertErr) {
    if (insertErr.code === "23505") { showToast(t("toast_already_confirmed")); }
    else { showToast(t("toast_vote_error")); console.error(insertErr); }
    return;
  }

  // 투표 카운트 증가는 (일반 사용자가 남의 글은 못 고치도록 막은) RLS를 우회해야 하므로
  // 전용 RPC로 처리한다 — 직접 update()를 호출하면 owner가 아닌 이상 조용히 0행 반영된다
  const field = type === "recommend" ? "recommend_count" : "not_suited_count";
  const { error: rpcErr } = await sb.rpc("cast_vote", { p_spot_id: spot.id, p_vote: type });
  if (rpcErr) { console.error(rpcErr); }
  else { spot[field] = (spot[field] || 0) + 1; }

  votedIds.add(spot.id);
  localStorage.setItem("tfm_voted_ids", JSON.stringify([...votedIds]));

  showToast(t("toast_vote_thanks"));
  marker.setIcon(pinIcon(spot));
  marker.setPopupContent(popupHtml(spot));
}

// 관리자 전용 삭제 — RLS는 본인이 올린 글만 삭제하도록 막혀 있어서, 비밀번호를 서버(Edge
// Function)에서 다시 확인한 뒤 service role 권한으로 실제 삭제를 수행한다.
async function deleteSpot(spot) {
  if (!confirm(t("admin_delete_confirm", { name: spot.name || t("popup_fallback_name") }))) return;

  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-delete-spot`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "apikey": SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ id: spot.id, password: window.tfmAdmin ? window.tfmAdmin.getPassword() : "" }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      console.error(result.error || res.statusText);
      showToast(t("toast_delete_error"));
      return;
    }
  } catch (err) {
    console.error(err);
    showToast(t("toast_delete_error"));
    return;
  }

  spots = spots.filter(s => s.id !== spot.id);
  map.closePopup();
  renderMarkers();
  showToast(t("toast_delete_success"));
}

function renderMarkers() {
  markerLayer.clearLayers();
  const filtered = spots.filter(s => activeCats.has(s.category));
  const emptyNote = document.getElementById("emptyNote");
  if (emptyNote) emptyNote.style.display = (spots.length > 0 && filtered.length === 0) ? "flex" : "none";
  const initialSpot = didFocusInitialSpot ? null : findInitialSpot(filtered);
  let initialMarker = null;
  filtered.forEach(spot => {
    const isInitial = spot === initialSpot;
    const marker = L.marker([spot.lat, spot.lng], { icon: pinIcon(spot, { highlight: isInitial }) });
    marker.spotData = spot; // 클러스터 아이콘에서 NEW 뱃지 노출 여부를 판단할 때 참조
    marker.bindPopup(popupHtml(spot));

    // 핀에 마우스를 올리면 클릭 없이 팝업이 뜨도록 함. 팝업 쪽으로 마우스가 넘어가도
    // (추천/수정/삭제 버튼을 누를 수 있어야 하므로) 바로 닫히지 않게 약간의 지연을 둔다.
    let hoverCloseTimer = null;
    const clearHoverCloseTimer = () => {
      if (hoverCloseTimer) { clearTimeout(hoverCloseTimer); hoverCloseTimer = null; }
    };
    const scheduleHoverClose = () => {
      clearHoverCloseTimer();
      hoverCloseTimer = setTimeout(() => marker.closePopup(), 200);
    };
    marker.on("mouseover", () => { clearHoverCloseTimer(); marker.openPopup(); });
    marker.on("mouseout", scheduleHoverClose);
    // 호버로 이미 열린 팝업을 클릭하면 Leaflet 기본 동작(토글) 때문에 닫히던 문제 방지
    marker.off("click", marker._openPopup, marker);
    marker.on("click", () => { clearHoverCloseTimer(); marker.openPopup(); });

    marker.on("popupopen", (e) => {
      const popupEl = e.popup.getElement();
      if (popupEl) {
        popupEl.addEventListener("mouseenter", clearHoverCloseTimer);
        popupEl.addEventListener("mouseleave", scheduleHoverClose);
      }
      collapseChipGrid();
      document.querySelectorAll(".vote-btn").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          castVote(spot, btn.dataset.vote, marker);
        };
      });
      document.querySelectorAll(".admin-edit-btn").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          map.closePopup();
          openEditSheet(spot);
        };
      });
      document.querySelectorAll(".admin-delete-btn").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          deleteSpot(spot);
        };
      });
    });
    markerLayer.addLayer(marker);
    if (isInitial) initialMarker = marker;
  });
  map._tbVisibleAttractionSpots = filtered.filter(s => s.category === "attraction");
  if (typeof map._tbSyncAttractionDupes === "function") map._tbSyncAttractionDupes();
  if (initialMarker) {
    didFocusInitialSpot = true;
    markerLayer.zoomToShowLayer(initialMarker, () => initialMarker.openPopup());
  }
}

/* ===================== Load spots from Supabase ===================== */
async function loadSpots() {
  const loadingPill = document.getElementById("mapLoading");
  const { data, error } = await sb.from("eats").select("*").order("created_at", { ascending: false });
  if (loadingPill) loadingPill.style.display = "none";
  if (error) {
    console.error(error);
    showToast(t("toast_load_error"));
    return;
  }
  spots = data || [];
  renderMarkers();
}

/* ===================== Filter chips ===================== */
const filterBar = document.getElementById("mapFilterBar");
const filterPanel = document.getElementById("mapFilterPanel");
/* ---------- 카테고리 칩: 항상 보이는 가로 스크롤 바 + '전체' ----------
   기본은 '전체'(모든 핀 표시, 개별 칩은 꺼진 상태).
   '전체'에서 메뉴 칩을 누르면 그 메뉴만 보이고, 필터 중에는 칩을 눌러 더하거나 빼며,
   마지막 칩을 다시 누르거나 '전체'를 누르면 '전체'로 돌아간다(핀 0개 상태 없음). */
const ALL_CAT_IDS = CATEGORIES.map(c => c.id);
function isAllCats() { return activeCats.size === ALL_CAT_IDS.length; }
function selectAllCats() { activeCats = new Set(ALL_CAT_IDS); }
function toggleCatChip(id) {
  if (isAllCats()) { activeCats = new Set([id]); return; }
  if (activeCats.has(id)) {
    activeCats.delete(id);
    if (activeCats.size === 0) selectAllCats();
  } else {
    activeCats.add(id);
    if (activeCats.size === ALL_CAT_IDS.length) selectAllCats();
  }
}
// 홈 '무엇을 먹어볼까요?' 칩과 같은 순서: 추천 메뉴 먼저, 나머지는 언어별 가나다/A–Z
function chipOrderCategories(lang) {
  const quick = QUICK_PICK_IDS.map(id => catById(id)).filter(Boolean);
  const rest = sortedCategories(lang).filter(c => !QUICK_PICK_IDS.includes(c.id));
  return [...quick, ...rest];
}
function buildChipStrip(panel, bar, toggleBtn, selectBtn, clearBtn) {
  if (!panel || !bar) return null;
  panel.classList.add("chip-strip");
  panel.classList.remove("expanded");
  if (toggleBtn) toggleBtn.remove();
  const head = (selectBtn && selectBtn.parentElement) || (clearBtn && clearBtn.parentElement);
  if (head && head.classList.contains("filter-panel-head")) head.remove();
  const body = bar.parentElement;
  const row = document.createElement("div");
  row.className = "chip-strip-row";
  body.insertBefore(row, bar);
  row.appendChild(bar);
  const expandBtn = document.createElement("button");
  expandBtn.type = "button";
  expandBtn.className = "chip-strip-expand";
  expandBtn.setAttribute("aria-expanded", "false");
  expandBtn.innerHTML = '<span class="chip-strip-expand-ico" aria-hidden="true">▾</span>';
  row.appendChild(expandBtn);
  const updateExpandLabel = () => {
    const label = panel.classList.contains("chips-expanded") ? t("filter_chips_collapse") : t("filter_chips_expand");
    expandBtn.setAttribute("aria-label", label);
    expandBtn.title = label;
  };
  expandBtn.addEventListener("click", () => {
    const open = panel.classList.toggle("chips-expanded");
    expandBtn.setAttribute("aria-expanded", open ? "true" : "false");
    updateExpandLabel();
    if (!open) bar.scrollLeft = 0;
  });
  updateExpandLabel();
  document.addEventListener("tfm:langchange", updateExpandLabel);
  return { expandBtn, updateExpandLabel };
}
function chipStripHtml(lang) {
  const all = isAllCats();
  const allChip = `<button type="button" class="filter-chip filter-chip-all ${all ? "active" : ""}" data-cat="__all__" aria-pressed="${all}">${t("filter_all")}</button>`;
  return allChip + chipOrderCategories(lang).map(c => {
    const on = !all && activeCats.has(c.id);
    return `<button type="button" class="filter-chip ${on ? "active" : ""}" data-cat="${c.id}" aria-pressed="${on}">
      <span class="chip-ico">${catIconHtml(c)}</span>${c[lang]}
    </button>`;
  }).join("");
}
function scrollActiveChipIntoView(bar, panel) {
  if (!bar || panel.classList.contains("chips-expanded")) return;
  const chip = bar.querySelector(".filter-chip.active");
  if (!chip || chip.dataset.cat === "__all__") { bar.scrollLeft = 0; return; }
  const left = chip.offsetLeft - bar.offsetLeft;
  const right = left + chip.offsetWidth;
  if (left < bar.scrollLeft || right > bar.scrollLeft + bar.clientWidth) {
    bar.scrollLeft = Math.max(0, left - 12);
  }
}

buildChipStrip(
  filterPanel.querySelector(".map-filter-card"),
  filterBar,
  document.getElementById("filterToggleBtn"),
  document.getElementById("selectAllBtn"),
  document.getElementById("clearAllBtn")
);
function collapseChipGrid() {
  const card = filterPanel.querySelector(".map-filter-card");
  if (!card || !card.classList.contains("chips-expanded")) return;
  const btn = card.querySelector(".chip-strip-expand");
  if (btn) btn.click();
}

function renderFilterBar() {
  const lang = getLang();
  filterBar.innerHTML = chipStripHtml(lang);
  filterBar.querySelectorAll(".filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const id = chip.dataset.cat;
      if (id === "__all__") selectAllCats(); else toggleCatChip(id);
      renderFilterBar();
      renderMarkers();
      scrollActiveChipIntoView(filterBar, filterPanel.querySelector(".map-filter-card"));
    });
  });
}

renderFilterBar();
if (initialCat) scrollActiveChipIntoView(filterBar, filterPanel.querySelector(".map-filter-card"));
loadSpots();

/* ===================== Search by name/address ===================== */
const searchInput = document.getElementById("mapSearchInput");
const searchResultsEl = document.getElementById("mapSearchResults");
const searchClearBtn = document.getElementById("mapSearchClear");
const SEARCH_RESULT_LIMIT = 8;

function closeSearchResults() {
  searchResultsEl.hidden = true;
  searchResultsEl.innerHTML = "";
}

function jumpToSpot(spot) {
  if (!activeCats.has(spot.category)) {
    if (isAllCats()) activeCats = new Set([spot.category]); else activeCats.add(spot.category);
    renderFilterBar();
    renderMarkers();
  }
  const marker = markerLayer.getLayers().find(m => m.spotData && m.spotData.id === spot.id);
  if (marker) markerLayer.zoomToShowLayer(marker, () => marker.openPopup());
  searchInput.value = "";
  searchClearBtn.hidden = true;
  closeSearchResults();
  searchInput.blur();
}

function runSearch(query) {
  const q = query.trim().toLowerCase();
  searchClearBtn.hidden = !q;
  if (!q) { closeSearchResults(); return; }

  const matches = spots.filter(s =>
    (s.name && s.name.toLowerCase().includes(q)) ||
    (s.address && s.address.toLowerCase().includes(q))
  );

  if (!matches.length) {
    searchResultsEl.innerHTML = `<div class="map-search-empty">${t("map_search_no_results")}</div>`;
    searchResultsEl.hidden = false;
    return;
  }

  const shown = matches.slice(0, SEARCH_RESULT_LIMIT);
  const lang = getLang();
  searchResultsEl.innerHTML = shown.map(spot => {
    const cat = catById(spot.category);
    return `
      <button type="button" class="map-search-result" data-id="${spot.id}">
        <span class="ico">${catIconHtml(cat)}</span>
        <span class="info">
          <span class="name">${spot.name || (cat ? cat[lang] : "")}</span>
          ${spot.address ? `<span class="addr">${spot.address}</span>` : ""}
        </span>
      </button>`;
  }).join("") + (matches.length > SEARCH_RESULT_LIMIT
    ? `<div class="map-search-more">${t("map_search_more", { n: matches.length - SEARCH_RESULT_LIMIT })}</div>`
    : "");
  searchResultsEl.hidden = false;

  searchResultsEl.querySelectorAll(".map-search-result").forEach(btn => {
    btn.addEventListener("click", () => {
      const spot = spots.find(s => String(s.id) === btn.dataset.id);
      if (spot) jumpToSpot(spot);
    });
  });
}

searchInput.addEventListener("input", () => runSearch(searchInput.value));
searchInput.addEventListener("focus", () => {
  collapseChipGrid();
  if (searchInput.value.trim()) runSearch(searchInput.value);
});
searchClearBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchClearBtn.hidden = true;
  closeSearchResults();
  searchInput.focus();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".map-search-wrap")) closeSearchResults();
});
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { searchInput.blur(); closeSearchResults(); }
});

if (initialRegion) {
  const r = REGIONS.find(r => r.id === initialRegion);
  if (r) showToast(t("toast_moved_to_region", { region: getLang() === "en" ? r.en : r.ko }));
}

/* ===================== Locate ===================== */
document.getElementById("locateBtn").addEventListener("click", () => {
  if (!navigator.geolocation) { showToast(t("toast_no_geolocation")); return; }
  navigator.geolocation.getCurrentPosition(
    pos => {
      showMyLocation(map, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      map.setView([pos.coords.latitude, pos.coords.longitude], 15);
    },
    () => showToast(t("toast_check_permission"))
  );
});

/* ===================== Add-spot sheet ===================== */
const sheetOverlay = document.getElementById("sheetOverlay");
const sheetCatSelect = document.getElementById("sheetCatSelect");
const nameInput = document.getElementById("nameInput");
const nicknameInput = document.getElementById("nicknameInput");
const reviewInput = document.getElementById("reviewInput");
const linkInput = document.getElementById("linkInput");
const gmapLinkInput = document.getElementById("gmapLinkInput");
const submitBtn = document.getElementById("submitBtn");
const mapHint = document.getElementById("mapHint");

let pickedLatLng = null;
let selectedCat = null;
let editingSpotId = null; // null이면 신규 등록, 값이 있으면 해당 id를 수정 중

/* ===================== 좌표 → 지역(region) 자동 판정 ===================== */
// 지역 페이지 목록은 eats.region 값으로 조회하므로, ?region= 없이 들어온 등록(홈의 + 버튼 등)도
// 핀 좌표로 알맞은 지역을 채워 넣는다. 1) 지역별 경계 박스를 위에서부터 차례로 검사
// (작은 박스가 먼저 — 지우펀 근교가 타이베이보다 우선) 2) 어느 박스에도 안 들면
// REGION_VIEWS 중심점 중 가장 가까운 지역으로 대체한다. sql/fix-regions.sql 과 같은 규칙.
// 박스: [region, latMin, latMax, lngMin, lngMax]  (latMin <= lat < latMax, lngMin <= lng < lngMax)
const REGION_BOXES = [
  ["jiufen",    24.98, 25.30, 121.70, 122.05], // 루이팡·지우펀·진과스·허우통·핑시·스펀·예류(지룽 포함)
  ["yilan",     24.88, 25.02, 121.78, 122.05], // 터우청 북쪽 해안
  ["yilan",     24.38, 24.88, 121.58, 122.05], // 이란·뤄둥·자오시·쑤아오·다퉁
  ["taipei",    24.75, 25.32, 120.90, 121.70], // 타이베이·신베이 중심부(우라이·진산 포함)·타오위안·신주
  ["taitung",   22.30, 23.50, 121.33, 121.60], // 동부 해안(청궁·창빈)
  ["taitung",   21.90, 23.16, 120.85, 121.60], // 타이둥 시내·츠상·관산·뤼다오·란위
  ["hualien",   23.16, 24.38, 121.20, 121.75], // 화롄 시내·타이루거·위리·푸리
  ["taichung",  24.00, 24.45, 120.40, 121.00], // 타이중·장화·루강
  ["alishan",   23.30, 24.00, 120.60, 121.10], // 아리산·일월담·자이 산간
  ["tainan",    22.91, 23.42, 120.00, 120.60], // 타이난
  ["kaohsiung", 21.85, 22.91, 120.15, 120.85], // 가오슝·핑둥·헝춘(컨딩)·소류구
];

function nearestRegion(lat, lng) {
  for (const [id, latMin, latMax, lngMin, lngMax] of REGION_BOXES) {
    if (lat >= latMin && lat < latMax && lng >= lngMin && lng < lngMax) return id;
  }
  // 박스 밖(산간·외곽 섬 등) — 가장 가까운 지역 중심점
  let best = "taipei", bestD = Infinity;
  for (const [id, view] of Object.entries(REGION_VIEWS)) {
    const dLat = lat - view.center[0];
    const dLng = (lng - view.center[1]) * Math.cos(lat * Math.PI / 180);
    const d = dLat * dLat + dLng * dLng;
    if (d < bestD) { bestD = d; best = id; }
  }
  return best;
}

/* ===================== 중복 등록 감지 ===================== */
// 두 단계로 판단한다:
// 1) 아주 가까운 거리(CLOSE_RADIUS)면 이름이 어느 정도만 비슷해도 같은 곳으로 의심
// 2) 거리가 좀 떨어져 있어도(WIDE_RADIUS, 링크 자동입력 오차 등) 이름이 거의 똑같으면 의심
const DUP_CLOSE_RADIUS_M = 50;
const DUP_CLOSE_NAME_SIM = 0.5;
const DUP_WIDE_RADIUS_M = 250;
const DUP_WIDE_NAME_SIM = 0.8;

function normalizeSpotName(name) {
  return (name || "").toLowerCase().replace(/[\s()（）\-_·・.,'"!?？！]/g, "");
}

// 편집 거리(Levenshtein) 기반 유사도 — 0(완전 다름)~1(완전 동일)
function nameSimilarity(a, b) {
  const na = normalizeSpotName(a), nb = normalizeSpotName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.9;

  const dp = Array.from({ length: na.length + 1 }, () => new Array(nb.length + 1).fill(0));
  for (let i = 0; i <= na.length; i++) dp[i][0] = i;
  for (let j = 0; j <= nb.length; j++) dp[0][j] = j;
  for (let i = 1; i <= na.length; i++) {
    for (let j = 1; j <= nb.length; j++) {
      dp[i][j] = na[i - 1] === nb[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i][j - 1], dp[i - 1][j]);
    }
  }
  return 1 - dp[na.length][nb.length] / Math.max(na.length, nb.length);
}

// 후보 좌표/이름과 가장 의심되는 기존 맛집을 찾는다 (없으면 null)
function findPossibleDuplicate(latlng, name) {
  if (!latlng || !name || !name.trim()) return null;
  let best = null;
  for (const spot of spots) {
    if (editingSpotId && spot.id === editingSpotId) continue; // 수정 중인 자기 자신은 제외
    const dist = latlng.distanceTo(L.latLng(spot.lat, spot.lng));
    if (dist > DUP_WIDE_RADIUS_M) continue;
    const sim = nameSimilarity(name, spot.name);
    const isMatch = (dist <= DUP_CLOSE_RADIUS_M && sim >= DUP_CLOSE_NAME_SIM) || sim >= DUP_WIDE_NAME_SIM;
    if (isMatch && (!best || dist < best.dist)) best = { spot, dist };
  }
  return best;
}

const dupWarning = document.getElementById("dupWarning");
const dupWarningText = document.getElementById("dupWarningText");
const dupWarningViewBtn = document.getElementById("dupWarningViewBtn");
let dupWarningSpot = null;

function updateDuplicateWarning() {
  const found = findPossibleDuplicate(pickedLatLng, nameInput.value);
  dupWarningSpot = found ? found.spot : null;
  if (!found) { dupWarning.hidden = true; return; }
  dupWarningText.textContent = t("dup_warning_text", {
    name: found.spot.name || t("popup_fallback_name"),
    distance: Math.round(found.dist),
  });
  dupWarning.hidden = false;
}

dupWarningViewBtn.addEventListener("click", () => {
  if (!dupWarningSpot) return;
  const spot = dupWarningSpot;
  closeSheet();
  map.panTo([spot.lat, spot.lng]);
  const marker = markerLayer.getLayers().find(m => m.getLatLng().lat === spot.lat && m.getLatLng().lng === spot.lng);
  if (marker) markerLayer.zoomToShowLayer(marker, () => marker.openPopup());
});

function renderSheetCatSelect() {
  const lang = getLang();
  const prevValue = sheetCatSelect.value;
  sheetCatSelect.innerHTML = `<option value="" disabled ${prevValue ? "" : "selected"}>${t("cat_select_default")}</option>` +
    sortedCategories(lang).map(c => `<option value="${c.id}">${c[lang]}</option>`).join("");
  if (prevValue) sheetCatSelect.value = prevValue;
}
renderSheetCatSelect();

// 한 번 입력한 닉네임은 이 브라우저에 저장해뒀다가 다음 등록 때도 자동으로 채워준다
const savedNickname = localStorage.getItem("tfm_nickname");
if (savedNickname) nicknameInput.value = savedNickname;

function updateSubmitState() {
  // 새 등록은 구글맵 링크가 필수이고, 위치는 그 링크에서만 정한다 (지도 클릭·핀 끌기로 정하지 않음)
  const linkOk = editingSpotId !== null || (linkInput.value.trim().length > 0 && gmapLinkInput.value.trim() === linkInput.value.trim());
  submitBtn.disabled = !(pickedLatLng && linkOk && selectedCat && nameInput.value.trim().length > 0);
  updateDuplicateWarning();
}

sheetCatSelect.addEventListener("change", () => {
  selectedCat = sheetCatSelect.value || null;
  updateSubmitState();
});
nameInput.addEventListener("input", updateSubmitState);

const draftIcon = L.divIcon({
  html: `<div class="draft-pin"><span class="draft-pin-pulse"></span><span class="draft-pin-dot">📍</span></div>`,
  className: "", iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -36],
});
let draftMarker = null;

function setPickedLatLng(lat, lng) {
  pickedLatLng = L.latLng(lat, lng);
  updateSubmitState();

  if (draftMarker) {
    draftMarker.setLatLng(pickedLatLng);
  } else {
    draftMarker = L.marker(pickedLatLng, { icon: draftIcon, interactive: false, zIndexOffset: 1000 }).addTo(map);
  }
}

function clearDraftMarker() {
  if (draftMarker) { map.removeLayer(draftMarker); draftMarker = null; }
}

// 구글맵 링크에서 좌표 추출
// 1) 전체 데스크톱 링크(.../@25.033,121.565,17z 등)는 그 자리에서 바로 파싱
// 2) maps.app.goo.gl 같은 단축 링크는 좌표가 URL에 없으므로, 서버(Edge Function)에서
//    리다이렉트를 따라가 실제 좌표를 찾아온다
function extractLatLngFromText(text) {
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
  }
  return null;
}

// URL의 /maps/place/<가게이름>/ 구간에서 가게 이름 추출 (네트워크 요청 없이 즉시 처리)
function extractNameFromUrl(text) {
  const m = text.match(/\/maps\/place\/([^/@]+)/);
  if (!m) return null;
  try {
    const name = decodeURIComponent(m[1].replace(/\+/g, " ")).trim();
    if (!name || /^-?\d+\.\d+,\s*-?\d+\.\d+$/.test(name)) return null;
    return name;
  } catch {
    return null;
  }
}

const autofillBtn = document.getElementById("autofillBtn");
autofillBtn.addEventListener("click", async () => {
  const raw = gmapLinkInput.value.trim();
  if (!raw) { showToast(t("toast_paste_link_first")); return; }
  // 모바일 구글맵 '공유 > 복사'는 "가게 이름\nhttps://maps.app.goo.gl/..." 처럼 이름과 링크를
  // 함께 복사하므로, 텍스트 안의 첫 번째 URL만 꺼내 쓴다
  const urlMatch = raw.match(/https?:\/\/\S+/);
  const val = urlMatch ? urlMatch[0] : raw;
  const sharedName = urlMatch ? raw.replace(urlMatch[0], "").replace(/\s+/g, " ").trim() : "";
  if (urlMatch && val !== raw) gmapLinkInput.value = val;

  // 링크를 다시 확인하는 동안에는 이전 위치를 지운다
  if (editingSpotId === null) { pickedLatLng = null; clearDraftMarker(); linkInput.value = ""; updateSubmitState(); }

  const applyResult = (lat, lng, name) => {
    setPickedLatLng(lat, lng);
    map.setView([lat, lng], Math.max(map.getZoom(), 16));
    // 붙여 넣은 링크를 그대로 저장한다 (「구글맵에서 보기」가 그 업체 페이지를 연다)
    linkInput.value = val;
    name = name || sharedName || null;
    if (name && !nameInput.value.trim()) nameInput.value = name;
    updateSubmitState();
  };

  const localCoords = extractLatLngFromText(val);
  if (localCoords) {
    const localName = extractNameFromUrl(val);
    applyResult(localCoords.lat, localCoords.lng, localName);
    showToast((localName || sharedName) ? t("toast_found_loc_name") : t("toast_found_loc"));
    return;
  }

  // 단축 링크 — 서버에서 리다이렉트를 따라가 좌표/이름 확인
  autofillBtn.disabled = true;
  autofillBtn.textContent = t("autofill_btn_loading");
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/resolve-maps-link`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "apikey": SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ url: val }),
    });
    const data = await res.json();
    if (!res.ok || typeof data.lat !== "number") {
      // 구글이 좌표를 주지 않으면(자동 요청 차단 등) 링크 속 장소명·주소로 위치를 찾는다
      let g = null;
      if (res.status === 422) {
        const qs = [...new Set([...(data.addressCandidates || []), data.address, data.placeText].filter(Boolean))];
        for (const q of qs) {
          try {
            const r2 = await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=tw&q=" + encodeURIComponent(q));
            const a = await r2.json();
            if (a && a[0]) { g = { lat: +a[0].lat, lng: +a[0].lon }; break; }
          } catch (_) { /* next */ }
        }
        // 대만 안(위도 21.8~25.4, 경도 119.3~122.1)으로 범위를 한정한 두 번째 지오코더
        for (const q of g ? [] : qs) {
          try {
            const r3 = await fetch("https://photon.komoot.io/api/?limit=1&bbox=119.3,21.8,122.1,25.4&q=" + encodeURIComponent(q));
            const f = ((await r3.json()).features || [])[0];
            if (f) { g = { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }; break; }
          } catch (_) { /* next */ }
        }
      }
      if (!g) {
        const fallbackName = data.name || sharedName;
        if (fallbackName && !nameInput.value.trim()) nameInput.value = fallbackName;
        updateSubmitState();
        showToast(t("toast_link_no_coords"));
        return;
      }
      applyResult(g.lat, g.lng, data.name);
      showToast((data.name || sharedName) ? t("toast_found_loc_name") : t("toast_found_loc"));
      return;
    }
    applyResult(data.lat, data.lng, data.name);
    showToast((data.name || sharedName) ? t("toast_found_loc_name") : t("toast_found_loc"));
  } catch (err) {
    console.error(err);
    showToast(t("toast_link_error"));
  } finally {
    autofillBtn.disabled = false;
    autofillBtn.textContent = t("autofill_btn");
  }
});

// 링크를 붙여넣으면 버튼을 누르지 않아도 바로 위치/가게 이름을 채운다
gmapLinkInput.addEventListener("input", () => {
  // 확인한 링크와 다르게 고치면 위치를 다시 확인해야 한다
  if (editingSpotId === null && linkInput.value && gmapLinkInput.value.trim() !== linkInput.value.trim()) {
    pickedLatLng = null; clearDraftMarker(); linkInput.value = ""; updateSubmitState();
  }
});
gmapLinkInput.addEventListener("paste", () => {
  setTimeout(() => { if (gmapLinkInput.value.trim() && !autofillBtn.disabled) autofillBtn.click(); }, 0);
});

const sheetIntro = document.getElementById("sheetIntro");

function setSheetMode(isEdit) {
  if (sheetIntro) sheetIntro.style.display = isEdit ? "none" : "";
  submitBtn.textContent = isEdit ? t("btn_update") : t("btn_submit");
}

function openSheet(latlng) {
  if (latlng) setPickedLatLng(latlng.lat, latlng.lng);
  sheetOverlay.classList.add("open");
}

// FAB/등록 버튼 전용 진입점 — 직전에 다른 맛집을 수정하다 만 상태(입력값 포함)가 남아있지
// 않도록 새 등록 폼으로 확실히 초기화한다
function startAddFlow(latlng) {
  editingSpotId = null;
  setSheetMode(false);
  nameInput.value = "";
  reviewInput.value = "";
  linkInput.value = "";
  gmapLinkInput.value = "";
  sheetCatSelect.selectedIndex = 0;
  selectedCat = null;
  pickedLatLng = null;
  clearDraftMarker();
  updateSubmitState();
  openSheet(null);
}

// 관리자 팝업의 "수정" 버튼 — 기존 값으로 시트를 채우고 수정 모드로 연다
function openEditSheet(spot) {
  editingSpotId = spot.id;
  setSheetMode(true);
  openSheet({ lat: spot.lat, lng: spot.lng });
  map.panTo([spot.lat, spot.lng]);
  selectedCat = spot.category || null;
  sheetCatSelect.value = spot.category || "";
  nameInput.value = spot.name || "";
  nicknameInput.value = spot.nickname || "";
  reviewInput.value = spot.review || "";
  linkInput.value = spot.link || "";
  updateSubmitState();
}

function closeSheet() {
  sheetOverlay.classList.remove("open");
  clearDraftMarker();
  pickedLatLng = null;
  selectedCat = null;
  editingSpotId = null;
  nameInput.value = "";
  reviewInput.value = "";
  linkInput.value = "";
  gmapLinkInput.value = "";
  sheetCatSelect.selectedIndex = 0;
  submitBtn.disabled = true;
  setSheetMode(false);
  dupWarning.hidden = true;
  dupWarningSpot = null;
}

document.getElementById("addFab").addEventListener("click", () => startAddFlow(map.getCenter()));
document.getElementById("registerBtn").addEventListener("click", () => startAddFlow(map.getCenter()));
document.getElementById("cancelBtn").addEventListener("click", closeSheet);
// 지도 클릭으로는 등록 위치를 정하지 않는다 (위치는 붙여 넣은 구글맵 링크로만 정함)
map.on("click", () => { collapseChipGrid(); });

// 다른 페이지의 "추가하기" 버튼에서 ?add=1 로 넘어온 경우 자동으로 등록 시트 열기
if (initialAdd) startAddFlow(map.getCenter());

submitBtn.addEventListener("click", async () => {
  const isEdit = editingSpotId !== null;
  submitBtn.disabled = true;
  submitBtn.textContent = isEdit ? t("btn_updating") : t("btn_submitting");

  const nickname = nicknameInput.value.trim();
  const submittedLink = linkInput.value.trim() || null;
  // Never invent a name-search URL. Preserve the original pasted Maps URL.
  // Structural exact-place gate (Chris 2026-11-08): without place identity the row
  // is held pending (hidden) with a clear reason — not discarded, not published.
  const publicationBlock = typeof mapsPublicationBlockReason === "function"
    ? mapsPublicationBlockReason(submittedLink)
    : (submittedLink ? null : "missing_link");
  const fields = {
    lat: pickedLatLng.lat,
    lng: pickedLatLng.lng,
    category: selectedCat,
    name: nameInput.value.trim(),
    nickname: nickname || null,
    review: reviewInput.value.trim() || null,
    link: submittedLink,
  };
  if (!isEdit && publicationBlock) {
    fields.hidden = true;
    fields.hidden_reason = typeof pendingExactMapsHiddenReason === "function"
      ? pendingExactMapsHiddenReason(submittedLink)
      : ("pending_exact_maps_link:" + publicationBlock);
  }

  let data, error;
  if (isEdit) {
    // 관리자는 남의 글도 고칠 수 있어야 하는데, RLS는 본인 글만 수정 가능하도록 막혀
    // 있으므로 삭제와 마찬가지로 비밀번호를 서버에서 재확인하는 edge function을 거친다
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-update-spot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
          "apikey": SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ id: editingSpotId, fields, password: window.tfmAdmin ? window.tfmAdmin.getPassword() : "" }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { error = result.error || res.statusText; }
      else { data = result.data; }
    } catch (err) {
      error = err;
    }
  } else {
    ({ data, error } = await sb.from("eats").insert({ ...fields, region: initialRegion || nearestRegion(fields.lat, fields.lng), reporter_id: tfmUid() }).select().single());
  }

  if (error) {
    console.error(error);
    showToast(isEdit ? t("toast_update_error") : t("toast_submit_error"));
    submitBtn.disabled = false;
    submitBtn.textContent = isEdit ? t("btn_update") : t("btn_submit");
    return;
  }

  if (nickname) localStorage.setItem("tfm_nickname", nickname);

  if (isEdit) {
    const idx = spots.findIndex(s => s.id === editingSpotId);
    if (idx !== -1) spots[idx] = data;
  } else if (data && data.hidden) {
    // Pending rows are hidden from anon SELECT — do not add a public map pin.
    // Submission was kept (not discarded) for later exact-link review.
  } else {
    spots.unshift(data);
  }
  renderMarkers();
  closeSheet();
  if (isEdit) {
    showToast(t("toast_update_success"));
  } else if (publicationBlock || (data && data.hidden)) {
    showToast(t("toast_submit_pending_exact_maps"));
  } else {
    showToast(t("toast_submit_success"));
  }
  if (data && !data.hidden) map.panTo([data.lat, data.lng]);
});

// 관리자 잠금이 해제되면(로고 3번 클릭 + 비밀번호) 이미 그려둔 핀 팝업에도
// 바로 수정/삭제 버튼이 보이도록 다시 렌더링한다
document.addEventListener("tfm:adminchange", () => renderMarkers());

// 지도를 처음 움직이면 힌트 살짝 숨기기
map.on("movestart", () => { mapHint.style.opacity = "0"; }, { once: true });

// 언어가 바뀌면 지도 위 동적 콘텐츠(칩/드롭다운/핀 팝업)를 다시 그린다
document.addEventListener("tfm:langchange", () => {
  renderFilterBar();
  renderMarkers();
  renderSheetCatSelect();
  setSheetMode(editingSpotId !== null);
});

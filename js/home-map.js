/* =========================================================================
   홈 화면에 임베드된 "무엇을 먹어볼까요?" 지도
   맛집 등록(FAB)은 없고, 카테고리 필터 + 핀 열람 + 추천/비추천 투표만 지원.
   전체 화면 지도(등록 포함)는 map.html 에서.
   ========================================================================= */
(function () {
  const mapEl = document.getElementById("homeMap");
  if (!mapEl) return; // 이 페이지에 임베디드 지도가 없으면 스킵

  // region.html에서 ?region=xxx 로 들어오거나, region-taipei.html처럼 정적으로 미리 구운
  // 페이지는 쿼리스트링 없이 파일명으로 지역을 구분한다 (js/region.js 와 동일한 로직)
  const embeddedMapParams = new URLSearchParams(location.search);
  const embeddedPathMatch = location.pathname.match(/region-([a-z0-9_]+)/i);
  const embeddedRegion = embeddedMapParams.get("region") || (embeddedPathMatch && embeddedPathMatch[1]);
  const embeddedStartView = (embeddedRegion && REGION_VIEWS[embeddedRegion]) || DEFAULT_VIEW;

  // category-beef_noodle.html처럼 카테고리별로 미리 구운 페이지는 그 카테고리 하나만 켜둔 채로 시작한다
  const embeddedPathCatMatch = location.pathname.match(/category-([a-z0-9_]+)/i);
  const embeddedCategory = embeddedMapParams.get("cat") || (embeddedPathCatMatch && embeddedPathCatMatch[1]);

  let activeCats = new Set(embeddedCategory ? [embeddedCategory] : CATEGORIES.map(c => c.id));
  let spots = [];
  let votedIds = new Set(JSON.parse(localStorage.getItem("tfm_voted_ids") || "[]"));

  // scrollWheelZoom을 꺼서 페이지 스크롤 중 지도가 갑자기 확대/축소되지 않게 함
  const map = L.map("homeMap", { zoomControl: false, scrollWheelZoom: false }).setView(embeddedStartView.center, embeddedStartView.zoom);
  map.on("click", () => { map.scrollWheelZoom.enable(); collapseChipGrid(); });
  map.on("mouseout", () => map.scrollWheelZoom.disable());
  L.control.zoom({ position: "bottomleft" }).addTo(map);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  function catById(id) { return CATEGORIES.find(c => c.id === id); }

  const NEW_SPOT_WINDOW_MS = 1000 * 60 * 60 * 72; // 최근 등록 뱃지 노출 기간(72시간)
  function isNewSpot(spot) {
    return !!spot && !!spot.created_at && (Date.now() - new Date(spot.created_at).getTime()) < NEW_SPOT_WINDOW_MS;
  }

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
      // 클러스터 안에 최근 등록된 핀이 하나라도 있으면 확대하지 않아도 알 수 있도록 표시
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

  function pinIcon(spot) {
    const cat = catById(spot.category);
    const verified = spot.recommend_count >= VERIFIED_THRESHOLD;
    const html = `
      <div class="spot-pin ${verified ? "verified" : ""}">
        <span class="pin-ico">${catIconHtml(cat)}</span>
        ${verified ? '<span class="verified-badge">✓</span>' : ''}
        ${isNewSpot(spot) ? '<span class="new-badge">NEW</span>' : ''}
      </div>`;
    return L.divIcon({ html, className: "", iconSize: [34, 34], iconAnchor: [17, 32], popupAnchor: [0, -28] });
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

    const field = type === "recommend" ? "recommend_count" : "not_suited_count";
    spot[field] = (spot[field] || 0) + 1;
    const { error: updateErr } = await sb.from("eats").update({ [field]: spot[field] }).eq("id", spot.id);
    if (updateErr) console.error(updateErr);

    votedIds.add(spot.id);
    localStorage.setItem("tfm_voted_ids", JSON.stringify([...votedIds]));

    showToast(t("toast_vote_thanks"));
    marker.setIcon(pinIcon(spot));
    marker.setPopupContent(popupHtml(spot));
  }

  function renderMarkers() {
    markerLayer.clearLayers();
    const filtered = spots.filter(s => activeCats.has(s.category));
    const emptyNote = document.getElementById("homeEmptyNote");
    if (emptyNote) emptyNote.style.display = (spots.length > 0 && filtered.length === 0) ? "flex" : "none";
    filtered.forEach(spot => {
      const marker = L.marker([spot.lat, spot.lng], { icon: pinIcon(spot) });
      marker.spotData = spot; // 클러스터 아이콘에서 NEW 뱃지 노출 여부를 판단할 때 참조
      marker.bindPopup(popupHtml(spot));
      if (window.tfmHoverPopup) window.tfmHoverPopup(marker);
      marker.on("popupopen", () => {
        collapseChipGrid();
        document.querySelectorAll(".vote-btn").forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            castVote(spot, btn.dataset.vote, marker);
          };
        });
      });
      markerLayer.addLayer(marker);
    });
    map._tbVisibleAttractionSpots = filtered.filter(s => s.category === "attraction");
    if (typeof map._tbSyncAttractionDupes === "function") map._tbSyncAttractionDupes();
  }

  async function loadSpots() {
    const loadingPill = document.getElementById("homeMapLoading");
    const { data, error } = await sb.from("eats").select("*").order("created_at", { ascending: false });
    if (loadingPill) loadingPill.style.display = "none";
    if (error) { console.error(error); return; }
    spots = data || [];
    renderMarkers();
    // region.html에서 특정 지역으로 들어온 경우엔 그 지역 줌을 유지하고,
    // category-*.html처럼 카테고리 하나로 들어온 경우엔 그 카테고리 핀들만 기준으로 범위를 맞추며,
    // 홈 화면의 전체 지도일 때만 등록된 핀 전체가 보이도록 범위를 맞춘다
    const boundsTarget = embeddedCategory ? spots.filter(s => activeCats.has(s.category)) : spots;
    if (!embeddedRegion && boundsTarget.length) {
      const bounds = L.latLngBounds(boundsTarget.map(s => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
    }
  }

  const filterBar = document.getElementById("homeFilterBar");
  const filterPanel = document.getElementById("homeFilterPanel");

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
    filterPanel, filterBar,
    document.getElementById("homeFilterToggleBtn"),
    document.getElementById("homeSelectAllBtn"),
    document.getElementById("homeClearAllBtn")
  );
  // 지도나 핀 팝업을 누르면 펼쳐 둔 칩 그리드를 다시 한 줄로 접는다
  function collapseChipGrid() {
    if (!filterPanel.classList.contains("chips-expanded")) return;
    const btn = filterPanel.querySelector(".chip-strip-expand");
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
        scrollActiveChipIntoView(filterBar, filterPanel);
      });
    });
  }

  renderFilterBar();
  if (embeddedCategory) scrollActiveChipIntoView(filterBar, filterPanel);
  loadSpots();

  // ===================== FAB: 내 위치 / 맛집 추가 =====================
  document.getElementById("homeLocateBtn").addEventListener("click", () => {
    if (!navigator.geolocation) { showToast(t("toast_no_geolocation")); return; }
    navigator.geolocation.getCurrentPosition(
      pos => {
        showMyLocation(map, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        map.setView([pos.coords.latitude, pos.coords.longitude], 15);
      },
      () => showToast(t("toast_check_permission"))
    );
  });

  // 등록 폼은 map.html에만 있으므로, 현재 지도 중심 좌표를 들고 전체 화면 지도로 이동해 자동으로 등록 시트를 연다
  document.getElementById("homeAddFab").addEventListener("click", () => {
    const c = map.getCenter();
    location.href = `/map?add=1&lat=${c.lat.toFixed(6)}&lng=${c.lng.toFixed(6)}`;
  });

  // 언어가 바뀌면 필터 칩/핀 팝업을 다시 그린다
  document.addEventListener("tfm:langchange", () => {
    renderFilterBar();
    renderMarkers();
  });
})();

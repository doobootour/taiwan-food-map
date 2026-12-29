/* =========================================================================
   taiwanbite.com /activity & /shopping shared interactive controller
   - Hydrates pre-rendered cards from #initialPlacesData JSON
   - Syncs live published rows from Supabase (activities / shopping_spots)
   - 2-row horizontal-scroll filters (지역 / 분류)
   - Shopping checklist (localStorage: taiwanbite_shopping_checklist)
   - Submission modal (anon INSERT -> public.place_submissions, status='pending')
   ========================================================================= */
(function () {
  const KIND = document.body.dataset.placeKind || "activity";
  const IS_SHOPPING = KIND === "shopping";
  const TABLE_NAME = IS_SHOPPING ? "shopping_spots" : "activities";
  const CHECKLIST_KEY = "taiwanbite_shopping_checklist";
  // /en/activity and /en/shopping render the same data with English labels and copy.
  const IS_EN = /^\/en(\/|$)/.test(location.pathname || "");
  const EN = (typeof window !== "undefined" && window.TB_PLACES_EN) || null;
  const EN_ON = IS_EN && !!EN;

  const REGION_ORDER = ["타이베이", "신베이", "가오슝", "이란", "타이난", "핑둥", "신주", "타이중", "난터우", "화롄", "타오위안", "기타"];
  const CATEGORIES = IS_SHOPPING
    ? ["누가크래커", "펑리수", "차/주류", "마트", "기념품/소품", "양우산/생활"]
    : ["만들기/체험", "온천/스파", "마사지", "투어/자연", "전시/테마"];

  const CAT_OPTIONS_BY_KIND = {
    activity: ["만들기/체험", "온천/스파", "마사지", "투어/자연", "전시/테마"],
    shopping: ["누가크래커", "펑리수", "차/주류", "마트", "기념품/소품", "양우산/생활"],
  };

  let items = [];
  let state = {
    region: "전체",
    category: "전체",
    checklistOnly: false,
  };

  const UI = EN_ON ? {
    maps: "Open in Google Maps ↗",
    klook: "Book on Klook →",
    checkAdd: "+ Add to Checklist",
    checkRemove: "Remove from Checklist",
    tip: "Picks",
    author: "By",
    checklistOnly: n => `My checklist only (${n})`,
    myChecklist: "My checklist",
    total: n => `<b>${n}</b> places`,
    emptyChecklist: "Your checklist is empty.",
    emptyChecklistSub: "Tap ‘+ Add to Checklist’ on any shopping card to build your travel list.",
    empty: "No places match your filters.",
    emptySub: "Set the region or category filter back to ‘All’ and try again.",
    showAll: "Show all",
    removed: "Removed from your checklist.",
    added: "Added to your checklist.",
    catPlaceholder: "Choose a category (optional)",
    required: "Please fill in all required fields.",
    badUrl: "The Google Maps link must start with http:// or https://.",
    noServer: "Couldn't connect to the server. Please try again in a moment.",
    sending: "Sending...",
    sent: "Thanks! Your suggestion was received and will be reviewed before it's added.",
    sentToast: "Your suggestion was received!",
    sendFail: "Something went wrong while sending. Please try again in a moment.",
    submitLabel: "Send suggestion",
    shareEmpty: "Add a few shopping cards to your checklist first.",
    shareTitle: n => `My Taiwan shopping checklist (${n})`,
    shareCopied: "Checklist copied! Paste it into a chat or message to share it.",
    sharePrompt: "Copy the text below to share your checklist.",
    sharedLoaded: n => `Loaded the shared checklist (${n} places).`,
  } : {
    maps: "구글맵 바로 열기 ↗",
    klook: "클룩 예약 →",
    checkAdd: "+ 체크리스트 담기",
    checkRemove: "체크리스트 담기취소",
    tip: "추천",
    author: "작성자",
    checklistOnly: n => `내 체크리스트만 보기 (${n})`,
    myChecklist: "내 체크리스트",
    total: n => `총 <b>${n}</b>곳`,
    emptyChecklist: "아직 체크리스트에 담은 곳이 없어요.",
    emptyChecklistSub: "마음에 드는 쇼핑 카드에서 ‘+ 체크리스트 담기’ 버튼을 눌러 여행 리스트를 만들어 보세요.",
    empty: "선택한 조건에 맞는 장소가 없어요.",
    emptySub: "지역이나 분류 필터를 ‘전체’로 바꿔 다시 확인해 보세요.",
    showAll: "전체 목록 보기",
    removed: "체크리스트에서 뺐어요.",
    added: "체크리스트에 담았어요.",
    catPlaceholder: "분류 선택 (선택)",
    required: "필수 항목을 모두 입력해 주세요.",
    badUrl: "구글맵 링크는 http:// 또는 https://로 시작해야 해요.",
    noServer: "서버 연결을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
    sending: "접수 중...",
    sent: "제보가 접수되었습니다! 검토 후 사이트에 반영해 드릴게요.",
    sentToast: "제보가 접수되었어요!",
    sendFail: "제보 접수 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
    submitLabel: "제보 접수하기",
    shareEmpty: "먼저 마음에 드는 쇼핑 카드를 체크리스트에 담아 주세요.",
    shareTitle: n => `대만맛집 내 쇼핑 체크리스트 (${n}곳)`,
    shareCopied: "체크리스트를 복사했어요! 카카오톡(나에게 보내기 또는 채팅방)에 붙여넣기 하세요.",
    sharePrompt: "아래 내용을 복사해 카카오톡에 붙여넣기 하세요.",
    sharedLoaded: n => `공유받은 체크리스트 ${n}곳을 불러왔어요.`,
  };

  function regionLabel(r) {
    return EN_ON ? (EN.regions[r] || r) : r;
  }
  function categoryLabel(c) {
    return EN_ON ? (EN.categories[c] || c) : c;
  }
  function enItem(item) {
    if (!EN_ON || !item) return null;
    const table = EN.items[IS_SHOPPING ? "shopping" : "activity"] || {};
    return table[String(item.id)] || null;
  }
  function itemField(item, field) {
    const tr = enItem(item);
    if (tr && tr[field]) return tr[field];
    // /en/activity translations store the location hint as "hint"
    if (field === "location_hint" && tr && tr.hint) return tr.hint;
    return item ? item[field] : "";
  }
  function itemName(item) {
    const tr = enItem(item);
    if (tr && tr.name) return tr.name;
    return item ? item.name_ko : "";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function maskAuthor(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s) return "";
    const chars = Array.from(s);
    if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(s)) {
      return chars.length <= 1 ? s : chars[0] + "*".repeat(chars.length - 1);
    }
    if (/\*{2,}$/.test(s)) return s;
    if (chars.length >= 4) return chars.slice(0, 3).join("") + "***";
    if (chars.length >= 2) return chars.slice(0, 1).join("") + "***";
    return "*";
  }

  function safeUrl(url) {
    const s = String(url || "").trim();
    if (/^https?:\/\//i.test(s)) return s;
    return "";
  }

  function itemChecklistKey(item) {
    return item.name_ko + "::" + item.region;
  }

  function loadChecklist() {
    try {
      const raw = localStorage.getItem(CHECKLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveChecklist(set) {
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify([...set]));
    } catch {}
  }

  let checklist = IS_SHOPPING ? loadChecklist() : new Set();

  function itemId(item) {
    if (item && item.id != null && item.id !== "") return String(item.id);
    const m = String((item && item.image_url) || "").match(/\/shopping\/(\d+)\.webp/);
    return m ? m[1] : "";
  }

  function checkedItems() {
    return items.filter(x => checklist.has(itemChecklistKey(x)));
  }

  // ?list=1,5,12 공유 링크로 들어오면 해당 id들을 체크리스트로 불러온다.
  let sharedListApplied = false;
  function applySharedList() {
    if (!IS_SHOPPING || sharedListApplied) return false;
    let raw = "";
    try {
      raw = new URLSearchParams(location.search).get("list") || "";
    } catch {
      return false;
    }
    if (!raw) return false;
    const ids = new Set(raw.split(",").map(v => v.trim()).filter(v => /^\d+$/.test(v)));
    if (!ids.size) return false;
    const matched = items.filter(x => ids.has(itemId(x)));
    if (!matched.length) return false;
    checklist = new Set(matched.map(itemChecklistKey));
    saveChecklist(checklist);
    state.checklistOnly = true;
    state.region = "전체";
    state.category = "전체";
    sharedListApplied = true;
    return true;
  }

  function parseInitialData() {
    const el = document.getElementById("initialPlacesData");
    if (!el) return [];
    try {
      const parsed = JSON.parse(el.textContent || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function getRegions() {
    const present = new Set(items.map(x => x.region).filter(Boolean));
    const ordered = REGION_ORDER.filter(r => present.has(r));
    present.forEach(r => {
      if (!ordered.includes(r)) ordered.push(r);
    });
    return ordered;
  }

  function categoryRank(item) {
    const idx = CATEGORIES.indexOf(String((item && item.category) || "").trim());
    return idx === -1 ? CATEGORIES.length : idx;
  }

  // 쇼핑 분류 안의 우선 노출 규칙 (Chris, 2026-12-27)
  // - 누가크래커: 라뜰리에 루터스를 맨 앞
  // - 차/주류: 차(茶) 가게 먼저, 그다음 주류 가게. 주류 중에서는 가품양주(짜핀양주) 융캉제를 맨 앞
  function isLiquorShop(item) {
    const sub = String((item && item.sub_category) || "");
    if (sub) return /주류|위스키|양주/.test(sub);
    return /양주|위스키|주류/.test(String((item && item.name_ko) || ""));
  }

  function withinCategoryRank(item) {
    if (!IS_SHOPPING || !item) return 0;
    const cat = String(item.category || "").trim();
    const name = String(item.name_ko || "").trim();
    if (cat === "누가크래커") return name.startsWith("라뜰리에") ? 0 : 1;
    if (cat === "차/주류") {
      if (!isLiquorShop(item)) return 0;
      return name.startsWith("가품양주") || name.startsWith("짜핀양주") ? 1 : 2;
    }
    return 0;
  }

  // 상단 분류 칩 순서대로 정렬 (같은 분류 안에서는 우선 노출 규칙, 그다음 기존 순서 유지)
  function sortByCategoryOrder(list) {
    return list
      .map((item, i) => [item, i])
      .sort((a, b) => (categoryRank(a[0]) - categoryRank(b[0])) || (withinCategoryRank(a[0]) - withinCategoryRank(b[0])) || (a[1] - b[1]))
      .map(pair => pair[0]);
  }

  function isPinnedNationwideMart(item) {
    if (!IS_SHOPPING || !item) return false;
    const name = String(item.name_ko || "").trim();
    return item.region === "대만 전역" && item.category === "마트" && (name === "까르푸" || name === "PX마트");
  }

  function pinnedMartRank(item) {
    return String(item.name_ko || "").trim() === "까르푸" ? 0 : 1;
  }

  function filteredItems() {
    const pinned = [];
    const rest = [];
    items.forEach(x => {
      if (isPinnedNationwideMart(x)) {
        if (state.category !== "전체" && state.category !== "마트") return;
        if (IS_SHOPPING && state.checklistOnly && !checklist.has(itemChecklistKey(x))) return;
        pinned.push(x);
        return;
      }
      if (state.region !== "전체" && x.region !== state.region) return;
      if (state.category !== "전체" && x.category !== state.category) return;
      if (IS_SHOPPING && state.checklistOnly && !checklist.has(itemChecklistKey(x))) return;
      rest.push(x);
    });
    pinned.sort((a, b) => pinnedMartRank(a) - pinnedMartRank(b));
    return pinned.concat(sortByCategoryOrder(rest));
  }

  function renderFilters() {
    const regionWrap = document.getElementById("regionFilterRow");
    const catWrap = document.getElementById("categoryFilterRow");
    if (regionWrap) {
      const regions = ["전체", ...getRegions()];
      regionWrap.innerHTML = regions.map(r => {
        const cnt = r === "전체"
          ? items.length
          : items.filter(x => x.region === r).length;
        const active = state.region === r ? " active" : "";
        return `<button type="button" class="place-chip${active}" data-filter-region="${esc(r)}">${esc(regionLabel(r))} <span class="chip-cnt">${cnt}</span></button>`;
      }).join("");
    }
    if (catWrap) {
      const cats = ["전체", ...CATEGORIES];
      catWrap.innerHTML = cats.map(c => {
        const pool = state.region === "전체" ? items : items.filter(x => x.region === state.region);
        const cnt = c === "전체" ? pool.length : pool.filter(x => x.category === c).length;
        const active = state.category === c ? " active" : "";
        return `<button type="button" class="place-chip${active}" data-filter-category="${esc(c)}">${esc(categoryLabel(c))} <span class="chip-cnt">${cnt}</span></button>`;
      }).join("");
    }
  }


  function martBlogHref(item) {
    if (!IS_SHOPPING || !item) return "";
    const id = itemId(item);
    const name = String(item.name_ko || "").trim();
    const slug = (id === "21" || name === "까르푸")
      ? "taiwan-carrefour-recommended-shopping-list"
      : (id === "29" || name === "PX마트")
        ? "taiwan-px-mart-recommended-shopping-list"
        : "";
    if (!slug) return "";
    return (EN_ON ? "/en/blog-" : "/blog-") + slug;
  }

  function renderCard(item) {
    const key = itemChecklistKey(item);
    const checked = IS_SHOPPING && checklist.has(key);
    const mapsUrl = safeUrl(item.google_maps_url);
    const klookUrl = !IS_SHOPPING ? safeUrl(item.klook_url) : "";
    const author = maskAuthor(item.author);
    const nameLocal = String(item.name_local || "").trim();
    const showLocal = nameLocal && nameLocal !== item.name_ko;
    const tip = IS_SHOPPING ? String(itemField(item, "item_tip") || "").trim() : "";
    const hint = String(itemField(item, "location_hint") || "").trim();
    const name = itemName(item);
    const review = String(itemField(item, "review") || "").trim();
    const imgRaw = String(item.image_url || "").trim();
    const imgSrc = (imgRaw.startsWith("/") || /^https?:\/\//i.test(imgRaw)) ? imgRaw : "";

    let actions = "";
    if (mapsUrl) {
      actions += `<a class="place-action-btn maps" href="${esc(mapsUrl)}" target="_blank" rel="noopener noreferrer">${UI.maps}</a>`;
    }
    if (klookUrl) {
      actions += `<a class="place-action-btn klook" href="${esc(klookUrl)}" target="_blank" rel="noopener noreferrer sponsored">${UI.klook}</a>`;
    }
    if (IS_SHOPPING) {
      actions += `<button type="button" class="place-action-btn check${checked ? " checked" : ""}" data-check-key="${esc(key)}">${checked ? UI.checkRemove : UI.checkAdd}</button>`;
      const blogHref = martBlogHref(item);
      if (blogHref) {
        actions += `<a class="place-action-btn blog" href="${blogHref}">${EN_ON ? "Read more on our blog" : "블로그에서 자세히 보기"}</a>`;
      }
    }

    return `
<article class="place-card${checked ? " is-checked" : ""}" data-region="${esc(item.region)}" data-category="${esc(item.category)}">
  ${imgSrc ? `<div class="place-card-media"><img src="${esc(imgSrc)}" alt="${esc(name)}" loading="lazy" decoding="async" width="640" height="400" /></div>` : ""}
  <div class="place-card-body">
    <div class="place-card-top">
      <div class="place-badges">
        <span class="place-badge region">${esc(regionLabel(item.region))}</span>
        <span class="place-badge category">${esc(categoryLabel(item.category))}</span>
      </div>
      <h3 class="place-name-ko">${esc(name)}</h3>
      ${showLocal ? `<p class="place-name-local">${esc(nameLocal)}</p>` : ""}
      ${hint ? `<p class="place-location-hint">📍 ${esc(hint)}</p>` : ""}
      ${tip ? `<div class="place-item-tip"><span class="tip-label">${UI.tip}</span><span>${esc(tip)}</span></div>` : ""}
      ${review ? `<p class="place-review">${esc(review)}</p>` : ""}
      ${author ? `<p class="place-author">${UI.author} · ${esc(author)}</p>` : ""}
    </div>
    <div class="place-card-actions">${actions}</div>
    ${window.TBReactions ? window.TBReactions.barHtml(IS_SHOPPING ? "shopping" : "activity", itemId(item)) : ""}
  </div>
</article>`;
  }

  function renderToolbar(list) {
    const heroCnt = document.getElementById("placesTotalCount");
    if (heroCnt) heroCnt.textContent = String(items.length);

    const resultInfo = document.getElementById("placesResultInfo");
    if (resultInfo) {
      const parts = [];
      if (state.region !== "전체") parts.push(regionLabel(state.region));
      if (state.category !== "전체") parts.push(categoryLabel(state.category));
      if (IS_SHOPPING && state.checklistOnly) parts.push(UI.myChecklist);
      const prefix = parts.length ? `${esc(parts.join(" · "))} · ` : "";
      resultInfo.innerHTML = `${prefix}${UI.total(list.length)}`;
    }

    if (IS_SHOPPING) {
      const validChecked = items.filter(x => checklist.has(itemChecklistKey(x))).length;
      const toggleBtn = document.getElementById("checklistOnlyBtn");
      if (toggleBtn) {
        toggleBtn.classList.toggle("active", state.checklistOnly);
        toggleBtn.textContent = UI.checklistOnly(validChecked);
      }
      const fab = document.getElementById("checklistFabBtn");
      const fabCount = document.getElementById("checklistFabCount");
      if (fabCount) fabCount.textContent = String(validChecked);
      if (fab) {
        fab.classList.toggle("has-items", validChecked > 0);
        fab.classList.toggle("active", state.checklistOnly);
      }
      const fabShare = document.getElementById("fabShareBtn");
      if (fabShare) fabShare.style.display = validChecked > 0 ? "inline-flex" : "none";
    }
  }

  function renderGrid() {
    const grid = document.getElementById("placesGrid");
    if (!grid) return;
    const list = filteredItems();
    renderToolbar(list);

    if (list.length === 0) {
      const msg = IS_SHOPPING && state.checklistOnly
        ? UI.emptyChecklist
        : UI.empty;
      const sub = IS_SHOPPING && state.checklistOnly
        ? UI.emptyChecklistSub
        : UI.emptySub;
      grid.innerHTML = `
<div class="places-empty">
  <h3>${msg}</h3>
  <p>${sub}</p>
  <button type="button" class="place-chip active" id="resetFiltersBtn">${UI.showAll}</button>
</div>`;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state = { region: "전체", category: "전체", checklistOnly: false };
          renderAll();
        });
      }
      return;
    }

    grid.innerHTML = list.map(renderCard).join("");
  }

  function renderAll() {
    renderFilters();
    renderGrid();
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Event delegation for filter chips and checklist toggles
  document.addEventListener("click", (e) => {
    const rBtn = e.target.closest("[data-filter-region]");
    if (rBtn) {
      state.region = rBtn.getAttribute("data-filter-region") || "전체";
      renderAll();
      return;
    }
    const cBtn = e.target.closest("[data-filter-category]");
    if (cBtn) {
      state.category = cBtn.getAttribute("data-filter-category") || "전체";
      renderAll();
      return;
    }
    if (IS_SHOPPING) {
      const checkBtn = e.target.closest("[data-check-key]");
      if (checkBtn) {
        const key = checkBtn.getAttribute("data-check-key");
        if (!key) return;
        if (checklist.has(key)) {
          checklist.delete(key);
          toast(UI.removed);
        } else {
          checklist.add(key);
          toast(UI.added);
        }
        saveChecklist(checklist);
        renderGrid();
        return;
      }
    }
  });

  const checklistOnlyBtn = document.getElementById("checklistOnlyBtn");
  if (checklistOnlyBtn) {
    checklistOnlyBtn.addEventListener("click", () => {
      state.checklistOnly = !state.checklistOnly;
      renderGrid();
    });
  }
  // Submission Modal
  const backdrop = document.getElementById("placeModalBackdrop");
  const openBtn = document.getElementById("openSubmitModalBtn");
  const closeBtn = document.getElementById("closeSubmitModalBtn");
  const form = document.getElementById("placeSubmitForm");
  const kindSelect = document.getElementById("subKind");
  const catSelect = document.getElementById("subCategory");
  const msgEl = document.getElementById("subFormMsg");
  const submitBtn = document.getElementById("subSubmitBtn");

  function syncCategoryOptions(kindVal) {
    if (!catSelect) return;
    const opts = CAT_OPTIONS_BY_KIND[kindVal] || CAT_OPTIONS_BY_KIND.activity;
    catSelect.innerHTML = `<option value="">${UI.catPlaceholder}</option>` +
      opts.map(o => `<option value="${esc(o)}">${esc(categoryLabel(o))}</option>`).join("");
  }

  function showFormMsg(text, type) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = "place-form-msg " + type;
  }

  function clearFormMsg() {
    if (!msgEl) return;
    msgEl.textContent = "";
    msgEl.className = "place-form-msg";
  }

  function openModal() {
    if (!backdrop) return;
    clearFormMsg();
    if (kindSelect) {
      kindSelect.value = KIND;
      syncCategoryOptions(KIND);
    }
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    const firstInput = document.getElementById("subName");
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) {
      closeModal();
    }
  });
  if (kindSelect) {
    kindSelect.addEventListener("change", () => syncCategoryOptions(kindSelect.value));
    syncCategoryOptions(KIND);
  }

  let isSubmitting = false;
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      clearFormMsg();

      const kindVal = (kindSelect && kindSelect.value) || KIND;
      const nameVal = (document.getElementById("subName")?.value || "").trim();
      const regionVal = (document.getElementById("subRegion")?.value || "").trim();
      const categoryVal = (catSelect?.value || "").trim();
      const mapsVal = (document.getElementById("subMapsUrl")?.value || "").trim();
      const reviewVal = (document.getElementById("subReview")?.value || "").trim();
      const nickVal = (document.getElementById("subNickname")?.value || "").trim();

      if (!nameVal || !regionVal || !mapsVal || !reviewVal || !nickVal) {
        showFormMsg(UI.required, "error");
        return;
      }
      if (!/^https?:\/\//i.test(mapsVal)) {
        showFormMsg(UI.badUrl, "error");
        return;
      }
      if (typeof sb === "undefined") {
        showFormMsg(UI.noServer, "error");
        return;
      }

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = UI.sending;
      }

      try {
        const { error } = await sb.from("place_submissions").insert({
          kind: kindVal,
          name: nameVal,
          region: regionVal,
          category: categoryVal || null,
          google_maps_url: mapsVal,
          review: reviewVal,
          nickname: nickVal,
          status: "pending",
        });
        if (error) throw error;

        form.reset();
        if (kindSelect) {
          kindSelect.value = KIND;
          syncCategoryOptions(KIND);
        }
        showFormMsg(UI.sent, "success");
        toast(UI.sentToast);
      } catch (err) {
        console.error("place_submissions insert error:", err);
        showFormMsg(UI.sendFail, "error");
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = UI.submitLabel;
        }
      }
    });
  }

  // Live Supabase sync (keeps pre-rendered initial items as instant fallback)
  async function syncFromSupabase() {
    if (typeof sb === "undefined") return;
    try {
      const cols = IS_SHOPPING
        ? "id,name_ko,name_local,region,category,sub_category,item_tip,review,author,location_hint,image_url,google_maps_url,source_date"
        : "id,name_ko,name_local,region,category,sub_category,review,author,location_hint,image_url,google_maps_url,klook_url,source_date";
      const { data, error } = await sb
        .from(TABLE_NAME)
        .select(cols)
        .eq("status", "published")
        .order("id", { ascending: true });
      if (error) throw error;
      if (Array.isArray(data) && data.length > 0) {
        items = data;
        renderAll();
      }
    } catch (err) {
      console.warn("Supabase live sync skipped, keeping pre-rendered data:", err);
    }
  }

  // Checklist view + Kakao share (shopping only)
  function showChecklistOnly() {
    if (!IS_SHOPPING) return;
    state.checklistOnly = true;
    state.region = "전체";
    state.category = "전체";
    renderAll();
    const target = document.querySelector(".places-toolbar") || document.getElementById("placesGrid");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }

  function buildChecklistShareText() {
    const list = checkedItems();
    const lines = [`[${UI.shareTitle(list.length)}]`];
    list.forEach(x => {
      const tip = String(itemField(x, "item_tip") || "").trim();
      const hint = String(itemField(x, "location_hint") || "").trim();
      const detail = [tip, hint].filter(Boolean).join(" / ");
      lines.push(`• ${itemName(x)} (${regionLabel(x.region)})${detail ? " - " + detail : ""}`);
    });
    const ids = list.map(itemId).filter(Boolean);
    lines.push("");
    lines.push(`https://taiwanbite.com/${EN_ON ? "en/" : ""}shopping${ids.length ? "?list=" + ids.join(",") : ""}`);
    return { text: lines.join("\n"), count: list.length };
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  async function shareChecklist() {
    const { text, count } = buildChecklistShareText();
    if (!count) {
      toast(UI.shareEmpty);
      return;
    }
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
      (navigator.maxTouchPoints > 1 && window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    if (isMobile && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: UI.shareTitle(count), text });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(text);
    if (ok) {
      toast(UI.shareCopied);
      clearTimeout(toast._t);
      toast._t = setTimeout(() => {
        const el = document.getElementById("toast");
        if (el) el.classList.remove("show");
      }, 4500);
    } else {
      window.prompt(UI.sharePrompt, text);
    }
  }

  if (IS_SHOPPING) {
    ["checklistFabBtn", "noteChecklistBtn"].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", showChecklistOnly);
    });
    ["checklistShareBtn", "noteShareBtn", "fabShareBtn"].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", shareChecklist);
    });
  }

  // Boot
  items = parseInitialData();
  const sharedApplied = applySharedList();
  renderAll();
  if (sharedApplied) {
    toast(UI.sharedLoaded(checkedItems().length));
    setTimeout(showChecklistOnly, 300);
  }
  syncFromSupabase().then(() => {
    if (!sharedListApplied && applySharedList()) {
      renderAll();
      toast(UI.sharedLoaded(checkedItems().length));
    }
  });
})();

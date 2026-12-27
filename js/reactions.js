/* =========================================================================
   taiwanbite.com 방문객 원클릭 반응 버튼 (가봤어요 / 가고싶어요 / 강추)
   - 로그인 없이 브라우저별 localStorage(tb_reactions_v1)에 누른 상태를 저장
   - 반응 수는 Supabase public.place_reactions 를 페이지당 GET 1번으로 한꺼번에 읽고,
     변경은 toggle_place_reaction RPC 로만 반영 (실패하면 화면·저장 상태를 되돌림)
   - 맛집 지도 팝업(spot), /activity 카드(activity), /shopping 카드(shopping)
   - 관광지 노란 별 팝업·관광지 안내 카드(attraction): id는 js/attractions.js의 슬러그(예: taipei-101)
   ========================================================================= */
(function () {
  if (window.TBReactions) return;

  const STORE_KEY = "tb_reactions_v1";
  const TYPES = ["visited", "wishlist", "recommended"];
  const TARGETS = ["spot", "activity", "shopping", "attraction"];
  // 맛집·액티비티·쇼핑은 숫자 id, 관광지는 영문 슬러그 id
  function validId(type, id) {
    id = String(id == null ? "" : id);
    return type === "attraction" ? /^[a-z0-9][a-z0-9-]{0,79}$/.test(id) : /^[0-9]{1,18}$/.test(id);
  }
  const ICONS = { visited: "✓", wishlist: "♡", recommended: "👍" };
  const LABELS = {
    ko: { visited: "가봤어요", wishlist: "가고싶어요", recommended: "강추" },
    en: { visited: "Been here", wishlist: "Want to go", recommended: "Must-try" },
    ja: { visited: "行った", wishlist: "行きたい", recommended: "おすすめ" },
    zh: { visited: "去過", wishlist: "想去", recommended: "激推" },
  };

  const counts = new Map(); // "type:id" -> { visited, wishlist, recommended }
  const pending = new Set(); // 요청 중인 "type:id:reaction"
  let mine = loadMine();

  function loadMine() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveMine() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(mine)); } catch {}
  }

  function lang() {
    let l = "";
    try { l = typeof getLang === "function" ? String(getLang() || "") : ""; } catch {}
    if (!l) l = document.documentElement.lang || "ko";
    l = l.toLowerCase();
    if (l.startsWith("en")) return "en";
    if (l.startsWith("ja")) return "ja";
    if (l.startsWith("zh")) return "zh";
    return "ko";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function keyOf(type, id) { return type + ":" + id; }

  function countOf(type, id, reaction) {
    const c = counts.get(keyOf(type, id));
    return c ? (c[reaction] || 0) : 0;
  }

  function setCount(type, id, reaction, value) {
    const k = keyOf(type, id);
    const c = counts.get(k) || { visited: 0, wishlist: 0, recommended: 0 };
    c[reaction] = Math.max(0, value | 0);
    counts.set(k, c);
  }

  function isMine(type, id, reaction) {
    return !!mine[keyOf(type, id) + ":" + reaction];
  }

  function buttonInner(type, id, reaction) {
    const n = countOf(type, id, reaction);
    const label = LABELS[lang()][reaction];
    return '<span class="tb-react-ico" aria-hidden="true">' + ICONS[reaction] + '</span>' +
      '<span class="tb-react-label">' + esc(label) + '</span>' +
      (n > 0 ? '<span class="tb-react-count">' + n + '</span>' : '');
  }

  function barHtml(type, id) {
    type = String(type || "");
    id = String(id == null ? "" : id).trim();
    if (!TARGETS.includes(type) || !validId(type, id)) return "";
    const l = lang();
    return '<div class="tb-reactions tb-reactions-' + type + '" data-tb-type="' + type + '" data-tb-id="' + esc(id) + '" role="group">' +
      TYPES.map(r => {
        const on = isMine(type, id, r);
        const label = LABELS[l][r];
        return '<button type="button" class="tb-react-btn' + (on ? " is-on" : "") + '" data-tb-reaction="' + r +
          '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(label) + '">' + buttonInner(type, id, r) + '</button>';
      }).join("") +
      '</div>';
  }

  function refreshButton(btn) {
    const bar = btn.closest(".tb-reactions");
    if (!bar) return;
    const type = bar.getAttribute("data-tb-type");
    const id = bar.getAttribute("data-tb-id");
    const r = btn.getAttribute("data-tb-reaction");
    const on = isMine(type, id, r);
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", LABELS[lang()][r]);
    btn.innerHTML = buttonInner(type, id, r);
  }

  function refreshAll() {
    document.querySelectorAll(".tb-react-btn").forEach(refreshButton);
  }

  function refreshKey(type, id, reaction) {
    document.querySelectorAll('.tb-reactions[data-tb-type="' + type + '"][data-tb-id="' + id + '"] .tb-react-btn[data-tb-reaction="' + reaction + '"]').forEach(refreshButton);
  }

  async function loadCounts() {
    if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_ANON_KEY === "undefined") return;
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/place_reactions?select=target_type,target_id,reaction_type,count", {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const rows = await res.json();
      if (!Array.isArray(rows)) return;
      rows.forEach(row => {
        if (!row || !TARGETS.includes(row.target_type) || !TYPES.includes(row.reaction_type)) return;
        const k = keyOf(row.target_type, row.target_id);
        // 요청 중인 반응은 낙관적 화면 값을 유지한다
        if (pending.has(k + ":" + row.reaction_type)) return;
        setCount(row.target_type, String(row.target_id), row.reaction_type, Number(row.count) || 0);
      });
      refreshAll();
    } catch (err) {
      console.warn("reaction counts skipped:", err);
    }
  }

  async function toggle(btn) {
    const bar = btn.closest(".tb-reactions");
    if (!bar) return;
    const type = bar.getAttribute("data-tb-type");
    const id = bar.getAttribute("data-tb-id");
    const reaction = btn.getAttribute("data-tb-reaction");
    if (!TARGETS.includes(type) || !TYPES.includes(reaction) || !validId(type, id)) return;
    const pk = keyOf(type, id) + ":" + reaction;
    if (pending.has(pk)) return;

    const wasOn = isMine(type, id, reaction);
    const delta = wasOn ? -1 : 1;
    const before = countOf(type, id, reaction);

    // 낙관적 업데이트
    if (wasOn) delete mine[pk]; else mine[pk] = 1;
    saveMine();
    setCount(type, id, reaction, before + delta);
    refreshKey(type, id, reaction);
    const activeBtn = document.querySelector('.tb-reactions[data-tb-type="' + type + '"][data-tb-id="' + id + '"] .tb-react-btn[data-tb-reaction="' + reaction + '"]');
    if (activeBtn && !wasOn) {
      activeBtn.classList.remove("tb-pop");
      void activeBtn.offsetWidth;
      activeBtn.classList.add("tb-pop");
    }

    pending.add(pk);
    let ok = false;
    let serverCount = null;
    try {
      if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_ANON_KEY === "undefined") throw new Error("no supabase config");
      const res = await fetch(SUPABASE_URL + "/rest/v1/rpc/toggle_place_reaction", {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ p_target_type: type, p_target_id: id, p_reaction_type: reaction, p_delta: delta }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (typeof data === "number") serverCount = data;
      ok = true;
    } catch (err) {
      console.warn("reaction update failed:", err);
    } finally {
      pending.delete(pk);
    }

    if (ok) {
      if (serverCount != null) setCount(type, id, reaction, serverCount);
    } else {
      // 되돌리기
      if (wasOn) mine[pk] = 1; else delete mine[pk];
      saveMine();
      setCount(type, id, reaction, before);
    }
    refreshKey(type, id, reaction);
  }

  document.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest(".tb-react-btn") : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    toggle(btn);
  });

  // 지도 팝업 안에서 누른 동작이 지도 드래그/닫기로 번지지 않게 막는다
  ["mousedown", "touchstart", "dblclick", "pointerdown"].forEach(evt => {
    document.addEventListener(evt, (e) => {
      if (e.target && e.target.closest && e.target.closest(".tb-reactions")) e.stopPropagation();
    }, { passive: true });
  });

  document.addEventListener("tfm:langchange", refreshAll);

  window.TBReactions = { barHtml, refreshAll, reload: loadCounts };

  loadCounts();
})();

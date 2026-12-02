/* 예약게시판 관리자 — 두부골프 관리자 페이지(golf/js/admin.js)와 같은 방식.
   비밀번호는 코드에 없고, 서버(edge function taiwanbite-admin)의 ADMIN_PASSWORD 시크릿으로만 확인한다.
   입력한 비밀번호는 이 탭의 sessionStorage 에만 보관되고(탭을 닫으면 사라짐) 요청마다 서버가 다시 확인한다.
   답변을 저장하면: 저장 → 상태 '답변완료' → 신청자에게 메일 + 관리자(doobootour@gmail.com)에게 사본(BCC). */
const AD_FN_URL = "https://arjwkdbwzcxbffahopvs.supabase.co/functions/v1/taiwanbite-admin";
const AD_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFyandrZGJ3emN4YmZmYWhvcHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4OTM3MDcsImV4cCI6MjA5ODQ2OTcwN30.SiZlnjW5H3ATduqAUcnxeJXRN9VPLKBdR9oO9Z9udHI";
(function () {
  const SESSION_KEY = "taiwanbite_admin_pw";
  let all = [];
  let filter = "all";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const escLines = (s) => esc(s).replace(/\r\n|\r|\n/g, "<br>");
  const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  const fmtDate = (d) => { const t = new Date(d + "T00:00:00"); return `${d} (${DAYS[t.getDay()]})`; };
  const fmtDateTime = (d) => new Date(d).toLocaleString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

  async function callAdmin(body) {
    let res;
    try {
      res = await fetch(AD_FN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${AD_ANON_KEY}`, apikey: AD_ANON_KEY },
        body: JSON.stringify(body),
      });
    } catch (_) { throw new Error("network"); }
    let json = {};
    try { json = await res.json(); } catch (_) { /* ignore */ }
    if (!res.ok) { const e = new Error(json.error || "요청 실패"); e.status = res.status; throw e; }
    return json;
  }
  const getPassword = () => sessionStorage.getItem(SESSION_KEY);

  async function tryLogin(password) {
    const errEl = $("login-error");
    errEl.textContent = "";
    try {
      const { requests } = await callAdmin({ password, action: "list" });
      sessionStorage.setItem(SESSION_KEY, password);
      showPanel(requests);
    } catch (e) {
      errEl.textContent = e.status === 429 ? "시도가 너무 많아요. 15분 뒤에 다시 해 주세요."
        : e.status === 401 ? "비밀번호가 올바르지 않아요." : "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.";
    }
  }

  function showPanel(requests) {
    $("login-view").classList.add("hidden");
    $("panel-view").classList.remove("hidden");
    if (requests) { all = requests; render(); } else loadList();
  }

  async function loadList() {
    const listEl = $("admin-list");
    listEl.innerHTML = '<div class="ad-empty">불러오는 중...</div>';
    try {
      const { requests } = await callAdmin({ password: getPassword(), action: "list" });
      all = requests; render();
    } catch (e) {
      if (e.status === 401) { sessionStorage.removeItem(SESSION_KEY); location.reload(); return; }
      listEl.innerHTML = `<div class="ad-empty">목록을 불러오지 못했어요: ${esc(e.message)}</div>`;
    }
  }

  function renderTabs() {
    const pending = all.filter((r) => r.status !== "answered").length;
    const tabs = [["all", `전체 ${all.length}`], ["pending", `접수 ${pending}`], ["answered", `답변완료 ${all.length - pending}`]];
    $("ad-tabs").innerHTML = tabs.map(([k, t]) => `<button data-f="${k}" class="${filter === k ? "on" : ""}">${t}</button>`).join("");
    $("ad-tabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.f; render(); }));
  }

  function render() {
    renderTabs();
    const listEl = $("admin-list");
    const rows = all.filter((r) => filter === "all" || (filter === "answered") === (r.status === "answered"));
    if (!rows.length) { listEl.innerHTML = '<div class="ad-empty">해당하는 신청이 없어요.</div>'; return; }
    listEl.innerHTML = rows.map((r) => {
      const answered = r.status === "answered";
      const people = (r.adults || 0) + (r.children || 0);
      const thread = (r.taiwanbite_reservation_replies || []).slice()
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .map((m) => `<div class="ad-msg ${m.author === "customer" ? "cust" : ""}"><span class="lb">${m.author === "customer" ? "고객 추가 문의" : "내 답변"} · ${fmtDateTime(m.created_at)}</span>${escLines(m.message)}</div>`).join("");
      const times = `1순위 ${esc(r.time_first)}${r.time_second ? ` / 2순위 ${esc(r.time_second)}` : ""}`;
      return `
      <div class="ad-item" data-id="${esc(r.id)}">
        <div class="ad-head">
          <div>
            <div class="ad-title">${esc(r.restaurant_name)}</div>
            <div class="ad-sub">${fmtDate(r.preferred_date)} · ${times} · ${people}명 (성인 ${r.adults || 0}${r.children ? ` · 아동 ${r.children}` : ""})</div>
          </div>
          <span class="ad-pill ${answered ? "answered" : "pending"}">${answered ? "답변완료" : "접수"}</span>
        </div>
        <div class="ad-grid">
          <div><span class="k">영문 이름</span><span class="v">${esc(r.booker_name_en)}</span></div>
          <div><span class="k">이메일</span><span class="v">${esc(r.email)}</span></div>
          <div><span class="k">연락처</span><span class="v">${esc(r.contact || "-")}</span></div>
          <div><span class="k">접수일시</span><span class="v">${fmtDateTime(r.created_at)}</span></div>
        </div>
        ${r.branch_or_map ? `<div class="ad-note"><b>지점/지도:</b> ${escLines(r.branch_or_map)}</div>` : ""}
        ${r.if_unavailable ? `<div class="ad-note"><b>자리가 없을 때:</b> ${escLines(r.if_unavailable)}</div>` : ""}
        ${r.requests ? `<div class="ad-note"><b>요청사항:</b> ${escLines(r.requests)}</div>` : ""}
        ${thread}
        <div>
          <textarea class="reply-input" placeholder="답변을 입력하세요 (예약 가능 여부, 안내 등)" maxlength="5000"></textarea>
          <div style="margin-top:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <button class="ad-btn primary" data-reply-btn>답변 등록</button>
            <span class="ad-hint">등록하면 신청자 이메일과 내 이메일(doobootour)로 답변이 발송돼요.</span>
          </div>
        </div>
      </div>`;
    }).join("");

    listEl.querySelectorAll("[data-reply-btn]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const item = btn.closest(".ad-item");
        const message = item.querySelector(".reply-input").value.trim();
        if (!message) return;
        if (!confirm("이 답변을 저장하고 신청자에게 이메일로 보낼까요?")) return;
        btn.disabled = true; btn.textContent = "등록 중...";
        try {
          const r = await callAdmin({ password: getPassword(), action: "reply", request_id: item.dataset.id, message });
          if (!r.mailed) alert("답변은 저장했지만 이메일은 발송되지 않았어요. 신청자 이메일 주소를 확인해 주세요.");
          await loadList();
        } catch (e) {
          alert("답변 등록 실패: " + e.message);
          btn.disabled = false; btn.textContent = "답변 등록";
        }
      });
    });
  }

  $("login-form").addEventListener("submit", (e) => { e.preventDefault(); tryLogin($("login-password").value); });
  $("logout-btn").addEventListener("click", () => { sessionStorage.removeItem(SESSION_KEY); location.reload(); });
  $("refresh-btn").addEventListener("click", loadList);
  if (getPassword()) showPanel();
})();

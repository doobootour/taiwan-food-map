// ===================== Toast (여러 페이지 공용) =====================
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ===================== Render: regions =====================
function guideHref(kind, id) {
  const path = (location.pathname || "/").replace(/\/+$/, "") || "/";
  const english = path === "/en" || path.startsWith("/en/");
  return english ? `/en/${kind}-${id}` : `${kind}-${id}`;
}

const regionGrid = document.getElementById("regionGrid");
function renderRegionGrid() {
  if (!regionGrid) return;
  const lang = getLang();
  regionGrid.innerHTML = REGIONS.map((r, i) => `
    <a class="region-card reveal" style="--i:${i}" href="${guideHref("region", r.id)}">
      <img src="${r.image}" alt="${lang === "en" ? r.en : r.ko}" loading="lazy" />
      <span class="tag">${lang === "en" ? r.tagEn : r.tagKo}</span>
      <div class="info">
        <div class="name">${lang === "en" ? r.en : r.ko}</div>
        <div class="sub">${lang === "en" ? r.subEn : r.subKo}</div>
      </div>
    </a>
  `).join("");
}
renderRegionGrid();

// ===================== Render: category links (SEO 카테고리 페이지로 이동) =====================
const categoryLinkRow = document.getElementById("categoryLinkRow");
const categoryLinksBox = categoryLinkRow && categoryLinkRow.closest(".category-links");
function renderCategoryLinks() {
  if (!categoryLinkRow) return;
  const lang = getLang();
  categoryLinkRow.classList.remove("expanded");
  const { chips, button } = homeCategoryChipParts(lang, c => guideHref("category", c.id));
  categoryLinkRow.innerHTML = chips;
  const existing = categoryLinksBox && categoryLinksBox.querySelector(":scope > .category-more-btn");
  if (button) {
    const tmp = document.createElement("div");
    tmp.innerHTML = button.trim();
    const next = tmp.firstElementChild;
    if (existing) existing.replaceWith(next);
    else categoryLinkRow.insertAdjacentElement("afterend", next);
  } else if (existing) {
    existing.remove();
  }
}
// '더 보기' / 'More' — 나머지 카테고리 칩 펼치기·접기 (빌드 시 구운 마크업에도 그대로 동작).
// 버튼은 그리드 밖(아래 줄)에 두므로 부모 .category-links에서 클릭을 듣는다.
if (categoryLinksBox) {
  categoryLinksBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".category-more-btn");
    if (!btn || !categoryLinksBox.contains(btn)) return;
    const open = categoryLinkRow.classList.toggle("expanded");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? btn.dataset.less : btn.dataset.more;
  });
}
renderCategoryLinks();

// ===================== Hero stat: 등록된 맛집 총 개수 =====================
function animateHeroStatCount(el, to, duration = 1100) {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || to <= 0) { el.textContent = to.toLocaleString(); return; }
  el.textContent = (0).toLocaleString();
  const startTime = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = (progress < 1 ? Math.round(to * eased) : to).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
async function loadHeroStatCount() {
  const el = document.getElementById("heroStatCount");
  if (!el || typeof sb === "undefined") return;
  const { count, error } = await sb.from("eats").select("*", { count: "exact", head: true });
  if (error || count == null) return;
  animateHeroStatCount(el, count);
}
loadHeroStatCount();

// ===================== Recent contributors banner =====================
function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

// Prefer an original saved link that identifies a place (shortlink, /place/,
// query_place_id, ftid, or cid). Generic name-search without place identity
// falls back to coordinate navigation only (위치 보기) — never a name query.
function isAllowedGoogleMapsHttpsUrl(link) {
  if (typeof link !== "string") return false;
  const trimmed = link.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return false;
    if (url.hostname === "maps.app.goo.gl") return true;
    if (url.hostname === "goo.gl" && url.pathname.startsWith("/maps")) return true;
    if (["www.google.com", "google.com", "maps.google.com"].includes(url.hostname) && url.pathname.startsWith("/maps")) return true;
    return false;
  } catch (_) {
    return false;
  }
}
function hasPlaceIdentity(link) {
  if (!isAllowedGoogleMapsHttpsUrl(link)) return false;
  try {
    const url = new URL(link.trim());
    if (url.hostname === "maps.app.goo.gl" || url.hostname === "goo.gl") return true;
    if (url.pathname.includes("/place")) return true;
    if (url.searchParams.get("query_place_id")) return true;
    if (url.searchParams.get("ftid")) return true;
    if (url.searchParams.get("cid")) return true;
    if (/!1s0x[0-9a-f]+:0x[0-9a-f]+/i.test(url.href)) return true;
    return false;
  } catch (_) {
    return false;
  }
}
function isCoordinateOnlyMapsUrl(link) {
  if (!isAllowedGoogleMapsHttpsUrl(link) || hasPlaceIdentity(link)) return false;
  try {
    const url = new URL(link.trim());
    const q = (url.searchParams.get("query") || url.searchParams.get("q") || "").trim();
    if (/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(q)) return true;
    if (url.pathname.startsWith("/maps/search/")) {
      const pathQuery = decodeURIComponent(url.pathname.slice("/maps/search/".length));
      if (/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(pathQuery.split("@")[0].trim())) return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}
function hasExactPlaceLink(spot) {
  const link = typeof spot?.link === "string" ? spot.link.trim() : "";
  return hasPlaceIdentity(link);
}

// Publication gate (structural only — not semantic business/branch proof).
function mapsPublicationBlockReason(link) {
  if (link == null || String(link).trim() === "") return "missing_link";
  const trimmed = String(link).trim();
  if (!isAllowedGoogleMapsHttpsUrl(trimmed)) return "malformed_or_disallowed_url";
  if (hasPlaceIdentity(trimmed)) return null;
  if (isCoordinateOnlyMapsUrl(trimmed)) return "coordinate_only";
  // generic name-search or other non-identity maps URL
  try {
    const url = new URL(trimmed);
    const q = (url.searchParams.get("query") || url.searchParams.get("q") || "").trim();
    if (q && !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(q)) return "generic_name_search";
    if (url.pathname.startsWith("/maps/search/")) {
      const pathQuery = decodeURIComponent(url.pathname.slice("/maps/search/".length)).split("@")[0].trim();
      if (pathQuery && !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(pathQuery)) return "generic_name_search";
    }
  } catch (_) {}
  return "unsupported_maps_url";
}
function canPublishWithMapsLink(link) {
  return mapsPublicationBlockReason(link) == null;
}
function pendingExactMapsHiddenReason(link) {
  return "pending_exact_maps_link:" + (mapsPublicationBlockReason(link) || "unsupported_maps_url");
}

function coordinateFallbackUrl(lat, lng) {
  if (lat == null || lng == null || lat === "" || lng === "") return "";
  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return "";
  return `https://www.google.com/maps/search/?api=1&query=${la},${ln}`;
}
function escapeMapsHref(url) {
  return String(url)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
function googleMapsUrl(spot, fallbackLabel) {
  const link = typeof spot?.link === "string" ? spot.link.trim() : "";
  let url = "";
  if (hasPlaceIdentity(link)) url = link;
  else if (isCoordinateOnlyMapsUrl(link)) url = link;
  else url = coordinateFallbackUrl(spot?.lat, spot?.lng);
  return url ? escapeMapsHref(url) : "";
}
function googleMapsLinkLabel(spot, lang) {
  const useEn = lang === "en" || (!lang && typeof getLang === "function" && getLang() === "en");
  if (hasExactPlaceLink(spot)) return useEn ? "View on Google Maps" : "구글맵에서 보기";
  return useEn ? "View location" : "위치 보기";
}

// Mask a cafe poster ID for the ticker: first 3 characters + ***.
// The database trigger also stores poster_id already masked, so this is idempotent.
function maskPosterId(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return [...trimmed].slice(0, 3).join("") + "***";
}
function josaEulReul(word) {
  if (!word) return "를";
  const c = word.charCodeAt(word.length - 1);
  return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? "을" : "를";
}
function regionLabel(id, lang) {
  const r = (typeof REGIONS !== "undefined" ? REGIONS : []).find(x => x.id === id);
  return r ? (lang === "en" ? r.en : r.ko) : (id || "");
}
function categoryLabel(id, lang) {
  const c = (typeof CATEGORIES !== "undefined" ? CATEGORIES : []).find(x => x.id === id);
  return c ? (lang === "en" ? c.en : c.ko) : (id || "");
}

// Show the worldmatjip-style rotating ticker when at least 5 places have a real
// poster_id (Naver cafe ID). Until then, do not invent IDs — fall back to
// "최근 등록된 맛집" lines so the bar still shows that new spots are being added.
const POSTER_ID_BANNER_MIN = 5;

function startBannerRotation(msgsEl) {
  const ms = [...msgsEl.children];
  if (ms.length < 2) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let k = 0;
  setInterval(() => {
    ms[k].classList.remove("on");
    ms[k].classList.add("off");
    const pk = k;
    setTimeout(() => ms[pk].classList.remove("off"), 700);
    k = (k + 1) % ms.length;
    ms[k].classList.add("on");
  }, 3500);
}

function showRecentBanner(banner, msgsEl, html) {
  if (!html) return;
  msgsEl.innerHTML = html;
  banner.hidden = false;
  banner.style.display = "flex";
  startBannerRotation(msgsEl);
}

function sharerMessage(row, i, lang) {
  const who = escapeHtml(maskPosterId(row.poster_id));
  const region = escapeHtml(regionLabel(row.region, lang));
  const cat = escapeHtml(categoryLabel(row.category, lang));
  const on = i ? "" : "on";
  if (lang === "en") {
    return `<div class="rb-msg ${on}"><b>${who}</b> found a ${region} ${cat} spot! 🎉</div>`;
  }
  const place = `${region} ${cat} 맛집`.trim();
  return `<div class="rb-msg ${on}"><b>${who}</b> 님이 ${place}${josaEulReul(place)} 발견했어요! 🎉</div>`;
}

function recentPlaceMessage(row, i, lang) {
  const region = escapeHtml(regionLabel(row.region, lang));
  const cat = escapeHtml(categoryLabel(row.category, lang));
  const name = escapeHtml(row.name || "");
  const on = i ? "" : "on";
  if (lang === "en") {
    return `<div class="rb-msg ${on}">Recently added: ${region} ${cat} · ${name}</div>`;
  }
  return `<div class="rb-msg ${on}">최근 등록된 맛집 — ${region} ${cat} ${name}</div>`;
}

async function loadRecentContributors() {
  const banner = document.getElementById("recentBanner");
  const msgsEl = document.getElementById("recentBannerMsgs");
  if (!banner || !msgsEl || typeof sb === "undefined") return;
  const lang = getLang();

  let sharers = [];
  const { data: posterRows, error: posterErr } = await sb
    .from("eats")
    .select("poster_id, name, category, region, created_at")
    .not("poster_id", "is", null)
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(15);
  if (!posterErr && posterRows) {
    sharers = posterRows.filter(s => maskPosterId(s.poster_id));
  }

  if (sharers.length >= POSTER_ID_BANNER_MIN) {
    showRecentBanner(banner, msgsEl, sharers.map((s, i) => sharerMessage(s, i, lang)).join(""));
    return;
  }

  const { data: recent, error } = await sb
    .from("eats")
    .select("name, category, region, created_at")
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(15);
  if (error || !recent || !recent.length) return;
  showRecentBanner(banner, msgsEl, recent.map((s, i) => recentPlaceMessage(s, i, lang)).join(""));
}
loadRecentContributors();

// ===================== Header scroll state =====================
const header = document.getElementById("site-header");
if (header) {
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// ===================== Language switching =====================
function syncLangUI(lang) {
  document.querySelectorAll(".lang-menu button, .lang-menu a[data-lang], .footer-lang-btn, .lang-opt").forEach(b => {
    b.classList.toggle("active", b.dataset.lang === lang);
  });
  const langBtn = document.getElementById("langBtn");
  if (langBtn) langBtn.textContent = lang.toUpperCase() + " ▾";
}
syncLangUI(getLang());

// Home, region, and category pairs: real links, query string kept.
// Click handler below stores tfm_lang without stopping navigation.
(function wirePairedLangLinks() {
  const path = (location.pathname || "/").replace(/\/+$/, "") || "/";
  let koHref = null;
  let enHref = null;
  if (path === "/" || path === "/en") {
    koHref = "/";
    enHref = "/en";
  } else {
    const match = path.match(/^\/(?:en\/)?((?:region|category)-[a-z0-9_]+)$/);
    if (!match) return;
    koHref = "/" + match[1];
    enHref = "/en/" + match[1];
  }
  const search = location.search || "";
  document.querySelectorAll("a[data-lang]").forEach(a => {
    a.href = (a.dataset.lang === "en" ? enHref : koHref) + search;
  });
})();

const langBtn = document.getElementById("langBtn");
const langMenu = document.getElementById("langMenu");
if (langBtn && langMenu) {
  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    langMenu.classList.toggle("open");
  });
  document.addEventListener("click", () => langMenu.classList.remove("open"));
}
document.querySelectorAll(".lang-menu button, .lang-menu a[data-lang], .footer-lang-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.tagName === "A" && btn.getAttribute("href")) {
      localStorage.setItem("tfm_lang", btn.dataset.lang);
      if (langMenu) langMenu.classList.remove("open");
      return;
    }
    setLang(btn.dataset.lang);
    if (langMenu) langMenu.classList.remove("open");
  });
});
document.addEventListener("tfm:langchange", (e) => {
  syncLangUI(e.detail.lang);
  renderRegionGrid();
  renderCategoryLinks();
  registerReveal(document);
});

// ===================== Mobile nav toggle =====================
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("site-nav");
if (menuToggle && siteNav) {
  const closeMenu = () => {
    siteNav.classList.remove("mobile-open");
    menuToggle.classList.remove("open");
  };
  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    siteNav.classList.toggle("mobile-open");
    menuToggle.classList.toggle("open");
  });
  siteNav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("click", (e) => {
    if (!siteNav.contains(e.target) && e.target !== menuToggle) closeMenu();
  });
}

// ===================== Scroll reveal =====================
// .reveal 요소를 옵저버에 등록. 페이지 로드 시 존재하는 요소는 자동으로 등록되고,
// region.js 등에서 나중에 동적으로 삽입한 .reveal 요소는 registerReveal()을 직접 호출해서 등록한다.
const revealIO = ("IntersectionObserver" in window)
  ? new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

function registerReveal(root = document) {
  const els = root.querySelectorAll ? root.querySelectorAll(".reveal") : [];
  els.forEach(el => {
    if (el.classList.contains("in")) return;
    if (revealIO) revealIO.observe(el);
    else el.classList.add("in");
  });
}
window.registerReveal = registerReveal;

registerReveal(document);

// ===================== 내 위치 핀 (홈·지역·카테고리 지도 + 전체 지도 공용) =====================
// '내 주변 맛집 찾기'를 눌러 위치를 받으면, 맛집 핀(갈색 물방울)과 확실히 구분되는 파란 핀 + 퍼지는 파란 점을
// 현재 위치에 꽂고 "내 위치" 라벨을 붙인다. 지도마다 하나만 두고, 다시 누르면 같은 핀을 새 위치로 옮긴다.
const myLocationLayers = new Map(); // map -> { marker, circle }

function myLocationLabel() {
  return typeof t === "function" ? t("my_location") : "내 위치";
}

function myLocationIcon() {
  const html = `
    <div class="my-loc">
      <span class="my-loc-label">${escapeHtml(myLocationLabel())}</span>
      <span class="my-loc-pulse"></span>
      <svg class="my-loc-pin" viewBox="0 0 32 42" width="32" height="42" aria-hidden="true">
        <path d="M16 1C8 1 2 7 2 15c0 10.5 14 26 14 26s14-15.5 14-26C30 7 24 1 16 1z" fill="#1a73e8" stroke="#fff" stroke-width="2.5"/>
        <circle cx="16" cy="15" r="5.5" fill="#fff"/>
      </svg>
    </div>`;
  return L.divIcon({ html, className: "my-loc-wrap", iconSize: [32, 42], iconAnchor: [16, 41] });
}

function showMyLocation(map, lat, lng, accuracy) {
  if (!map || typeof L === "undefined") return;
  const latlng = L.latLng(lat, lng);
  let entry = myLocationLayers.get(map);
  if (entry) {
    entry.marker.setLatLng(latlng).setIcon(myLocationIcon());
  } else {
    const marker = L.marker(latlng, {
      icon: myLocationIcon(),
      zIndexOffset: 1000,
      interactive: false,
      keyboard: false,
      title: myLocationLabel(),
      alt: myLocationLabel(),
    }).addTo(map);
    entry = { marker, circle: null };
    myLocationLayers.set(map, entry);
  }
  // 위치 정확도 반경: 너무 작거나(실내 GPS 오차 수준) 너무 크면 그리지 않는다
  const radius = Number(accuracy);
  const showCircle = Number.isFinite(radius) && radius >= 30 && radius <= 3000;
  if (showCircle) {
    if (entry.circle) entry.circle.setLatLng(latlng).setRadius(radius);
    else entry.circle = L.circle(latlng, {
      radius, interactive: false,
      color: "#1a73e8", weight: 1, opacity: 0.35,
      fillColor: "#1a73e8", fillOpacity: 0.08,
    }).addTo(map);
  } else if (entry.circle) {
    map.removeLayer(entry.circle);
    entry.circle = null;
  }
}

document.addEventListener("tfm:langchange", () => {
  myLocationLayers.forEach(entry => entry.marker.setIcon(myLocationIcon()));
});

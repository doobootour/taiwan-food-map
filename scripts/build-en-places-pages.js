// Builds en/activity.html, en/shopping.html and en/map.html from the Korean pages.
// Re-run after editing activity.html / shopping.html / map.html so the English pages stay in sync.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const shell = require("./lib/en-shell");

const root = path.join(__dirname, "..");
const SITE = "https://taiwanbite.com";

function loadPlacesEn() {
  const code = fs.readFileSync(path.join(root, "js/places-en.js"), "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.TB_PLACES_EN;
}
const EN = loadPlacesEn();

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function maskAuthor(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return "";
  const chars = Array.from(s);
  if (/[\uac00-\ud7a3\u3131-\u314e\u314f-\u3163]/.test(s)) return chars.length <= 1 ? s : chars[0] + "*".repeat(chars.length - 1);
  if (/\*{2,}$/.test(s)) return s;
  if (chars.length >= 4) return chars.slice(0, 3).join("") + "***";
  if (chars.length >= 2) return chars.slice(0, 1).join("") + "***";
  return "*";
}

const EN_NAV = active => {
  const items = [
    ["home", "/en", "nav_home", "Home"],
    ["map", "/en/map", "nav_map", "Food Map"],
    ["activity", "/en/activity", "nav_activity", "Activities"],
    ["shopping", "/en/shopping", "nav_shopping", "Shopping"],
    ["blog", "/en/blog", "nav_blog", "Blog"],
  ];
  return `<nav id="site-nav">\n${items.map(([id, href, key, label]) => `      <a href="${href}"${id === active ? ' class="active"' : ""} data-i18n="${key}">${label}</a>`).join("\n")}\n    </nav>`;
};

function commonEnglish(html, kind) {
  let out = html.replace('<html lang="ko">', '<html lang="en">');
  out = out.replace(/<nav id="site-nav">[\s\S]*?<\/nav>/, EN_NAV(kind));
  out = shell.applyLangSwitcher(out, `/${kind}`, `/en/${kind}`, "en");
  out = shell.bakeEnglishCopy(out, shell.loadEnglishDict());
  out = out.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}/en/${kind}" />`);
  out = shell.ensureHreflang(out, `${SITE}/${kind}`, `${SITE}/en/${kind}`);
  out = out.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE}/en/${kind}" />`);
  out = out.replace('<meta property="og:locale" content="ko_KR" />', '<meta property="og:locale" content="en_US" />');
  // Footer explore links
  out = out.replace(/href="\/#categories"/g, 'href="/en#categories"').replace(/href="\/#regions"/g, 'href="/en#regions"');
  out = out.replace(/<a href="\/" class="brand">/g, '<a href="/en" class="brand">');
  out = out.replace(/<li><a href="\/activity">체험\/액티비티<\/a><\/li>/g, '<li><a href="/en/activity">Activities</a></li>');
  out = out.replace(/<li><a href="\/shopping">쇼핑리스트<\/a><\/li>/g, '<li><a href="/en/shopping">Shopping</a></li>');
  out = out.replace(/href="\/blog"/g, 'href="/en/blog"');
  out = out.replace(/href="\/map(\?add=1)?"/g, 'href="/en/map$1"');
  // Explore footer: Food Map + Activities + Shopping, no Korean-only reservation links; Add a Spot -> /en/map.
  out = shell.normalizeEnglishFooter(out);

  return shell.rootAbsoluteLocalAssets(out);
}

function setMeta(out, title, desc) {
  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  out = out.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(desc)}" />`);
  out = out.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`);
  out = out.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(desc)}" />`);
  return out;
}

function renderCard(item, kind) {
  const isShopping = kind === "shopping";
  const tr = (EN.items[kind] || {})[String(item.id)] || {};
  const name = tr.name || item.name_ko;
  const region = EN.regions[item.region] || item.region;
  const category = EN.categories[item.category] || item.category;
  const hint = String(tr.hint || item.location_hint || "").trim();
  const tip = isShopping ? String(tr.tip || item.item_tip || "").trim() : "";
  const review = String(tr.review || item.review || "").trim();
  const nameLocal = String(item.name_local || "").trim();
  const showLocal = nameLocal && nameLocal !== item.name_ko;
  const author = maskAuthor(item.author);
  const img = String(item.image_url || "").trim();
  const maps = String(item.google_maps_url || "").trim();
  const klook = !isShopping ? String(item.klook_url || "").trim() : "";
  let actions = "";
  if (/^https?:/.test(maps)) actions += `<a class="place-action-btn maps" href="${esc(maps)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>`;
  if (/^https?:/.test(klook)) actions += `<a class="place-action-btn klook" href="${esc(klook)}" target="_blank" rel="noopener noreferrer sponsored">Book on Klook →</a>`;
  if (isShopping) actions += `<button type="button" class="place-action-btn check" data-check-key="${esc(item.name_ko + "::" + item.region)}">+ Add to Checklist</button>`;
  if (isShopping) {
    const id = String(item.id || "");
    const name = String(item.name_ko || "").trim();
    const slug = (id === "21" || name === "까르푸")
      ? "taiwan-carrefour-recommended-shopping-list"
      : (id === "29" || name === "PX마트")
        ? "taiwan-px-mart-recommended-shopping-list"
        : "";
    if (slug) actions += `<a class="place-action-btn blog" href="/en/blog-${slug}">Read more on our blog</a>`;
  }
  return `
        <article class="place-card" data-region="${esc(item.region)}" data-category="${esc(item.category)}">
          ${img ? `<div class="place-card-media"><img src="${esc(img)}" alt="${esc(name)}" loading="lazy" decoding="async" width="640" height="400" /></div>` : ""}
          <div class="place-card-body">
            <div class="place-card-top">
              <div class="place-badges">
                <span class="place-badge region">${esc(region)}</span>
                <span class="place-badge category">${esc(category)}</span>
              </div>
              <h3 class="place-name-ko">${esc(name)}</h3>
              ${showLocal ? `<p class="place-name-local">${esc(nameLocal)}</p>` : ""}
              ${hint ? `<p class="place-location-hint">📍 ${esc(hint)}</p>` : ""}
              ${tip ? `<div class="place-item-tip"><span class="tip-label">Picks</span><span>${esc(tip)}</span></div>` : ""}
              ${review ? `<p class="place-review">${esc(review)}</p>` : ""}
              ${author ? `<p class="place-author">By · ${esc(author)}</p>` : ""}
            </div>
            <div class="place-card-actions">${actions}</div>
          </div>
        </article>`;
}

// Same ordering rules as js/places.js (chip order, in-category priorities, pinned nationwide marts).
function orderItems(items, kind) {
  const cats = kind === "shopping"
    ? ["누가크래커", "펑리수", "차/주류", "마트", "기념품/소품", "양우산/생활"]
    : ["만들기/체험", "온천/스파", "마사지", "투어/자연", "전시/테마"];
  const rank = it => { const i = cats.indexOf(String(it.category || "").trim()); return i === -1 ? cats.length : i; };
  const isLiquor = it => { const sub = String(it.sub_category || ""); return sub ? /주류|위스키|양주/.test(sub) : /양주|위스키|주류/.test(String(it.name_ko || "")); };
  const within = it => {
    if (kind !== "shopping") return 0;
    const cat = String(it.category || "").trim(); const name = String(it.name_ko || "").trim();
    if (cat === "누가크래커") return name.startsWith("라뜰리에") ? 0 : 1;
    if (cat === "차/주류") { if (!isLiquor(it)) return 0; return name.startsWith("가품양주") || name.startsWith("짜핀양주") ? 1 : 2; }
    return 0;
  };
  const pinned = kind === "shopping" ? items.filter(it => it.region === "대만 전역" && it.category === "마트" && ["까르푸", "PX마트"].includes(String(it.name_ko || "").trim())) : [];
  pinned.sort((a, b) => (String(a.name_ko).trim() === "까르푸" ? 0 : 1) - (String(b.name_ko).trim() === "까르푸" ? 0 : 1));
  const rest = items.filter(it => !pinned.includes(it)).map((it, i) => [it, i])
    .sort((a, b) => (rank(a[0]) - rank(b[0])) || (within(a[0]) - within(b[0])) || (a[1] - b[1])).map(p => p[0]);
  return pinned.concat(rest);
}

const PLACES_TEXT = {
  activity: {
    title: "Taiwan Activities & Experiences · Hot Springs, Massage, Workshops | My Secret Taiwan Eats",
    desc: "Hot springs, spas, massages, DIY workshops, diving and day tours across Taipei, New Taipei, Yilan, Kaohsiung, Pingtung and Hsinchu — places travelers visited themselves, with photos and locations.",
    h1: "Taiwan Activities & Experiences",
    heroP: "Sightseeing spots and restaurants live on the map. Here you'll find hands-on experiences only — hot springs, massages, one-day classes, diving, shrimp fishing and more — with photos and location notes.",
    heroAlt: "Sky lantern street in Shifen, Taiwan",
    badge: "Activities listed",
    submit: "+ Suggest a place",
    crumb: "Taiwan Activities & Experiences",
  },
  shopping: {
    title: "Taiwan Shopping List · Nougat Crackers, Pineapple Cakes, Souvenirs | My Secret Taiwan Eats",
    desc: "Where to shop in Taiwan: nougat crackers, pineapple cakes, tea, whisky, souvenir shops and supermarkets, with product photos, locations near stations and landmarks, and a checklist you can share.",
    h1: "Taiwan Shopping List",
    heroP: "Nougat crackers, pineapple cakes, tea and whisky, souvenir shops and supermarkets — check product photos and locations near stations or landmarks, then add your favorites to a checklist.",
    heroAlt: "Traditional souvenir street on Dihua Street, Taiwan",
    badge: "Shopping spots listed",
    submit: "+ Suggest a place",
    crumb: "Taiwan Shopping List",
  },
};

function buildPlaces(kind) {
  let out = fs.readFileSync(path.join(root, `${kind}.html`), "utf8");
  const dataMatch = out.match(/<script type="application\/json" id="initialPlacesData">([\s\S]*?)<\/script>/);
  const items = JSON.parse(dataMatch[1]);
  const t = PLACES_TEXT[kind];
  out = commonEnglish(out, kind);
  out = setMeta(out, t.title, t.desc);

  out = out.replace(/(<img class="hero-img"[^>]*?)alt="[^"]*"/, `$1alt="${esc(t.heroAlt)}"`);
  out = out.replace(/(<h1>)[^<]*(<\/h1>)/, `$1${t.h1}$2`);
  out = out.replace(/(<div class="hero-content">[\s\S]*?<h1>[\s\S]*?<\/h1>\s*<p>)[\s\S]*?(<\/p>)/, `$1${t.heroP}$2`);
  out = out.replace(/(<span class="places-count-badge">)[^<]*(<b id="placesTotalCount">\d+<\/b>)[^<]*(<\/span>)/, `$1${t.badge}: $2$3`);
  out = out.replace(/(<button type="button" class="places-submit-trigger" id="openSubmitModalBtn">)[^<]*(<\/button>)/, `$1${t.submit}$2`);
  out = out.replace(/aria-label="지역 및 분류 필터"/, 'aria-label="Region and category filters"');
  out = out.replace(/<span class="filter-row-label">지역<\/span>/, '<span class="filter-row-label">Region</span>');
  out = out.replace(/<span class="filter-row-label">분류<\/span>/, '<span class="filter-row-label">Category</span>');

  // Filter chips: keep Korean data values, translate visible labels.
  out = out.replace(/(<button type="button" class="place-chip[^"]*" data-filter-region="([^"]+)">)[^<]*(<span)/g, (m, a, v, c) => `${a}${esc(EN.regions[v] || v)} ${c}`);
  out = out.replace(/(<button type="button" class="place-chip[^"]*" data-filter-category="([^"]+)">)[^<]*(<span)/g, (m, a, v, c) => `${a}${esc(EN.categories[v] || v)} ${c}`);
  out = out.replace(/(<div class="places-result-info" id="placesResultInfo">)총 <b>(\d+)<\/b>곳/, "$1<b>$2</b> places");

  if (kind === "shopping") {
    out = out.replace(/(id="checklistOnlyBtn">)[^<]*/, "$1My checklist only (0)");
    out = out.replace(/(id="checklistShareBtn">)[^<]*/, "$1💬 Share checklist");
    out = out.replace(/(id="fabShareBtn" aria-label=")[^"]*(">)[^<]*/, "$1Share checklist$2💬 Share checklist");
    out = out.replace(/(id="checklistFabBtn" aria-label=")[^"]*(">)☑ 내 체크리스트/, "$1View my checklist$2☑ My checklist");
    out = out.replace(/<p><strong>체크리스트는 내 브라우저에 자동 저장돼요.<\/strong>[^<]*<\/p>/,
      "<p><strong>Your checklist is saved automatically in your browser.</strong> No login needed — tap ‘+ Add to Checklist’ to keep track of where to shop on your trip.</p>");
    out = out.replace(/(id="noteChecklistBtn">)[^<]*/, "$1View my checklist");
    out = out.replace(/(id="noteShareBtn">)[^<]*/, "$1💬 Share checklist");
    out = out.replace(/<a href="\/en\/map">맛집 지도 보기<\/a>/, '<a href="/en/map">View the food map</a>');
    out = out.replace(/<a href="\/(?:en\/)?activity">체험\/액티비티 보기 →<\/a>/, '<a href="/en/activity">See activities →</a>');
  }

  // Cards
  const ordered = orderItems(items, kind);
  out = out.replace(/(<div class="places-grid" id="placesGrid">)[\s\S]*?(\n\s*<\/div>\n)(\s*(?:<div class="places-note-box">|<\/div>\s*<\/section>))/,
    (m, a, close, tail) => `${a}${ordered.map(it => renderCard(it, kind)).join("\n")}
      ${close}${tail}`);

  // Submission modal
  out = out.replace(/(<h2 id="placeModalTitle">)[^<]*/, "$1Suggest a place");
  out = out.replace(/(<h2 id="placeModalTitle">[^<]*<\/h2>\s*<p>)[^<]*/, "$1Tell us about a Taiwan activity or shop you visited. We'll review it before adding it.");
  out = out.replace(/(id="closeSubmitModalBtn" aria-label=")닫기"/, '$1Close"');
  out = out.replace(/(<label for="subKind">)구분/, "$1Type");
  out = out.replace(/<option value="activity"( selected)?>액티비티<\/option>/, '<option value="activity"$1>Activity</option>');
  out = out.replace(/<option value="shopping"( selected)?>쇼핑리스트<\/option>/, '<option value="shopping"$1>Shopping</option>');
  out = out.replace(/(<label for="subRegion">)지역/, "$1Region");
  out = out.replace(/<option value="([^"]+)">([^<]+)<\/option>/g, (m, v, label) => EN.regions[v] ? `<option value="${v}">${EN.regions[v]}</option>` : m);
  out = out.replace(/(<label for="subName">)장소\/매장명/, "$1Place or shop name");
  out = out.replace(/placeholder="예: 베이터우 스위트미 온천"/, 'placeholder="e.g. Beitou Sweetme Hotspring Resort"');
  out = out.replace(/(<label for="subCategory">)분류/, "$1Category");
  out = out.replace(/(<label for="subMapsUrl">)구글맵 링크/, "$1Google Maps link");
  out = out.replace(/(<label for="subReview">)추천 한줄평/, "$1Short review");
  out = out.replace(/placeholder="다녀와 보니 어떤 점이 좋았는지 한두 줄로 알려 주세요."/, 'placeholder="In a line or two, what did you like about it?"');
  out = out.replace(/(<label for="subNickname">)닉네임/, "$1Nickname");
  out = out.replace(/placeholder="승인 시 작성자로 표기할 닉네임 \(마스킹 표시\)"/, 'placeholder="Nickname shown as the author if approved (partially masked)"');
  out = out.replace(/(id="subSubmitBtn">)제보 접수하기/, "$1Send suggestion");
  out = out.replace('<option value="">분류 선택 (선택)</option>', '<option value="">Choose a category (optional)</option>');

  // JSON-LD: translate names; list entries follow the English card names in Korean list order.
  out = out.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, json) => {
    try {
      const ld = JSON.parse(json);
      const table = EN.items[kind] || {};
      const koNames = items.map(it => String(it.name_ko || "").trim());
      const walk = o => {
        if (Array.isArray(o)) return o.map(walk);
        if (o && typeof o === "object") {
          const r = {};
          for (const [k, v] of Object.entries(o)) r[k] = walk(v);
          const fixUrl = u => u.replace(SITE + "/" + kind, SITE + "/en/" + kind).replace(/^https:\/\/taiwanbite\.com\/$/, "https://taiwanbite.com/en");
          if (typeof r.url === "string") r.url = fixUrl(r.url);
          if (typeof r.item === "string") r.item = fixUrl(r.item);
          if (r["@type"] === "ListItem" && typeof r.name === "string" && /[\uac00-\ud7a3]/.test(r.name)) {
            if (r.name === "홈") r.name = "Home";
            else {
              const idx = koNames.findIndex(n => n && r.name.startsWith(n));
              const it = idx >= 0 ? items[idx] : null;
              const tr = it && table[String(it.id)];
              r.name = tr && tr.name
                ? tr.name + (it.name_local && it.name_local !== it.name_ko ? " (" + it.name_local + ")" : "")
                : t.crumb;
            }
          }
          if (typeof r.name === "string" && /[\uac00-\ud7a3]/.test(r.name) && r["@type"] !== "ListItem") r.name = t.title;
          if (typeof r.description === "string" && /[\uac00-\ud7a3]/.test(r.description)) r.description = t.desc;
          if (r.inLanguage) r.inLanguage = "en";
          return r;
        }
        return o;
      };
      return '<script type="application/ld+json">' + JSON.stringify(walk(ld)) + '<\/script>';
    } catch { return m; }
  });

  // English copy data before places.js
  out = out.replace(/(<script src="\/js\/places\.js[^"]*"><\/script>)/, '<script src="/js/places-en.js?v=20261229beer"></script>\n$1');

  fs.writeFileSync(path.join(root, "en", `${kind}.html`), out);
  const left = (out.replace(/<script type="application\/json" id="initialPlacesData">[\s\S]*?<\/script>/, "").match(/[\uac00-\ud7a3]+/g) || []);
  console.log(`en/${kind}.html written; remaining Korean outside data JSON: ${left.length ? [...new Set(left)].join(", ") : "none"}`);
}

function buildMap() {
  let out = fs.readFileSync(path.join(root, "map.html"), "utf8");
  out = commonEnglish(out, "map");
  out = setMeta(out, "Taiwan Food Map · Find Restaurants by Area and Dish | My Secret Taiwan Eats",
    "Find Taiwan restaurants by area and dish on the food map, check locations with Google Maps links, and pin the places you've visited yourself.");
  out = out.replace(
    /[ \t]*<a href="[^"]*" data-lang="ko"[^>]*>한국어<\/a>\s*<a href="[^"]*" data-lang="en"[^>]*>English<\/a>/,
    '          <a href="/map" data-lang="ko">한국어</a>\n          <a href="/en/map" data-lang="en" class="active">English</a>'
  );
  out = out.replace('aria-label="지우기"', 'aria-label="Clear"');
  const dict = shell.loadEnglishDict();
  out = out.replace(/data-i18n-placeholder="([^"]+)"([^>]*?)placeholder="[^"]*"/g, (m, key, mid) => dict[key] == null ? m : `data-i18n-placeholder="${key}"${mid}placeholder="${esc(dict[key])}"`);
  out = out.replace(/data-i18n-aria-label="([^"]+)"([^>]*?)aria-label="[^"]*"/g, (m, key, mid) => dict[key] == null ? m : `data-i18n-aria-label="${key}"${mid}aria-label="${esc(dict[key])}"`);
  out = out.replace('alt="타이루거 협곡"', 'alt="Taroko Gorge"');
  out = out.replace(/(<button class="btn primary" id="submitBtn" disabled>)등록하기/, "$1Add spot");
  fs.writeFileSync(path.join(root, "en", "map.html"), out);
  const left = out.match(/[\uac00-\ud7a3]+/g) || [];
  console.log(`en/map.html written; remaining Korean: ${[...new Set(left)].join(", ")}`);
}

buildPlaces("activity");
buildPlaces("shopping");
buildMap();

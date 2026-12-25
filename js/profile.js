/* ===================== Load activity from Supabase ===================== */
let cachedProfileData = null;

async function loadProfile() {
  const myId = tfmUid();

  const [{ data: myEats }, { data: myVotes }] = await Promise.all([
    sb.from("eats").select("id").eq("reporter_id", myId),
    sb.from("eats_confirmations").select("id").eq("user_id", myId),
  ]);

  const submissions = myEats ? myEats.length : 0;
  const votes = myVotes ? myVotes.length : 0;
  const points = submissions * 2 + votes;

  cachedProfileData = { myId, submissions, votes, points };
  renderProfile();
}

function renderProfile() {
  if (!cachedProfileData) return;
  const { myId, submissions, votes, points } = cachedProfileData;

  document.getElementById("uidDisplay").textContent = myId;
  document.getElementById("statSubmissions").textContent = submissions;
  document.getElementById("statVotes").textContent = votes;

  renderLevel(points);
}

/* ===================== Level system ===================== */
const LEVEL_KEYS = ["level_new", "level_explorer", "level_local", "level_master"];
const LEVEL_MINS = [0, 1, 5, 15];
function levelIndex(pts) {
  let idx = 0;
  LEVEL_MINS.forEach((min, i) => { if (pts >= min) idx = i; });
  return idx;
}
function renderLevel(points) {
  const lvIdx = levelIndex(points);
  document.getElementById("levelPill").textContent = t(LEVEL_KEYS[lvIdx]);

  const stopPositions = [0, 33.3, 66.6, 100];
  let fillPct;
  if (lvIdx >= LEVEL_MINS.length - 1) {
    fillPct = 100;
  } else {
    const curMin = LEVEL_MINS[lvIdx], nextMin = LEVEL_MINS[lvIdx + 1];
    const span = nextMin - curMin;
    const within = Math.min(1, (points - curMin) / span);
    fillPct = stopPositions[lvIdx] + (stopPositions[lvIdx + 1] - stopPositions[lvIdx]) * within;
  }
  document.getElementById("levelFill").style.width = fillPct + "%";

  const noteEl = document.getElementById("levelNote");
  if (lvIdx >= LEVEL_MINS.length - 1) {
    noteEl.textContent = t("level_note_master");
  } else {
    const remain = Math.max(1, LEVEL_MINS[lvIdx + 1] - points);
    noteEl.textContent = t("level_note_next", { remain, next: t(LEVEL_KEYS[lvIdx + 1]) });
  }
}

/* ===================== Language grid ===================== */
function renderLangGridProfile() {
  const lang = getLang();
  const LANGS = [
    { code: "ko", label: "한국어" },
    { code: "en", label: "English" },
  ];
  const grid = document.getElementById("langGridProfile");
  grid.innerHTML = LANGS.map(l => `
    <button class="lang-opt ${l.code === lang ? "active" : ""}" data-lang="${l.code}">${l.label}</button>
  `).join("");
  grid.querySelectorAll(".lang-opt").forEach(btn => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });
}
renderLangGridProfile();

document.addEventListener("tfm:langchange", () => {
  renderLangGridProfile();
  renderProfile();
});

loadProfile();

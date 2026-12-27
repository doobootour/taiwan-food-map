// English UI strings for attraction / activity pins injected by worker.js on /en pages.
// Kept separate from js/attraction-stars.js so the attraction popup code stays untouched.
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
  }
  function start() {
    fix(document);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          if (added[j].nodeType === 1) fix(added[j]);
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

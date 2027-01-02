// Blog posts that have a published English page at /en/blog-<slug>.
// Adding a slug here (after reviewing the post's `en` content in js/blog-content.js)
// is all it takes: scripts/generate-blog-pages.js writes en/blog-<slug>.html, adds
// hreflang to both versions and lists it on /en/blog; generate-sitemap.js adds the pair.
// Shared by the browser (/en/blog list) and the Node generators.
(function (root) {
  const EN_BLOG_SLUGS = [
    "easy-wallet-korean-language-setup",
    "taoyuan-airport-phone-charging",
    "taiwan-first-trip-region-choice",
    "taipei-easycard-transport-guide",
    "taipei-mrt-credit-card-contactless",
    "taoyuan-airport-midnight-arrival-transport",
    "taiwan-arrival-card-twac-guide",
    "pingxi-line-ruifang-houtong-shifen",
    "jiufen-bus-965-from-taipei",
    "taipei-station-luggage-storage",
    "taiwan-food-menu-chinese-words",
    "taipei-national-palace-museum-tips",
    "taipei-beitou-private-hot-spring-booking",
    "kaohsiung-light-rail-fare-art-museum",
    "kaohsiung-cijin-ferry-gushan-vs-zhongzhou",
    "xiaoliuqiu-turtle-snorkeling-beach-tips",
    "taichung-gaomei-wetland-miyahara-rainbow-village-tour-eats",
    "taichung-tainan-tra-vs-thsr",
    "tainan-chimei-museum-ticket-nearby-eats",
    "alishan-zhaoping-line-ticket-exchange",
    "hualien-hotel-location-guide",
    "yilan-kavalan-distillery-cafe-course",
    "tainan-sicao-green-tunnel-raft-ticket-anping-eats",
    "newtaipei-yehliu-shifen-jiufen-golden-waterfall-tour-eats",
    "kenting-national-museum-marine-biology-aquarium-ticket-eats",
    "taipei-national-palace-museum-ticket-nearby-eats",
    "tainan-ten-drum-culture-village-ticket-eats",
    "yilan-national-center-traditional-arts-ticket-eats",
    "hualien-farglory-ocean-park-ticket-eats",
    "taipei-beitou-yangmingshan-day-tour-nearby-eats",
    "kenting-classic-day-tour-from-kaohsiung-eats",
    "taichung-lihpao-land-ticket-houli-eats",
    "yilan-taipingshan-forest-ticket-luodong-eats",
    "kaohsiung-eda-theme-park-ticket-zuoying-eats",
    "kaohsiung-suzuka-circuit-park-ticket-nearby-eats",
    "kaohsiung-shoushan-zoo-tickets-kids-tips",
    "taiwan-christmas-new-year-day-restaurants-night-markets",
    "taiwan-restaurant-one-dish-per-person-minimum-order",
    "taiwan-carrefour-recommended-shopping-list",
    "taiwan-px-mart-recommended-shopping-list",
  ];
  if (typeof module === "object" && module.exports) module.exports = { EN_BLOG_SLUGS };
  root.EN_BLOG_SLUGS = EN_BLOG_SLUGS;
})(typeof globalThis !== "undefined" ? globalThis : this);

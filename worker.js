export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let changed = false;

    if (url.protocol === "http:") {
      url.protocol = "https:";
      changed = true;
    }
    if (url.hostname === "www.taiwanbite.com") {
      url.hostname = "taiwanbite.com";
      changed = true;
    }

    if (changed) {
      return Response.redirect(url.toString(), 301);
    }

    // 짧은 광고 링크
    if (url.pathname === "/taroko" || url.pathname === "/taroko/") {
      return Response.redirect("https://smartstore.naver.com/oktaiwan88/products/7908361968", 302);
    }

    // Spots whose URL changed after a category/name fix (old slug -> new slug).
    const MOVED_SPOTS = {
      "/blog-kaohsiung-shoushan-zoo-ticket-nearby-eats": "/blog-kaohsiung-shoushan-zoo-tickets-kids-tips",
      "/en/blog-kaohsiung-shoushan-zoo-ticket-nearby-eats": "/en/blog-kaohsiung-shoushan-zoo-tickets-kids-tips",
      "/taipei-taiwanese-buckhon-tofu-guilin-prosperity-plaza-bra-85": "/taipei-korean-85",
      "/taipei-noodle-lao-shan-dong-homemade-noodles-75": "/taipei-beef_noodle-lao-shan-dong-homemade-noodles-75",
    };
    const movedKey = url.pathname.replace(/\.html$/, "");
    if (MOVED_SPOTS[movedKey]) {
      url.pathname = MOVED_SPOTS[movedKey];
      return Response.redirect(url.toString(), 301);
    }

    // en/index.html is a directory index. Default HTML handling answers /en
    // with 307 → /en/, and relative assets on that URL 404 under /en/.
    // Keep the public URL slashless: /en is 200, /en/ redirects to /en.
    if (url.pathname === "/en/") {
      url.pathname = "/en";
      return Response.redirect(url.toString(), 307);
    }
    if (url.pathname === "/en") {
      const indexUrl = new URL(request.url);
      indexUrl.pathname = "/en/";
      const indexResponse = await env.ASSETS.fetch(new Request(indexUrl, request));
      const indexType = indexResponse.headers.get("content-type") || "";
      if (!indexType.includes("text/html")) return new Response(indexResponse.body, indexResponse);
      // /en 홈도 다른 HTML과 같은 주입(관광지 핀 마커 + 반응 버튼)을 거치게 한다.
      return withInjectedAssets(indexResponse);
    }

    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html")) return response;
    return withInjectedAssets(response, url);
  },
};

function withInjectedAssets(response, url = new URL("https://taiwanbite.com/en")) {
    // 관광지 핀 마커: leaflet.js를 쓰는 모든 페이지에 attractions.js + attraction-stars.js를 붙인다.
    // HTML 파일을 직접 고치지 않으므로 03:00 재생성 뒤에도 유지된다.
    // 예약게시판(/reservation-board) 메뉴는 블로그 앞에, 식당 예약대행(/reservation) 푸터 링크는 블로그 뒤에 붙인다. 정적 HTML 재생성과 무관하게 유지.
    const isEn = url.pathname === "/en" || url.pathname.startsWith("/en/");
    let rewriter = new HTMLRewriter();
    if (!isEn) {
      rewriter = rewriter
        .on('footer a[data-i18n="footer_blog"]', {
          element(el) {
            el.after('</li><li><a href="/reservation" data-i18n="footer_reservation">식당 예약대행</a></li><li><a href="/reservation-board" data-i18n="nav_reservation">예약게시판</a>', { html: true });
          },
        });
    }
    // 방문객 원클릭 반응 버튼(가봤어요/가고싶어요/강추): 맛집 지도 팝업(home-map/map)과
    // /activity·/shopping 카드(places)를 그리는 스크립트 바로 앞에 reactions.js/css를 붙인다.
    // HTML 파일을 직접 고치지 않으므로 정적 페이지 재생성 뒤에도 유지된다.
    const reactionsAssets = '<link rel="stylesheet" href="/css/reactions.css?v=20261227r2" /><script src="/js/reactions.js?v=20261227r2"></script>';
    const injectReactions = {
      element(el) {
        el.before(reactionsAssets, { html: true });
      },
    };
    return rewriter
      .on('script[src*="home-map.js"]', injectReactions)
      .on('script[src*="js/map.js"]', injectReactions)
      .on('script[src*="places.js"]', injectReactions)
      .on('script[src*="leaflet@1.9.4/dist/leaflet.js"]', {
        element(el) {
          // 관광지 안내 페이지처럼 지도 스크립트(home-map/map)가 없는 페이지에도 반응 버튼을 쓰도록
          // reactions.js를 별 마커 스크립트보다 먼저 붙인다(이미 실린 페이지에서는 두 번째 로드가 무시된다).
          el.after(reactionsAssets + '<script src="/js/attractions.js"></script><script src="/js/activities.js"></script><script src="/js/attraction-stars.js?v=20261227desc2"></script>' + (isEn ? '<script src="/js/en-attractions-i18n.js?v=20261227en2"></script><script src="/js/en-map-ui.js?v=20261227en2"></script>' : ''), { html: true });
        },
      })
      .transform(response);
}

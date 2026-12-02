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
      return new Response(indexResponse.body, indexResponse);
    }

    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html")) return response;
    // 관광지 별 마커: leaflet.js를 쓰는 모든 페이지에 attractions.js + attraction-stars.js를 붙인다.
    // HTML 파일을 직접 고치지 않으므로 03:00 재생성 뒤에도 유지된다.
    // 예약게시판(/reservation-board) 메뉴는 블로그 앞에, 식당 예약대행(/reservation) 푸터 링크는 블로그 뒤에 붙인다. 정적 HTML 재생성과 무관하게 유지.
    const isEn = url.pathname === "/en" || url.pathname.startsWith("/en/");
    const isRsv = /^\/reservation(-board)?(\.html)?$/.test(url.pathname);
    let rewriter = new HTMLRewriter();
    if (!isEn) {
      rewriter = rewriter
        .on('#site-nav a[data-i18n="nav_blog"]', {
          element(el) {
            el.before(`<a href="/reservation-board"${isRsv ? ' class="active"' : ""} data-i18n="nav_reservation">예약게시판</a>`, { html: true });
          },
        })
        .on('footer a[data-i18n="footer_blog"]', {
          element(el) {
            el.after('</li><li><a href="/reservation" data-i18n="footer_reservation">식당 예약대행</a>', { html: true });
          },
        });
    }
    return rewriter
      .on('script[src*="leaflet@1.9.4/dist/leaflet.js"]', {
        element(el) {
          el.after('<script src="/js/attractions.js"></script><script src="/js/activities.js"></script><script src="/js/attraction-stars.js?v=1793691000"></script>', { html: true });
        },
      })
      .transform(response);
  },
};

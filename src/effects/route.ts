// @ts-nocheck
/* Маршрути без «#»: /keycrm замість /#/keycrm.
   - старі посилання #/keycrm переписуються на /keycrm (з тим самим ?query);
   - window.pbHash() віддає маршрут у старому вигляді ("#/keycrm", "#/" для головної),
     щоб скрипти ефектів лишились без змін;
   - подія "pb:route" спрацьовує при кожній зміні маршруту (замість hashchange);
   - title, description і canonical оновлюються під поточну сторінку. */
import SEO from "../data/seo.json";

(function () {
  var ORIGIN = "https://www.pointb-group.com";

  function fromHash(h) {
    var m = /^#\/([^#?]*)/.exec(h || "");
    if (!m) return null;
    var p = m[1].replace(/\.html$/, "").replace(/\/+$/, "");
    return !p || p === "index" || p === "home" ? "/" : "/" + p;
  }

  function migrate() {
    try {
      var p = fromHash(location.hash);
      if (p !== null) history.replaceState(null, "", p + location.search);
    } catch (e) {}
  }

  function current() {
    return location.pathname.replace(/\.html$/, "").replace(/^\/+|\/+$/g, "");
  }

  window.pbHash = function () {
    return "#/" + current();
  };

  function seoFor(path) {
    var key = path || "index";
    if (SEO[key]) return SEO[key];
    if (/^case(-|\/)/.test(key)) return SEO.__case;
    return SEO.__404;
  }

  function set(sel, attr, val) {
    var el = document.querySelector(sel);
    if (el) el.setAttribute(attr, val);
  }

  function applySeo() {
    try {
      var path = current();
      var s = seoFor(path);
      document.title = s.title;
      set('meta[name="description"]', "content", s.description);
      set('meta[property="og:title"]', "content", s.title);
      set('meta[property="og:description"]', "content", s.description);
      set('link[rel="canonical"]', "href", ORIGIN + "/" + path);
      set(
        'meta[name="robots"]',
        "content",
        s.noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large",
      );
    } catch (e) {}
  }

  function changed() {
    window.dispatchEvent(new Event("pb:route"));
    applySeo();
  }

  window.pbRouteChanged = changed;
  migrate();
  window.addEventListener("popstate", changed);
  window.addEventListener("hashchange", function () {
    // ручний перехід на старе посилання #/keycrm
    var p = fromHash(location.hash);
    if (p === null) return;
    migrate();
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  applySeo();
})();

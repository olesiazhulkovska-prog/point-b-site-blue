// @ts-nocheck
/* GA4-події для рішень по структурі: глибина скролу, перегляд секцій, кліки по CTA.
   Шлемо лише коли GA4 уже запущено (після «Прийняти всі»); до цього події чекають у черзі. */
(function () {
  var SECTIONS = {
    "hero-dark": "hero",
    "stats-section": "stats",
    "services-section": "services",
    "why-us-section": "why_us",
    "cases-section": "cases",
    "reviews-section": "reviews",
    "cta-section": "cta_footer",
  };
  var THRESHOLDS = [25, 50, 75, 90];
  var queue = [];
  var doneScroll = {};
  var doneSec = {};
  var watched = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  var io = null;

  function path() {
    var h = window.pbHash().replace(/^#/, "");
    return h && h !== "/" ? h : "/";
  }
  function flush() {
    if (!window.gtag || !queue.length) return;
    var q = queue.splice(0, queue.length);
    for (var i = 0; i < q.length; i++) window.gtag("event", q[i][0], q[i][1]);
  }
  function send(name, params) {
    params = params || {};
    params.page_path = path();
    if (queue.length < 60) queue.push([name, params]);
    flush();
  }

  /* глибина скролу */
  var raf = 0;
  function checkScroll() {
    raf = 0;
    var d = document.documentElement;
    var total = Math.max(d.scrollHeight, document.body.scrollHeight);
    if (!total) return;
    var pct = ((window.scrollY + window.innerHeight) / total) * 100;
    var p = path();
    for (var i = 0; i < THRESHOLDS.length; i++) {
      var t = THRESHOLDS[i];
      var k = p + "|" + t;
      if (pct >= t && !doneScroll[k]) {
        doneScroll[k] = 1;
        send("scroll_depth", { percent: t });
      }
    }
  }
  addEventListener(
    "scroll",
    function () {
      if (!raf) raf = requestAnimationFrame(checkScroll);
    },
    { passive: true },
  );

  /* перегляд секцій (≥20% у вікні) */
  function watch() {
    if (!("IntersectionObserver" in window)) return;
    if (!io)
      io = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            var name = e.target.getAttribute("data-ga-sec");
            var k = path() + "|" + name;
            if (doneSec[k]) return;
            doneSec[k] = 1;
            send("section_view", { section: name });
          });
        },
        { threshold: 0.2 },
      );
    Object.keys(SECTIONS).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || (watched && watched.has(el))) return;
      el.setAttribute("data-ga-sec", SECTIONS[id]);
      watched && watched.add(el);
      io.observe(el);
    });
    var g = document.querySelector(".hero-graph");
    if (g && !(watched && watched.has(g))) {
      g.setAttribute("data-ga-sec", "hero_graph");
      watched && watched.add(g);
      io.observe(g);
    }
  }

  /* кліки по CTA */
  var CTA_RE = /lead|cta|telegram|submit|hero-services|hero-cases|all-cases|contact/i;
  document.addEventListener(
    "click",
    function (ev) {
      var t = ev.target;
      var el = t && t.closest ? t.closest("button,a[href]") : null;
      if (!el) return;
      var id = el.id || "";
      if (!id || !CTA_RE.test(id)) return;
      send("cta_click", {
        cta_id: id,
        cta_text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40),
      });
    },
    true,
  );

  setInterval(function () {
    watch();
    flush();
  }, 2000);
  watch();
  addEventListener("pb:route", function () {
    setTimeout(watch, 800);
  });
})();

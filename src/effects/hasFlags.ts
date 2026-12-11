// @ts-nocheck
/* Класи-прапорці замість :has() у legacy.css.
   Селектори з :has() змушували браузер перераховувати стилі в усьому дереві при кожній зміні DOM
   (на слабких пристроях це давало сотні мс TBT). Тут ті самі умови рахуються один раз на зміну DOM,
   а CSS перевіряє простий клас. Кожен прапорець відповідає одному колишньому :has(...) у legacy.css.
   Клас виставляється синхронно в MutationObserver (мікротаск) — до наступного малювання. */
(function () {
  var D = document,
    H = D.documentElement;

  function all(sel) {
    return D.querySelectorAll(sel);
  }
  // :has(> sel) — прямий батько
  function parents(sel) {
    var r = [],
      n = all(sel);
    for (var i = 0; i < n.length; i++) if (n[i].parentElement) r.push(n[i].parentElement);
    return r;
  }
  // :has(> section > sel) — батько батька, якщо батько відповідає parentSel
  function gparents(sel, parentSel) {
    var r = [],
      n = all(sel);
    for (var i = 0; i < n.length; i++) {
      var p = n[i].parentElement;
      if (p && p.matches(parentSel) && p.parentElement) r.push(p.parentElement);
    }
    return r;
  }
  // :has(+ sel) — попередній сусід
  function prevs(sel) {
    var r = [],
      n = all(sel);
    for (var i = 0; i < n.length; i++) if (n[i].previousElementSibling) r.push(n[i].previousElementSibling);
    return r;
  }
  // :has(sel) — будь-який предок, що відповідає ancSel
  function ancs(sel, ancSel) {
    var r = [],
      n = all(sel);
    for (var i = 0; i < n.length; i++)
      for (var p = n[i].parentElement; p; p = p.parentElement) if (p.matches(ancSel)) r.push(p);
    return r;
  }
  function banner() {
    var r = [],
      c = all("div.fixed.z-50.backdrop-blur-md");
    for (var i = 0; i < c.length; i++) {
      var e = c[i];
      if (!e.querySelector('a[href*="privacy"],a[href*="polic"],button')) continue;
      for (var k = e.firstElementChild; k; k = k.nextElementSibling)
        if (k.matches("div.md\\:hidden")) {
          r.push(e);
          break;
        }
    }
    return r;
  }

  var defs = [
    ["pbh-hn", function () { return parents(".hero-note"); }],
    ["pbh-lh", function () { return prevs("h2"); }],
    ["pbh-hcc", function () { return parents('[id^="home-case-card"]'); }],
    ["pbh-fg", function () { return parents("figure"); }],
    ["pbh-g4", function () { return ancs(".grid-rows-4", ".sv3-viz"); }],
    ["pbh-gc2", function () { return ancs(".md\\:grid-cols-2", ".sv3-viz"); }],
    ["pbh-oya", function () { return ancs(".overflow-y-auto", ".sv3-viz"); }],
    ["pbh-mq", function () { return parents(".pbx-marquee"); }],
    ["pbh-sd", function () { return ancs(".pbx-sd", ".pb-rv"); }],
    ["pbh-c60", function () { return parents("canvas.opacity-60"); }],
    ["pbh-c60g", function () { return gparents("canvas.opacity-60", "section"); }],
    ["pbh-ban", banner],
    ["pbh-rp", function () { return ancs(".pb-rev-photo", "figcaption>div:first-child"); }],
    ["pbh-fw", function () { return parents("div.flex.flex-wrap.gap-2\\.5.items-center"); }],
    ["pbh-br", function () { return parents(".pb-brand-row"); }],
    ["pbh-bi", function () { return ancs(".pb-brand-ic", ".pb-brand-row"); }],
    ["pbh-h1p", function () { return parents("h1"); }],
    ["pbh-cg", function () { return parents(".pb-cases-grid"); }],
    ["pbh-st", function () { return ancs("#stats-section", "main"); }],
    // нема #hero-dark (усе, крім головної) — html і body
    ["pbh-nohd", function () { return D.getElementById("hero-dark") ? [] : [H, D.body]; }],
    ["pbh-lm", function () { return D.getElementById("close-lead-modal-btn") ? [D.body] : []; }],
    ["pbh-mf", function () { return D.querySelector("main form") ? [D.body] : []; }],
  ];

  function setFlag(cls, els) {
    var keep = new Set(els),
      cur = D.getElementsByClassName(cls);
    for (var i = cur.length - 1; i >= 0; i--) if (!keep.has(cur[i])) cur[i].classList.remove(cls);
    keep.forEach(function (e) {
      if (e && !e.classList.contains(cls)) e.classList.add(cls);
    });
  }

  function run() {
    if (!D.body) return;
    for (var i = 0; i < defs.length; i++) {
      try {
        setFlag(defs[i][0], defs[i][1]());
      } catch (e) {}
    }
  }
  window.__pbxFlags = run;

  // body:has(input:focus, textarea:focus, select:focus)
  var FIELD = "input,textarea,select";
  D.addEventListener(
    "focusin",
    function (e) {
      if (e.target && e.target.matches && e.target.matches(FIELD) && D.body) D.body.classList.add("pbh-fc");
    },
    true,
  );
  D.addEventListener(
    "focusout",
    function (e) {
      var n = e.relatedTarget;
      if (n && n.matches && n.matches(FIELD)) return;
      if (D.body) D.body.classList.remove("pbh-fc");
    },
    true,
  );

  run();
  new MutationObserver(run).observe(H, { childList: true, subtree: true });
  addEventListener("pb:route", run);
  D.addEventListener("DOMContentLoaded", run);
})();

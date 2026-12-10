// @ts-nocheck
(function () {
  /* діаграма займає свою реальну висоту й центрується в блоці; заголовок і кнопка зліва вирівнюються по її верху й низу */
  function align(c, dg, dgi) {
    c.style.removeProperty("--lt");
    c.style.removeProperty("--lb");
    dg.style.removeProperty("height");
    if (innerWidth < 1100) return;
    var hd = c.querySelector(".sv3-h3"),
      cta = c.querySelector(".sv3-cta");
    var h = Math.round(dgi.getBoundingClientRect().height);
    if (h > 100) dg.style.setProperty("height", h + "px", "important");
    if (!hd || !cta) return;
    var dr = dgi.getBoundingClientRect(),
      a = hd.getBoundingClientRect(),
      b = cta.getBoundingClientRect();
    var lt = Math.round(dr.top - a.top),
      lb = Math.round(b.bottom - dr.bottom);
    lt = Math.max(0, Math.min(90, lt));
    lb = Math.max(0, Math.min(90, lb));
    /* між описом і списком лишаємо не менше 12 px */
    var ds = c.querySelector(".sv3-desc"),
      ls = c.querySelector(".sv3-list");
    if (ds && ls) {
      var room = ls.getBoundingClientRect().top - ds.getBoundingClientRect().bottom - 12;
      if (lt + lb > room && lt + lb > 0) {
        var f = Math.max(0, room) / (lt + lb);
        lt = Math.round(lt * f);
        lb = Math.round(lb * f);
      }
    }
    c.style.setProperty("--lt", lt + "px");
    c.style.setProperty("--lb", lb + "px");
  }
  function fit() {
    var land = innerWidth >= 1100 && innerHeight <= 900;
    document.querySelectorAll(".sv3-card").forEach(function (c) {
      var viz = c.querySelector(".sv3-viz"),
        dg = c.querySelector(".sv3-dg"),
        dgi = c.querySelector(".sv3-dgi");
      if (!viz || !dg || !dgi) return;
      dgi.style.removeProperty("--pb-k");
      dgi.style.removeProperty("margin-top");
      dg.style.removeProperty("--pb-h");
      if (!land) {
        align(c, dg, dgi);
        return;
      }
      var cs = getComputedStyle(c),
        vs = getComputedStyle(viz);
      var avail =
        c.clientHeight -
        parseFloat(cs.paddingTop) -
        parseFloat(cs.paddingBottom) -
        parseFloat(vs.paddingTop) -
        parseFloat(vs.paddingBottom) -
        4;
      var nat = dgi.offsetHeight;
      if (!nat || avail <= 0) return;
      var k = Math.max(0.5, Math.min(1, avail / nat));
      dgi.style.setProperty("--pb-k", k.toFixed(3));
      /* висота діаграми стрибає при перекомпонуванні тексту (ширина = 100%/k), тому шукаємо найбільший k, при якому вона ще вміщається */
      var best = k;
      for (var kt = k + 0.01; kt <= 1.0001; kt += 0.01) {
        dgi.style.setProperty("--pb-k", kt.toFixed(3));
        if (dgi.offsetHeight * kt <= avail + 2) best = kt;
      }
      k = Math.min(1, best);
      dgi.style.setProperty("--pb-k", k.toFixed(3));
      if (dgi.offsetHeight * k > avail + 2) {
        k = Math.max(0.5, k * (avail / (dgi.offsetHeight * k)));
        dgi.style.setProperty("--pb-k", k.toFixed(3));
      }
      dg.style.setProperty("--pb-h", Math.round(dgi.getBoundingClientRect().height) + "px");
      /* діаграма по центру блоку: ділимо порожнє місце між верхом і низом */
      var mt = Math.round((dg.clientHeight - dgi.offsetHeight * k) / 2);
      if (mt > 0) dgi.style.setProperty("margin-top", mt + "px");
      align(c, dg, dgi);
    });
  }
  /* чат змінює висоту вже після першого підрахунку (повідомлення, підказки) — перераховуємо, інакше діаграма з'їжджає вниз */
  var lastFit = 0,
    pend = 0;
  var _fit = fit;
  fit = function () {
    lastFit = Date.now();
    _fit();
  };
  function watch() {
    if (!window.ResizeObserver) return;
    var ro = new ResizeObserver(function () {
      if (Date.now() - lastFit < 700 || pend) return;
      pend = setTimeout(function () {
        pend = 0;
        fit();
      }, 120);
    });
    document.querySelectorAll(".sv3-dgi").forEach(function (e) {
      ro.observe(e);
    });
  }
  var n = 0,
    iv = setInterval(function () {
      fit();
      if (++n > 12) clearInterval(iv);
    }, 500);
  setTimeout(watch, 1500);
  /* діаграми дорисовуються/анімуються вже після першого підрахунку — підтягуємо вирівнювання лівої колонки */
  setInterval(function () {
    if (document.hidden || innerWidth < 1100) return;
    document.querySelectorAll(".sv3-card").forEach(function (c) {
      var dg = c.querySelector(".sv3-dg"),
        dgi = c.querySelector(".sv3-dgi");
      if (dg && dgi) align(c, dg, dgi);
    });
  }, 1500);
  addEventListener("resize", function () {
    setTimeout(fit, 150);
    setTimeout(fit, 700);
    setTimeout(fit, 1800);
  });
  addEventListener("orientationchange", function () {
    setTimeout(fit, 300);
  });
  document.fonts && document.fonts.ready && document.fonts.ready.then(fit);
})();

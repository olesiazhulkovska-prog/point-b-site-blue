// @ts-nocheck
(function () {
  /* заголовок і кнопка зліва стоять по краях блоку справа (однакові відступи в усіх картках);
     у картці з чатом діаграма розтягується на висоту блоку, щоб її верх і низ збігалися з рамками двох інших */
  function align(c, dg, dgi) {
    var viz = c.querySelector(".sv3-viz");
    dg.style.removeProperty("height");
    dgi.style.removeProperty("height");
    var w1 = dgi.firstElementChild,
      w2 = w1 && w1.firstElementChild;
    if (w1) w1.style.removeProperty("height");
    if (w2) w2.style.removeProperty("height");
    if (innerWidth < 1100 || !viz) return;
    /* розміри беремо з розкладки (offsetHeight), а не з getBoundingClientRect: картка під час скролу масштабується */
    var k = parseFloat(dgi.style.getPropertyValue("--pb-k")) || 1;
    var chat = dgi.querySelector(".overflow-y-auto");
    var vs = getComputedStyle(viz);
    var inner = viz.clientHeight - parseFloat(vs.paddingTop) - parseFloat(vs.paddingBottom);
    var h = Math.round(dgi.offsetHeight * k);
    if (chat && inner > h + 1) {
      dgi.style.setProperty("height", Math.round(inner / k) + "px", "important");
      if (w1) w1.style.setProperty("height", "100%", "important");
      if (w2) w2.style.setProperty("height", "100%", "important");
      h = Math.round(dgi.offsetHeight * k);
    }
    if (h > 100) dg.style.setProperty("height", h + "px", "important");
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
      dgi.style.removeProperty("height");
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
      dg.style.setProperty("--pb-h", Math.round(dgi.offsetHeight * k) + "px");
      /* діаграма по центру блоку: ділимо порожнє місце між верхом і низом */
      var mt = Math.round((dg.clientHeight - dgi.offsetHeight * k) / 2);
      if (mt > 0) dgi.style.setProperty("margin-top", mt + "px");
      align(c, dg, dgi);
    });
  }
  /* підпідгонку повторюємо, поки результат не перестане змінюватись (3 однакових підряд замість фіксованих 13 прогонів:
     кожен прогін — це примусова розкладка всіх карток); resize / fonts / load запускають fit заново */
  function sig() {
    var out = [];
    document.querySelectorAll(".sv3-card").forEach(function (c) {
      var dg = c.querySelector(".sv3-dg"),
        dgi = c.querySelector(".sv3-dgi"),
        w1 = dgi && dgi.firstElementChild,
        w2 = w1 && w1.firstElementChild;
      out.push(
        [dg, dgi, w1, w2]
          .map(function (e) {
            return e ? e.style.cssText : "";
          })
          .join("~"),
      );
    });
    return out.join("|");
  }
  var n = 0,
    same = 0,
    prev = "",
    iv = setInterval(function () {
      fit();
      var cur = sig();
      same = cur === prev ? same + 1 : 0;
      prev = cur;
      if (++n > 12 || same >= 3) clearInterval(iv);
    }, 500);
  addEventListener("load", function () {
    fit();
    setTimeout(fit, 800);
  });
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

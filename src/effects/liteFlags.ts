// @ts-nocheck
/* Діагностика продуктивності: ?lite=norm,blur,vortex,trail,sda (або lite=all) вимикає окремі ефекти.
   Працює лише на прев'ю/локально — на бойовому домені ігнорується. Приклад: https://…vercel.app/?lite=norm,blur#/ */
(function () {
  if (/(^|\.)pointb-group\.com$/.test(location.hostname)) return;
  var m = /[?&]lite=([^&#]*)/.exec(location.search);
  if (!m) return;
  var v = decodeURIComponent(m[1]).split(","),
    all = v.indexOf("all") >= 0,
    f = {};
  ["norm", "blur", "vortex", "trail", "sda"].forEach(function (k) {
    f[k] = all || v.indexOf(k) >= 0;
  });
  window.__pbxLite = f;
  var css = "";
  if (f.blur)
    css += "*,*::before,*::after{-webkit-backdrop-filter:none !important;backdrop-filter:none !important}";
  if (f.sda)
    css += "html.pbx-sda *{animation-timeline:auto !important;animation:none !important;opacity:1 !important;transform:none !important}";
  if (css) {
    var s = document.createElement("style");
    s.setAttribute("data-pbx-lite", "1");
    s.textContent = css;
    document.head.appendChild(s);
  }
  /* плашка, щоб було видно, що режим активний */
  addEventListener("load", function () {
    var b = document.createElement("div");
    b.textContent = "lite: " + Object.keys(f).filter(function (k) { return f[k]; }).join(", ");
    b.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#111144;color:#fff;font:12px/1.2 monospace;padding:4px 8px;border-radius:6px;opacity:.85;pointer-events:none";
    document.body.appendChild(b);
  });
})();

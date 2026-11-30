// Chrome/Firefox/Edge/Opera on iOS: mark <html> so CSS can adjust fixed background layers (colour looked dim there, Safari was fine)
(function () {
  try {
    if (/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(navigator.userAgent || "")) document.documentElement.classList.add("pb-ios-alt");
  } catch (e) {}
})();

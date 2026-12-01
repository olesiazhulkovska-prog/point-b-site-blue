// GA4 (Point B Group). Loads only after the visitor accepted cookies ("Прийняти всі").
const GA_ID = "G-9GVE5BTPFS";
const CONSENT_KEY = "point_b_cookie_consent";
let started = false;

function pagePath(): string {
  // hash routing: /#/about -> /about
  const h = location.hash.replace(/^#/, "");
  return h && h !== "/" ? h : "/";
}

function sendPageView() {
  const w = window as any;
  if (!w.gtag) return;
  w.gtag("event", "page_view", {
    page_path: pagePath(),
    page_location: location.origin + pagePath(),
    page_title: document.title,
  });
}

export function enableAnalytics() {
  if (started || typeof window === "undefined") return;
  started = true;
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, { send_page_view: false, anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);
  sendPageView();
  let last = pagePath();
  window.addEventListener("hashchange", () => {
    const p = pagePath();
    if (p === last) return;
    last = p;
    // wait for the new page to set its title
    setTimeout(sendPageView, 150);
  });
}

try {
  if (localStorage.getItem(CONSENT_KEY) === "accepted") enableAnalytics();
} catch (e) {}

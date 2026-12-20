// Після vite build: для кожної сторінки створює dist/<route>.html з власними title, description і canonical.
// Vercel (cleanUrls) віддає її за адресою /<route>, тож пошуковики бачать унікальні мета-дані без виконання JS.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";

const ORIGIN = "https://www.pointb-group.com";
const seo = JSON.parse(readFileSync("src/data/seo.json", "utf8"));
const html = readFileSync("dist/index.html", "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function swap(src, re, value) {
  if ((src.match(re) || []).length !== 1) throw new Error(`prerender: не знайдено рівно один збіг для ${re}`);
  return src.replace(re, () => value);
}


// perf (№161): legacy.css (~380 КБ) не блокує перший малюнок: статичний каркас має власний інлайн-CSS, а React стартує, коли файл доїхав (див. src/main.tsx)
const CSS_LINK = /<link rel="stylesheet" href="(\/legacy\.css[^"]*)">/;
function asyncCss(src) {
  return src.replace(CSS_LINK, (_, href) => `<link rel="stylesheet" href="${href}" media="print" onload="this.media='all';window.__pbCss=1;var b=document.getElementById('pb-bg');b&&b.remove();window.dispatchEvent(new Event('pb:css'))"><noscript><link rel="stylesheet" href="${href}"></noscript>`).replace("</head>", '<style id="pb-bg">html{background:#111144}</style></head>');
}

// perf: чанки сторінки качаємо паралельно з основним бандлом, а не після нього (інакше: index.js → потім ServicePage → потім анімація)
const assetFiles = readdirSync("dist/assets");
const chunkUrl = (re) => { const f = assetFiles.find((x) => re.test(x)); return f ? `/assets/${f}` : ""; };
const PRELOAD = {
  keycrm: [/^ServicePage-.*\.js$/, /^LeadForm-.*\.js$/, /^keycrmVideo-.*\.js$/],
  "ai-bots": [/^ServicePage-.*\.js$/, /^LeadForm-.*\.js$/],
  analytics: [/^ServicePage-.*\.js$/, /^LeadForm-.*\.js$/],
  about: [/^AboutPage-.*\.js$/],
  cases: [/^CasesPage-.*\.js$/],
  contact: [/^ContactPage-.*\.js$/, /^LeadForm-.*\.js$/],
};
const preloadTags = (route) => (PRELOAD[route] || []).map(chunkUrl).filter(Boolean).map((u) => `<link rel="modulepreload" crossorigin href="${u}">`).join("");
const NAV_ACTIVE = { keycrm: "Послуги", "ai-bots": "Послуги", analytics: "Послуги", cases: "Кейси", about: "Про компанію", contact: "Контакти" };
const homeShell = existsSync("src/prerender/home-shell.html") ? readFileSync("src/prerender/home-shell.html", "utf8") : "";
const homeCss = existsSync("src/prerender/home-shell.css") ? readFileSync("src/prerender/home-shell.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").trim() : "";
const innerCss = `#pb-shell[data-kind=inner]{position:absolute!important;inset:0 0 auto 0!important;height:93px;background:#111144!important;border-bottom:1px solid rgba(201,211,255,.18);z-index:60}@media(max-width:639px){#pb-shell[data-kind=inner]{height:77px}}#pb-shell[data-kind=inner] .pbs-nav span{padding:8px 17.5px}`;
for (const [route, s] of Object.entries(seo)) {
  if (route === "index" || route.startsWith("__")) continue;
  let out = html;
  out = swap(out, /<title>[^<]*<\/title>/, `<title>${esc(s.title)}</title>`);
  out = swap(out, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(s.description)}" />`);
  out = swap(out, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(s.title)}" />`);
  out = swap(out, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(s.description)}" />`);
  out = swap(out, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${ORIGIN}/${route}" />`);
  if (s.noindex) out = swap(out, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="noindex,nofollow" />`);
  // Внутрішні сторінки: статична шапка (як на головній) видна одразу, до JS; hero малює React
  if (homeShell) {
    const active = NAV_ACTIVE[route] || "Головна";
    const hd = homeShell.slice(0, homeShell.indexOf('<div class="pbs-main">'))
      .replace('<span class="pbs-on">Головна</span>', "<span>Головна</span>")
      .replace(new RegExp(`<span>(${active}[^<]*)`), '<span class="pbs-on">$1');
    const guard = `<script>(function(){document.documentElement.classList.add("pbh-nohd");document.body.classList.add("pbh-nohd");var s=document.getElementById("pb-shell");if(!s)return;if(location.pathname.replace(/\\/+$/,"")!=="/${route}"||/[?&]noshell\\b/.test(location.search)){s.remove()}})()</script>`;
    out = swap(out, /<\/head>/, `<style>${homeCss}${innerCss}</style></head>`);
    out = swap(out, /<div id="root"><\/div>/, `<div id="root"></div><div id="pb-shell" data-kind="inner" aria-hidden="true" inert>${hd}</div>${guard}`);
  }
  if (homeShell) out = asyncCss(out);
  const pre = preloadTags(route);
  if (pre) out = swap(out, /<\/head>/, `${pre}</head>`);
  writeFileSync(`dist/${route}.html`, out);
}

// Головна: статичний перший екран (шапка + герой) просто в HTML — видно до того, як доїде JS-бандл.
// Заготовка — src/prerender/home-shell.{html,css} (ручна, розміри виміряні з реального героя); React знімає її (див. src/main.tsx), коли малює справжній.
if (existsSync("src/prerender/home-shell.html")) {
  const shell = readFileSync("src/prerender/home-shell.html", "utf8");
  const css = readFileSync("src/prerender/home-shell.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").trim();
  const src = readFileSync("src/components/HeroSection.tsx", "utf8");
  if (!src.includes("Впорядковуємо продажі, фінанси та рекламу — щоб ви") || !shell.includes("Впорядковуємо продажі, фінанси та рекламу — щоб ви")) {
    console.warn("prerender: УВАГА — заголовок героя змінився, онови src/prerender/home-shell.html");
  }
  const guard = `<script>(function(){document.documentElement.classList.add("pbh-nohd");document.body.classList.add("pbh-nohd");var s=document.getElementById("pb-shell");if(!s)return;if(location.pathname!=="/"||/[?&]noshell\\b/.test(location.search)){s.remove();return}window.__pbShell=1})()</script>`;
  let out = html;
  out = swap(out, /<\/head>/, `<style>${css}</style></head>`);
  out = swap(out, /<div id="root"><\/div>/, `<div id="root"></div><div id="pb-shell" aria-hidden="true" inert>${shell}</div>${guard}`);
  writeFileSync("dist/index.html", asyncCss(out));
}
console.log("prerender: готово");

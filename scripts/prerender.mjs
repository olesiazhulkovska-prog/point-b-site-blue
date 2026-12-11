// Після vite build: для кожної сторінки створює dist/<route>.html з власними title, description і canonical.
// Vercel (cleanUrls) віддає її за адресою /<route>, тож пошуковики бачать унікальні мета-дані без виконання JS.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const ORIGIN = "https://www.pointb-group.com";
const seo = JSON.parse(readFileSync("src/data/seo.json", "utf8"));
const html = readFileSync("dist/index.html", "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function swap(src, re, value) {
  if ((src.match(re) || []).length !== 1) throw new Error(`prerender: не знайдено рівно один збіг для ${re}`);
  return src.replace(re, () => value);
}

for (const [route, s] of Object.entries(seo)) {
  if (route === "index" || route.startsWith("__")) continue;
  let out = html;
  out = swap(out, /<title>[^<]*<\/title>/, `<title>${esc(s.title)}</title>`);
  out = swap(out, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(s.description)}" />`);
  out = swap(out, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(s.title)}" />`);
  out = swap(out, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(s.description)}" />`);
  out = swap(out, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${ORIGIN}/${route}" />`);
  if (s.noindex) out = swap(out, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="noindex,nofollow" />`);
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
  const guard = `<script>(function(){var s=document.getElementById("pb-shell");if(!s)return;if(location.pathname!=="/"||/[?&]noshell\\b/.test(location.search)){s.remove();return}window.__pbShell=1})()</script>`;
  let out = html;
  out = swap(out, /<\/head>/, `<style>${css}</style></head>`);
  out = swap(out, /<div id="root"><\/div>/, `<div id="root"></div><div id="pb-shell" aria-hidden="true" inert>${shell}</div>${guard}`);
  writeFileSync("dist/index.html", out);
}
console.log("prerender: готово");

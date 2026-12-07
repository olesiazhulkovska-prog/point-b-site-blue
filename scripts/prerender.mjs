// Після vite build: для кожної сторінки створює dist/<route>.html з власними title, description і canonical.
// Vercel (cleanUrls) віддає її за адресою /<route>, тож пошуковики бачать унікальні мета-дані без виконання JS.
import { readFileSync, writeFileSync } from "node:fs";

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
console.log("prerender: готово");

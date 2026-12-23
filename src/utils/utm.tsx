// @ts-nocheck
/* Відновлено з прод-збірки; імена та типи доводяться вручну. */

export const jv = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

export const G1 = "pointb_utm";

export function yv() {
  try {
    const n = new URLSearchParams(window.location.search),
      s = {};
    (jv.forEach((o) => {
      const i = n.get(o);
      i && (s[o] = i.slice(0, 200));
    }),
      Object.keys(s).length && sessionStorage.setItem(G1, JSON.stringify(s)));
  } catch {}
}

export function gv() {
  try {
    const n = sessionStorage.getItem(G1);
    return n ? JSON.parse(n) : {};
  } catch {
    return {};
  }
}

export const Sv = "./assets/6b437bf83d.webp";

export const Uv = "./assets/973cba63f3.webp";

export const vv = "./assets/1dc401828f.webp";

export const Nv = "./assets/1986e0175f.webp";

export const $A = [
  {
    id: "all",
    label: "Усі кейси",
  },
  {
    id: "wholesale",
    label: "Оптова торгівля",
  },
  {
    id: "production",
    label: "Виробництво",
  },
  {
    id: "solar",
    label: "Сонячна енергетика",
  },
  {
    id: "printing",
    label: "Поліграфія",
  },
];

/* №170: копію текстів кейсів прибрано зі збірки — єдине джерело /api/cases (див. SiteContext, CasesPage) */
export const yp = [];

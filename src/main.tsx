import "./effects";
import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/App";
import { yv as captureUtm } from "./utils/utm";

captureUtm();
const mount = () =>
  createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
/* №161: на сторінках зі статичним каркасом legacy.css вантажиться асинхронно — стартуємо React, коли стилі готові (але не довше 6 с) */
(() => {
  const link = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="legacy.css"]');
  if (!link || link.media !== "print") return mount();
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    mount();
  };
  if ((window as any).__pbCss) return go();
  window.addEventListener("pb:css", go, { once: true });
  setTimeout(() => { link.media = "all"; go(); }, 6000);
})();

/* статичний перший екран з HTML (див. scripts/prerender.mjs): знімаємо, коли справжній герой уже намальований */
(() => {
  const shell = document.getElementById("pb-shell");
  if (!shell) return;
  let tries = 0;
  const drop = () => {
    shell.remove();
    (window as any).__pbShell = 0; /* далі (повернення на головну в SPA) — звичайна вхідна анімація */
  };
  const check = () => {
    let ready: Element | null = document.querySelector("#root #hero-dark h1");
    if (shell.dataset.kind === "inner") {
      /* внутрішня сторінка: справжній h1 уже є і не напівпрозорий (вхідна анімація догравала) */
      const h = document.querySelector("#root main h1");
      ready = null;
      if (h) {
        let o = 1;
        for (let e: Element | null = h; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || "1");
        if (o > 0.98) ready = h;
      }
    }
    if (ready || ++tries > 100) {
      requestAnimationFrame(() => requestAnimationFrame(drop));
      return;
    }
    setTimeout(check, 50);
  };
  check();
})();

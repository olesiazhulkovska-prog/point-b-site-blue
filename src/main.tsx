import "./effects";
import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/App";
import { yv as captureUtm } from "./utils/utm";

captureUtm();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

/* статичний перший екран з HTML (див. scripts/prerender.mjs): знімаємо, коли справжній герой уже намальований */
(() => {
  const shell = document.getElementById("pb-shell");
  if (!shell) return;
  let tries = 0;
  const drop = () => shell.remove();
  const check = () => {
    const ready = document.querySelector("#root #hero-dark h1");
    if (ready || ++tries > 80) {
      requestAnimationFrame(() => requestAnimationFrame(drop));
      return;
    }
    setTimeout(check, 50);
  };
  check();
})();

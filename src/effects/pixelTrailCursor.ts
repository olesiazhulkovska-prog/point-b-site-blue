/* Помаранчевий слід за курсором — легка версія (canvas).
   Один canvas замість 30 DOM-елементів; цикл кадрів працює лише поки курсор рухається або слід згасає;
   нічого не створюється, доки мишка не рухалась; вимкнено на тач-екранах, при reduced-motion, у полях вводу й в адмінці. */
(() => {
  const w = window as any;
  if (w.__pbTrail) return;
  w.__pbTrail = 1;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;

  const COUNT = 22; /* точок у сліді */
  const SIZE = 14; /* діаметр першої точки, px */
  const STEP = 22; /* мс між сусідніми точками сліду */
  const IDLE = 140; /* мс без руху до початку згасання */
  const FADE = 450; /* мс згасання */
  const COLOR = "#F98513";
  const KEEP = COUNT * STEP + 120;

  let cv: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let dpr = 1;
  let raf = 0;
  let px = -1000;
  let py = -1000;
  let lastMove = 0;
  let blocked = false;
  let pts: { x: number; y: number; t: number }[] = [];

  const FIELD = "input,textarea,select,[contenteditable=''],[contenteditable='true']";
  const isBlocked = (t: EventTarget | null) => {
    if (document.getElementById("admin-logout-btn")) return true;
    const el = t instanceof Element ? t : null;
    return !!(el && el.closest(FIELD));
  };

  const ensure = () => {
    if (cv) return;
    cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
    ctx = cv.getContext("2d");
    document.body.appendChild(cv);
    size();
  };
  const size = () => {
    if (!cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
  };
  const clear = () => {
    if (ctx && cv) ctx.clearRect(0, 0, cv.width, cv.height);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    pts = [];
    clear();
  };

  /* позиція сліду на момент часу t (лінійна інтерполяція по збережених точках) */
  const at = (t: number) => {
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i - 1];
      const b = pts[i];
      if (a.t <= t && t <= b.t) {
        const k = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t);
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
    }
    return pts.length ? { x: pts[0].x, y: pts[0].y } : { x: px, y: py };
  };

  const frame = (now: number) => {
    raf = 0;
    if (!ctx || !cv) return;
    const idle = now - lastMove;
    const fade = idle < IDLE ? 1 : Math.max(0, 1 - (idle - IDLE) / FADE);
    pts.push({ x: px, y: py, t: now });
    while (pts.length > 2 && pts[1].t < now - KEEP) pts.shift();
    clear();
    if (fade <= 0 || blocked) {
      pts = [];
      return;
    }
    ctx.fillStyle = COLOR;
    for (let i = COUNT - 1; i >= 0; i--) {
      const p = at(now - i * STEP);
      const prog = i / COUNT;
      const s = (SIZE / 2) * (1 - prog * 0.5);
      ctx.globalAlpha = (1 - prog) * fade;
      ctx.beginPath();
      ctx.arc(p.x * dpr, p.y * dpr, s * dpr, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      blocked = isBlocked(e.target);
      if (blocked) {
        if (raf || pts.length) stop();
        return;
      }
      ensure();
      if (!pts.length) {
        px = e.clientX;
        py = e.clientY;
        pts.push({ x: px, y: py, t: performance.now() });
      }
      px = e.clientX;
      py = e.clientY;
      lastMove = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", stop);
  document.documentElement.addEventListener("mouseleave", stop);
  addEventListener("blur", stop);
  addEventListener("resize", size, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden && stop());
})();

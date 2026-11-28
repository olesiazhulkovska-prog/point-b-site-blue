/* Легка поява карток «Три напрямки роботи» на телефонах: підйом 18px + прозорість, один раз при вході в екран.
   Працює і на iOS (без scroll-driven animations). Приховуємо лише після того, як ефект «озброєно» (клас rv-arm),
   тож без JS картки завжди видно. */
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const mq = window.matchMedia("(max-width:767px)");
  const reduce = window.matchMedia("(prefers-reduced-motion:reduce)");
  let io: IntersectionObserver | null = null;
  const seen = new WeakSet<Element>();
  const scan = () => {
    if (!mq.matches || reduce.matches || !("IntersectionObserver" in window)) return;
    if (!io) {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              (e.target as HTMLElement).classList.add("rv-in");
              io!.unobserve(e.target);
            }
          }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
    }
    document.querySelectorAll<HTMLElement>(".ab-dir > button").forEach((b) => {
      if (seen.has(b)) return;
      seen.add(b);
      b.classList.add("rv-arm");
      io!.observe(b);
    });
  };
  let t = 0;
  const sched = () => {
    clearTimeout(t);
    t = window.setTimeout(scan, 60);
  };
  const start = () => {
    scan();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}

import React from "react";
import { ArrowRight } from "lucide-react";
import { useSite } from "../context/SiteContext";
import "./NotFoundPage.css";

/* Лінії зв'язку: ліві й праві «обірвані» біля числа 404. Права сторона — дзеркало лівої. */
const LEFT_D = [
  "M0 200 H260 L300 240 H400",
  "M0 330 H120 L160 370 H350",
  "M0 480 H200 L240 520 H410",
  "M0 640 H300 L336 604 H380",
];
const BRIDGE_D = ["M400 240 H1040", "M350 370 H1090"];
const M_LEFT = ["M28 0 V230 L48 250 V330", "M28 800 V620 L48 600 V520"];
const M_BRIDGE = ["M48 330 V520"];

/* кінцева точка шляху з команд M/L/H/V */
const endPoint = (d: string): [number, number] => {
  let x = 0,
    y = 0;
  const re = /([MLHV])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) {
    if (m[1] === "H") x = +m[2];
    else if (m[1] === "V") y = +m[2];
    else {
      x = +m[2];
      y = +m[3];
    }
  }
  return [x, y];
};

const Lines = ({ mobile }: { mobile?: boolean }) => {
  const vb = mobile ? "0 0 400 800" : "0 0 1440 900";
  const left = mobile ? M_LEFT : LEFT_D;
  const bridges = mobile ? M_BRIDGE : BRIDGE_D;
  const mirror = mobile ? "translate(400 0) scale(-1 1)" : "translate(1440 0) scale(-1 1)";
  const sides = [
    { k: "l", t: undefined as string | undefined },
    { k: "r", t: mirror },
  ];
  return (
    <svg className={"nf-lines" + (mobile ? " nf-lines--m" : "")} viewBox={vb} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {sides.map((s) => (
        <g key={s.k} transform={s.t}>
          {left.map((d, i) => (
            <path key={"b" + i} d={d} className="nf-ln" />
          ))}
          {left.map((d, i) => (
            <path
              key={"p" + i}
              d={d}
              pathLength={1}
              className={"nf-pulse" + (s.k === "r" ? " nf-pulse--r" : "")}
              style={{ animationDuration: 3.6 + i * 0.7 + "s", animationDelay: -(i * 1.1 + (s.k === "r" ? 1.7 : 0)) + "s" }}
            />
          ))}
          {left.map((d, i) => {
            const [x, y] = endPoint(d);
            return <circle key={"n" + i} cx={x} cy={y} r={3.5} className="nf-node" style={{ animationDelay: -(i * 0.9 + (s.k === "r" ? 0.6 : 0)) + "s" }} />;
          })}
        </g>
      ))}
      {bridges.map((d, i) => (
        <path key={"br" + i} d={d} pathLength={1} className="nf-bridge" style={{ transitionDelay: i * 0.12 + "s" }} />
      ))}
    </svg>
  );
};

/* Маскот: оригінальне зображення (очі зафарбовані фоном візора), очі — окремі помаранчеві дуги поверх. */
const Mascot = React.forwardRef<HTMLDivElement>((_, ref) => (
  <div className="nf-m" ref={ref}>
    <div className="nf-m__in">
      <picture>
        <source srcSet="./mascot-404.webp" type="image/webp" />
        <img src="./mascot-404.png" width={478} height={640} alt="" decoding="async" draggable={false} />
      </picture>
      <svg viewBox="0 0 478 640" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="nfGlow">
            <stop offset="0" stopColor="#F98513" stopOpacity=".8" />
            <stop offset=".55" stopColor="#F98513" stopOpacity=".18" />
            <stop offset="1" stopColor="#F98513" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nfCore">
            <stop offset="0" stopColor="#FFC766" />
            <stop offset=".6" stopColor="#FF9F22" />
            <stop offset="1" stopColor="#F98513" />
          </radialGradient>
        </defs>
        <g className="nf-eyes">
          <g className="nf-eye" transform="translate(238.6 162.6)">
            <ellipse className="nf-halo" rx="28" ry="38" fill="url(#nfGlow)" />
            <ellipse className="nf-ev" rx="8.5" ry="15" fill="url(#nfCore)" />
            <path className="nf-es" d="M-18 9 Q0 -17 18 9" />
          </g>
          <g className="nf-eye" transform="translate(328.2 156.1)">
            <ellipse className="nf-halo" rx="28" ry="38" fill="url(#nfGlow)" />
            <ellipse className="nf-ev" rx="8.5" ry="15" fill="url(#nfCore)" />
            <path className="nf-es" d="M-18 9 Q0 -17 18 9" />
          </g>
        </g>
      </svg>
    </div>
  </div>
));

export const NotFoundPage = () => {
  const { navigateTo } = useSite();
  const root = React.useRef<HTMLElement>(null);
  const mascot = React.useRef<HTMLDivElement>(null);
  const btn = React.useRef<HTMLAnchorElement>(null);
  const [mode, setMode] = React.useState<"idle" | "link" | "done">("idle");
  const modeRef = React.useRef(mode);
  modeRef.current = mode;
  const timers = React.useRef<number[]>([]);
  const lockGaze = React.useRef(false);

  React.useEffect(() => {
    const el = root.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduced) return;
    let raf = 0;
    let px = 0,
      py = 0,
      has = false,
      last = performance.now();
    const aim = (x: number, y: number) => {
      const m = mascot.current;
      if (!m) return;
      const r = m.getBoundingClientRect();
      const cx = r.left + r.width * 0.57,
        cy = r.top + r.height * 0.24;
      const dx = x - cx,
        dy = y - cy;
      el.style.setProperty("--ex", (9 * Math.tanh(dx / 260)).toFixed(2) + "px");
      el.style.setProperty("--ey", (6.5 * Math.tanh(dy / 260)).toFixed(2) + "px");
    };
    const tick = () => {
      raf = 0;
      if (lockGaze.current) return;
      aim(px, py);
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      has = true;
      last = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    /* кліпання */
    let blinkT = 0;
    const blink = () => {
      el.classList.add("is-blink");
      window.setTimeout(() => el.classList.remove("is-blink"), 130);
      blinkT = window.setTimeout(blink, 2200 + Math.random() * 3200);
    };
    blinkT = window.setTimeout(blink, 1600);
    /* «розгублений» погляд, коли курсор давно не рухався (і на тачпристроях) */
    const idle = window.setInterval(() => {
      if (lockGaze.current || document.hidden) return;
      if (has && performance.now() - last < 3000) return;
      const m = mascot.current;
      if (!m) return;
      const r = m.getBoundingClientRect();
      aim(r.left + r.width * (0.2 + Math.random() * 0.8) + (Math.random() - 0.5) * 400, r.top + r.height * (Math.random() * 0.6));
    }, 1900);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      clearTimeout(blinkT);
      clearInterval(idle);
    };
  }, []);

  React.useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  /* на 404 фон сторінки під футером — той самий суцільний колір, без шва й пунктирної лінії */
  React.useEffect(() => {
    document.documentElement.classList.add("nf-page");
    return () => document.documentElement.classList.remove("nf-page");
  }, []);

  const point = () => {
    const el = root.current,
      b = btn.current;
    if (!el || !b || modeRef.current !== "idle") return;
    const m = mascot.current;
    if (!m) return;
    lockGaze.current = true;
    const r = m.getBoundingClientRect(),
      br = b.getBoundingClientRect();
    const dx = br.left + br.width / 2 - (r.left + r.width * 0.57),
      dy = br.top + br.height / 2 - (r.top + r.height * 0.24);
    el.style.setProperty("--ex", (9 * Math.tanh(dx / 260)).toFixed(2) + "px");
    el.style.setProperty("--ey", (6.5 * Math.tanh(dy / 260)).toFixed(2) + "px");
    el.classList.add("is-point");
  };
  const unpoint = () => {
    lockGaze.current = false;
    root.current?.classList.remove("is-point");
  };

  const go = (e: React.MouseEvent) => {
    e.preventDefault();
    if (modeRef.current !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      navigateTo("index");
      return;
    }
    lockGaze.current = true;
    root.current?.classList.remove("is-point");
    root.current?.style.setProperty("--ex", "0px");
    root.current?.style.setProperty("--ey", "0px");
    setMode("link");
    timers.current.push(window.setTimeout(() => setMode("done"), 1050));
    timers.current.push(window.setTimeout(() => navigateTo("index"), 1600));
  };

  return (
    <section className={"nf nf--" + mode} ref={root}>
      <div className="nf-grid" aria-hidden="true" />
      <Lines />
      <Lines mobile />
      <div className="nf-inner">
        <div className="nf-num" role="img" aria-label="404">
          <span className="nf-d" aria-hidden="true">4</span>
          <Mascot ref={mascot} />
          <span className="nf-d" aria-hidden="true">4</span>
        </div>
        <div role="heading" aria-level={1} className="nf-title">Навіть системи іноді збиваються з маршруту</div>
        <p className="nf-desc">Цю сторінку не знайдено. Але ми знаємо, як повернути вас у правильну точку</p>
        <a
          ref={btn}
          href="#/"
          className="nf-cta"
          onClick={go}
          onMouseEnter={point}
          onMouseLeave={unpoint}
          onFocus={point}
          onBlur={unpoint}
          aria-live="polite"
        >
          <span className="nf-cta__t">{mode === "idle" ? "На головну" : mode === "link" ? "З’єднуємо…" : "З’єднано"}</span>
          <span className="nf-cta__ic" aria-hidden="true">
            <ArrowRight className="w-5 h-5" />
          </span>
          <i className="nf-cta__bar" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};

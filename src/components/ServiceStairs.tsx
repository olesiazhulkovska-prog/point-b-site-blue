import React from "react";
import {
  CheckCircle2, Eye, Gauge, GraduationCap, Heart, ListChecks, Plug, Rocket, SlidersHorizontal, TrendingUp, Workflow, Zap,
} from "lucide-react";
import "./ServiceStairs.css";

const RULES: [RegExp, React.ElementType][] = [
  [/лояльн/i, Heart],
  [/конверс/i, TrendingUp],
  [/швидк|реакц/i, Zap],
  [/навантаж/i, Gauge],
  [/прозор/i, Eye],
  [/навчаємо/i, GraduationCap],
  [/excel|папер/i, ListChecks],
  [/кастомн/i, SlidersHorizontal],
  [/інтегру/i, Plug],
  [/воронк/i, Workflow],
  [/впроваджу|проєкту/i, Rocket],
];
const FALLBACK = [Rocket, Workflow, SlidersHorizontal, Plug, CheckCircle2];
const iconFor = (t: string, i: number): React.ElementType =>
  RULES.find(([re]) => re.test(t))?.[1] ?? FALLBACK[i % FALLBACK.length];

/**
 * «Результат»: сходинки від першої до останньої, маскот перестрибує
 * з кроку на крок, поки блок прокручується в екран.
 */
export function ServiceStairs({ items }: { items: string[] }) {
  const n = items.length;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const stepRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = React.useState(0);
  const [base, setBase] = React.useState(0);
  const activeRef = React.useRef(0);
  const publishRef = React.useRef<(() => void) | null>(null);
  activeRef.current = active;

  // крок змінюється сам, лише коли блок уже доскролено в екран: спочатку стоїть на першому, далі йде по черзі
  React.useEffect(() => {
    let timer = 0;
    let started = false;
    const STEP_MS = window.matchMedia("(max-width:767px)").matches ? 2700 : 4400;
    const stop = () => {
      window.clearTimeout(timer);
      window.clearInterval(timer);
      started = false;
    };
    const check = () => {
      const el = (rootRef.current?.closest("section") as HTMLElement | null) ?? rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      const need = Math.min(r.height * 0.9, vh * 0.8);
      if (r.bottom < 0 || r.top > vh) {
        if (started || timer) stop();
        setActive(0);
        return;
      }
      if (!started && overlap >= need) {
        started = true;
        timer = window.setTimeout(() => {
          let k = 0;
          const tick = () => {
            k += 1;
            setActive(k);
            if (k < n - 1) timer = window.setTimeout(tick, STEP_MS);
          };
          tick();
        }, 1200);
      }
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      stop();
    };
  }, [n]);

  // справжній 3D-маскот (point-b-bot.js): віддаємо йому координати активної сходинки
  React.useEffect(() => {
    const publish = () => {
      const el = stepRefs.current[activeRef.current];
      const root = rootRef.current;
      if (!el || !root) return;
      const rr = root.getBoundingClientRect();
      const vis = rr.top < window.innerHeight * 0.82 && rr.bottom > window.innerHeight * 0.12;
      const mobile = window.matchMedia("(max-width:767px)").matches;
      const h = mobile ? 92 : 110;
      const r = el.getBoundingClientRect();
      const lands = (el2: HTMLElement) =>
        el2.getBoundingClientRect().left + el2.getBoundingClientRect().width * (activeRef.current === n - 1 ? 0.38 : 0.5);
      const launches = (el2: HTMLElement) => el2.getBoundingClientRect().left + el2.getBoundingClientRect().width * 0.68;
      const idx = activeRef.current;
      const prev = idx > 0 ? stepRefs.current[idx - 1] : null;
      const x = mobile ? r.right - 14 - h * 0.3 : lands(el);
      const lx = mobile ? x : prev ? launches(prev) : x;
      (window as any).__pbStairs = {
        on: vis,
        i: activeRef.current,
        x: x + window.scrollX,
        lx: lx + window.scrollX,
        yDoc: r.top + window.scrollY + 3,
        s: h / 3.3,
        fast: mobile,
        yMin: Math.min(...stepRefs.current.map((e) => (e ? e.getBoundingClientRect().top + window.scrollY + 3 : 1e9))),
        yMax: Math.max(...stepRefs.current.map((e) => (e ? e.getBoundingClientRect().top + window.scrollY + 3 : 0))),
      };
      window.dispatchEvent(new Event("pb:stairs"));
    };
    publishRef.current = publish;
    publish();
    const t = window.setInterval(() => {
      publish();
    }, 400);
    window.addEventListener("scroll", publish, { passive: true });
    window.addEventListener("resize", publish);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("scroll", publish);
      window.removeEventListener("resize", publish);
      (window as any).__pbStairs = { on: false };
      window.dispatchEvent(new Event("pb:stairs"));
    };
  }, [n]);
  React.useEffect(() => {
    publishRef.current?.();
  }, [active]);

  // сходинки мають зростати за будь-якої довжини тексту: базова висота = найвищий природний вміст
  React.useLayoutEffect(() => {
    const measure = () => {
      if (window.matchMedia("(max-width:767px)").matches) {
        setBase(0);
        return;
      }
      const els = stepRefs.current.filter(Boolean) as HTMLElement[];
      els.forEach((e) => (e.style.minHeight = "0px"));
      const h = Math.max(0, ...els.map((e) => e.offsetHeight));
      els.forEach((e) => (e.style.minHeight = ""));
      setBase((b) => (Math.abs(b - h) < 1 ? b : h));
    };
    measure();
    window.addEventListener("resize", measure);
    try {
      (document as any).fonts?.ready?.then(measure);
    } catch {
      /* ignore */
    }
    return () => window.removeEventListener("resize", measure);
  }, [items]);

  // пунктирна траєкторія стрибків (десктоп): від сходинки до сходинки по дузі
  const [trail, setTrail] = React.useState<string[]>([]);
  React.useLayoutEffect(() => {
    const calcTrail = () => {
      const pts = stepRefs.current.map((el, i) => {
        if (!el) return null;
        return {
          land: el.offsetLeft + el.offsetWidth * (i === n - 1 ? 0.38 : 0.5),
          launch: el.offsetLeft + el.offsetWidth * 0.68,
          y: el.offsetTop + 3,
        };
      });
      const d: string[] = [];
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        if (!a || !b) continue;
        d.push(
          `M${a.launch},${a.y} Q${(a.launch + b.land) / 2},${(a.y + b.y) / 2 - (Math.max(0, a.y - b.y) + 72)} ${b.land},${b.y}`,
        );
      }
      setTrail(d);
    };
    calcTrail();
    window.addEventListener("resize", calcTrail);
    return () => window.removeEventListener("resize", calcTrail);
  }, [n, base]);


  return (
    <div className="pbst" ref={rootRef} style={{ ["--n" as any]: n, ["--base" as any]: base ? `${base}px` : undefined } as React.CSSProperties}>
      <ol className="pbst__steps">
        {items.map((t, i) => (
          <li
            key={i}
            ref={(el) => {
              stepRefs.current[i] = el as unknown as HTMLDivElement;
            }}
            className={`pbst__step${i === active ? " is-on" : ""}${i < active ? " is-done" : ""}`}
            style={{ ["--i" as any]: i } as React.CSSProperties}
          >
            {i === n - 1 && (
              <span className="pbst__flag" aria-hidden="true">
                Результат
              </span>
            )}
            <span className="pbst__n" aria-hidden="true">
              {React.createElement(iconFor(t, i), { size: 38, strokeWidth: 1.6 })}
            </span>
            {(() => {
              const [head, ...rest] = t.split(" | ");
              return rest.length ? (
                <span className="pbst__t">
                  <b className="pbst__main">{head}</b>
                  <span className="pbst__sub">{rest.join(" | ")}</span>
                </span>
              ) : (
                <span className="pbst__t">{t}</span>
              );
            })()}
          </li>
        ))}
      </ol>
      <svg className="pbst__trail" aria-hidden="true">
        <defs>
          {trail.map((d, i) => (
            <mask key={i} id={`pbst-m${i}`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="4000">
              <path d={d} pathLength={1} className={`pbst__reveal${i < active ? " is-on" : ""}`} />
            </mask>
          ))}
        </defs>
        {trail.map((d, i) => (
          <path key={i} d={d} mask={`url(#pbst-m${i})`} />
        ))}
      </svg>
    </div>
  );
}

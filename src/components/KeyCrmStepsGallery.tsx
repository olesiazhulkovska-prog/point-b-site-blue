import React from "react";
import "./KeyCrmStepsGallery.css";
import { KeyCrmStepArt } from "./KeyCrmStepArt";

export interface StepItem {
  step?: string;
  title: string;
  desc?: string;
  badge?: string;
  result?: string;
}

const EXPAND = 1.95;
const SHRINK = 0.9;

const tracks = (count: number, active: number | null) =>
  Array.from({ length: count }, (_, i) =>
    active === null ? "1fr" : i === active ? `${EXPAND}fr` : `${SHRINK}fr`,
  ).join(" ");

/**
 * «Що ми робимо» на сторінці keyCRM: сітка карток. Картка під курсором
 * розкривається (росте її рядок і колонка), решта поступаються місцем.
 * Hover, фокус (Tab + стрілки) і тап на дотикових екранах.
 */
export function KeyCrmStepsGallery({ items }: { items: StepItem[] }) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tileRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const touch = React.useRef(false);
  const [active, setActive] = React.useState<number | null>(null);
  /* №181: наведення спрацьовує після короткої паузи — курсор, що пролітає через плитки, не запускає анімацію розкладки на кожній */
  const hoverT = React.useRef<number | undefined>(undefined);
  const hoverTo = (i: number | null) => {
    window.clearTimeout(hoverT.current);
    if (i === null) setActive(null);
    else hoverT.current = window.setTimeout(() => setActive(i), 90);
  };
  React.useEffect(() => () => window.clearTimeout(hoverT.current), []);
  const [width, setWidth] = React.useState(1000);
  const [footH, setFootH] = React.useState(170);
  // desktop: нижня межа ілюстрації в розкритій картці = верх підпису з описом (щоб вона росла разом із карткою)
  const [onB, setOnB] = React.useState<number | null>(null);
  const [vh, setVh] = React.useState(typeof window !== "undefined" ? window.innerHeight : 900);
  React.useEffect(() => {
    const f = () => setVh(window.innerHeight);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || 1000);
    measure();
    if (!("ResizeObserver" in window)) {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mode = width >= 900 ? 3 : width >= 560 ? 2 : 1;
  // phone: the first card starts open, so it is clear the cards expand
  const didInit = React.useRef(false);
  React.useEffect(() => {
    if (mode === 1 && !didInit.current) {
      didInit.current = true;
      setActive(0);
    }
  }, [mode]);
  React.useLayoutEffect(() => {
    if (mode !== 1) return;
    let m = 0;
    tileRefs.current.forEach((el) => {
      const cap = el?.querySelector(".pbg-cap") as HTMLElement | null;
      const desc = el?.querySelector(".pbg-desc") as HTMLElement | null;
      if (cap && desc) m = Math.max(m, Math.ceil(cap.offsetHeight + desc.scrollHeight + 12 + 16));
    });
    if (m) setFootH(m);
  }, [width, mode]);
  React.useEffect(() => {
    if (mode !== 3 || active === null) return;
    const foot = tileRefs.current[active]?.querySelector(".pbg-foot") as HTMLElement | null;
    if (!foot) return;
    // низ ілюстрації стежить за верхом підпису в реальному часі, поки той розкривається,
    // щоб після росту картки ілюстрація не «відходила назад» стрибком
    const upd = () => setOnB((b) => {
      const v = Math.ceil(foot.offsetHeight) + 24 + 14 + 16;
      return Math.abs(b - v) < 1 ? b : v;
    });
    upd();
    if (typeof ResizeObserver === "undefined") {
      const t = window.setTimeout(upd, 650);
      return () => window.clearTimeout(t);
    }
    const ro = new ResizeObserver(upd);
    ro.observe(foot);
    return () => ro.disconnect();
  }, [active, mode, width, vh]);
  const cols = mode;
  const rows = Math.ceil(items.length / cols);

  const gridStyle: React.CSSProperties = { gap: mode === 3 ? 16 : 12 };
  let tileH = 0;
  if (mode === 1) {
    const open = 52 + Math.round(Math.max(120, (width - 36) * 0.717)) + 14 + footH;
    gridStyle.height = "auto";
    gridStyle.gridTemplateColumns = "1fr";
    gridStyle.display = "block";
    tileH = open;
  } else {
    gridStyle.height =
      mode === 3
        ? Math.max(420, Math.min(700, Math.round(width * 0.52), vh - 200))
        : Math.round(rows * Math.max(190, width * 0.32));
    const ac = active === null ? null : active % cols;
    const ar = active === null ? null : Math.floor(active / cols);
    gridStyle.gridTemplateColumns = tracks(cols, ac);
    gridStyle.gridTemplateRows = tracks(rows, ar);
  }

  const artBottom = footH + 14;
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "Escape") return setActive(null);
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      return setActive(active === i ? null : i);
    }
    const step = (
      {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: cols,
        ArrowUp: -cols,
      } as Record<string, number>
    )[e.key];
    if (step === undefined) return;
    const next = i + step;
    if (next < 0 || next >= items.length) return;
    e.preventDefault();
    tileRefs.current[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      style={
        mode === 1
          ? ({ "--artb": `${artBottom}px` } as React.CSSProperties)
          : mode === 3 && onB
            ? ({ "--ab-on": `${onB}px` } as React.CSSProperties)
            : undefined
      }
      className={`pbg${mode === 1 ? " m1" : mode === 2 ? " m2" : ""}${mode === 3 && ((gridStyle.height as number) - 16) / 2 < 290 ? " pbg-s" : ""}`}
      onBlur={(e) => {
        if (
          !touch.current &&
          !rootRef.current?.contains(e.relatedTarget as Node)
        )
          setActive(null);
      }}
    >
      <div
        className="pbg-grid"
        role="list"
        style={gridStyle}
        onMouseLeave={() => !touch.current && hoverTo(null)}
      >
        {items.map((it, i) => {
          const num = (it.step && it.step.match(/\d+/)?.[0]) || `0${i + 1}`;
          return (
            <div
              key={i}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              className={`pbg-tile${active === i || mode === 1 ? " on" : ""}`}
              style={mode === 1 ? ({ height: tileH, "--i": Math.min(i, 5) } as React.CSSProperties) : undefined}
              role="listitem"
              tabIndex={0}
              aria-label={`Крок ${num}: ${it.title}`}
              onMouseEnter={() => !touch.current && hoverTo(i)}
              onFocus={() => {
                if (!touch.current) setActive(i);
              }}
              onPointerDown={(e) => {
                touch.current = e.pointerType !== "mouse";
              }}
              onClick={() => {
                /* touch: toggle on a real tap (click), so starting a scroll on a card no longer opens it and shifts the page */
                if (touch.current) setActive(active === i ? null : i);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <div className="pbg-top">
                <span className="pbg-n">{num}</span>
              </div>
              <div className="pbg-art">
                <KeyCrmStepArt index={i} />
              </div>
              <div className="pbg-foot">
                <div className="pbg-cap">{it.title}</div>
                {it.result ? <p className="pbg-res">{it.result}</p> : null}
                <p className="pbg-desc">{it.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

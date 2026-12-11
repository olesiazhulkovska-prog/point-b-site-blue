// @ts-nocheck
import * as React from "react";
import { siViber } from "simple-icons";
import "./AboutHeroScene.css";

/* Hero «Про компанію»: одна думка на екран — розділи самої CRM, які перемикаються:
   Огляд → Замовлення (всередині AI-агент веде діалог і оформлює замовлення) → Клієнти → Склад → Аналітика.
   Кожен розділ тримається не менше 5 с (як у №128). HTML + CSS + SVG, без бібліотек.
   Розділи можна перемикати кліком (тоді тримаємо довше й ідемо далі). Стан: sec — активний розділ, s — крок діалогу всередині «Замовлення». */

const HOLD = [5000, 13500, 5000, 5000, 5000]; /* тривалість розділів, мс */
const CHAT_AT = [600, 2200, 3800, 6600, 8200, 9600]; /* кроки діалогу від початку розділу «Замовлення» */

/* монохромні іконки месенджерів (currentColor) */
const SV = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const Insta = () => (
  <svg {...SV}><rect x="6.5" y="6.5" width="19" height="19" rx="5.6" /><circle cx="16" cy="16" r="4.4" /><circle cx="21.4" cy="10.6" r=".6" fill="currentColor" /></svg>
);
const Tg = () => (
  <svg {...SV}><path d="M26 7 5.8 14.9c-.8.3-.8 1.3 0 1.6l5.1 1.7 2 6.2c.2.6.9.8 1.4.4l2.9-2.4 5 3.7c.6.4 1.4.1 1.6-.6L27 8.2c.2-.9-.4-1.5-1-1.2Z" /><path d="m11 18.2 11.6-8.6-8.7 10.2" /></svg>
);
const Wa = () => (
  <svg {...SV}><path d="M16 6.2a9.8 9.8 0 0 0-8.4 14.8L6.2 25.8l4.9-1.3A9.8 9.8 0 1 0 16 6.2Z" /><path d="M12.3 11.4c.4-.6 1-.5 1.2 0l.9 2c.1.3 0 .6-.2.8l-.6.7c.7 1.4 1.8 2.4 3.3 3.1l.7-.7c.2-.2.6-.3.8-.1l2 1c.5.3.5.8 0 1.3-1 1-2.4 1.3-3.8.6-2.6-1.2-4.4-3.2-5.2-5.1-.3-.9-.2-2.1.9-2.9Z" fill="currentColor" stroke="none" /></svg>
);
const Vb = () => (
  <svg viewBox="-3.4 -3.4 30.8 30.8" fill="currentColor" aria-hidden="true"><path d={siViber.path} /></svg>
);
const ICONS = [Insta, Tg, Wa, Vb];
export const CHANNEL_ICONS = ICONS;

const NAV = ["Огляд", "Замовлення", "Клієнти", "Склад", "Аналітика"];
const LEADS = [
  ["Андрій М.", "Нова", "2 480 ₴", 0],
  ["Олена К.", "Нова", "1 240 ₴", 1],
  ["Ірина Л.", "В роботі", "3 150 ₴", 2],
  ["Тарас Д.", "В роботі", "890 ₴", 3],
];
const CLIENTS = [
  ["Наталя Т.", "5 замовлень", "5 600 ₴", 1],
  ["Олег С.", "3 замовлення", "1 760 ₴", 2],
  ["Ірина Л.", "2 замовлення", "3 150 ₴", 0],
  ["Марія Ш.", "1 замовлення", "1 890 ₴", 3],
];
const STOCK = [
  ["Сорочка, M", 14, 78],
  ["Куртка, L", 6, 34],
  ["Набір, 2 шт", 23, 100],
  ["Худі, S", 9, 50],
];

export const AboutHeroScene = () => {
  const root = React.useRef(null);
  const [sec, setSec] = React.useState(0);
  const [s, setS] = React.useState(0);
  const secRef = React.useRef(0);
  const goRef = React.useRef(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timers = [];
    let visible = true;
    let tabOn = !document.hidden;
    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    /* показати розділ i; далі автоматично йдемо до наступного. manual — людина сама вибрала розділ: тримаємо довше */
    const playFrom = (i, manual) => {
      clear();
      secRef.current = i;
      setSec(i);
      setS(0);
      if (reduced) {
        if (i === 1) setS(6);
        return;
      }
      if (i === 1) CHAT_AT.forEach((t, k) => timers.push(setTimeout(() => setS(k + 1), t)));
      const dur = manual ? Math.max(HOLD[i], 12000) : HOLD[i];
      timers.push(setTimeout(() => playFrom((i + 1) % HOLD.length, false), dur));
    };
    goRef.current = (i) => {
      if (i === secRef.current && !reduced) return;
      playFrom(i, true);
    };
    const sync = () => (visible && tabOn ? playFrom(secRef.current, false) : clear());
    let io;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (es) => {
          const vis = es.some((e) => e.isIntersecting);
          if (vis !== visible) {
            visible = vis;
            sync();
          }
        },
        { threshold: 0.15 },
      );
      io.observe(el);
    }
    const onVis = () => {
      const t = !document.hidden;
      if (t !== tabOn) {
        tabOn = t;
        sync();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    sync();
    return () => {
      clear();
      io && io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const go = (i) => goRef.current && goRef.current(i);
  const key = (i) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      go(i);
    }
  };

  const v = (i) => "abx__v" + (sec === i ? " is-on" : "");
  const m = (k) => (s >= k ? " is-on" : "");
  /* s: 1 питання клієнта · 2 агент друкує · 3 відповідь · 4 «Так, оформлюйте» · 5 «Готово…» · 6 замовлення створено */

  return (
    <div className="abx" ref={root}>
      <div className="abx__stage">
        {/* канали */}
        <div className="abx__ch">
          <span className="abx__chl">Канали комунікації</span>
          <div className="abx__chi">
            {ICONS.map((I, i) => (
              <span key={i} className="abx__i"><I /></span>
            ))}
          </div>
        </div>

        {/* CRM */}
        <div className="abx__crm">
          <div className="abx__top"><i /><b>POINT B / CRM workspace</b></div>
          <div className="abx__body">
            <div className="abx__tabs">
              {NAV.map((n, i) => (
                <span key={n} role="button" tabIndex={0} aria-label={n} aria-current={i === sec} className={"abx__tab" + (i === sec ? " is-act" : "")} onClick={() => go(i)} onKeyDown={key(i)}>{i === sec ? n : ""}</span>
              ))}
            </div>
            <ul className="abx__nav">
              {NAV.map((n, i) => (
                <li key={n} role="button" tabIndex={0} aria-current={i === sec} className={i === sec ? "is-act" : ""} onClick={() => go(i)} onKeyDown={key(i)}>{n}</li>
              ))}
            </ul>
            <div className="abx__main">
              <div className="abx__views">
                {/* 0 · Огляд */}
                <div className={v(0)}>
                  <div className="abx__kpis">
                    <span><b>3</b>Нові заявки</span>
                    <span><b>4</b>В роботі</span>
                    <span><b>12</b>Успішні</span>
                  </div>
                  <div className="abx__list">
                    <span className="abx__lt">Останні заявки</span>
                    {LEADS.map(([a, st, sum, c]) => {
                      const I = ICONS[c];
                      return (
                        <span className="abx__row" key={a}>
                          <span className="abx__ri"><I /></span>
                          <b>{a}</b>
                          <em>{st}</em>
                          <i>{sum}</i>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* 1 · Замовлення — тут агент веде діалог */}
                <div className={v(1)}>
                  <div className="abx__ai">
                    <div className="abx__ah"><i />AI-агент</div>
                    <div className="abx__chat">
                      <div className={"abx__m abx__m--c" + m(1)}>Чи є розмір M? Скільки коштує доставка до Одеси?</div>
                      <div className={"abx__m abx__m--b" + (s >= 2 ? " is-on" : "") + (s === 2 ? " is-typing" : "")}>
                        <span className="abx__typing"><i /><i /><i /></span>
                        <span className="abx__tx">Вітаю!<br />Так, розмір M є в наявності, доставка до Одеси коштує 70 ₴. Оформити замовлення?</span>
                      </div>
                      <div className={"abx__m abx__m--c" + m(4)}>Так, оформлюйте</div>
                      <div className={"abx__m abx__m--b" + m(5)}>Готово, замовлення оформлено. Надішлю ТТН сюди, щойно відправимо.</div>
                    </div>
                  </div>
                  <div className={"abx__made" + m(6)}>
                    <span className="abx__ck"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9" /></svg></span>
                    <span>Замовлення створено в CRM<small>Марія Ш. · 1 890 ₴</small></span>
                  </div>
                </div>

                {/* 2 · Клієнти */}
                <div className={v(2)}>
                  <div className="abx__list">
                    <span className="abx__lt">Клієнти</span>
                    {CLIENTS.map(([a, n, sum, c]) => {
                      const I = ICONS[c];
                      return (
                        <span className="abx__row" key={a}>
                          <span className="abx__ri"><I /></span>
                          <b>{a}</b>
                          <em>{n}</em>
                          <i>{sum}</i>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* 3 · Склад */}
                <div className={v(3)}>
                  <div className="abx__list">
                    <span className="abx__lt">Залишки на складі</span>
                    {STOCK.map(([a, n, w]) => (
                      <span className="abx__stk" key={a}>
                        <b>{a}</b>
                        <em>{n} шт</em>
                        <span className="abx__sb"><span style={{ width: w + "%" }} /></span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4 · Аналітика */}
                <div className={v(4)}>
                  <div className="abx__kpis abx__kpis--2">
                    <span><b>48 320 ₴</b>Сума в роботі</span>
                    <span><b>34%</b>Конверсія</span>
                  </div>
                  <div className="abx__bars">
                    <span className="abx__lt">Продажі за тиждень</span>
                    <div>{[38, 52, 44, 66, 58, 76, 92].map((h, i) => <span key={i} style={{ height: h + "%" }} className={i === 6 ? "is-last" : ""} />)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

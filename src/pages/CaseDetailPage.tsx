// @ts-nocheck
/* Відновлено з прод-збірки; імена та типи доводяться вручну. */
import "../styles/pages/cases.css";
import IntegrationTiles from "../components/IntegrationTiles";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CircleCheck,
  Clock,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  TrendingUp,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useSite } from "../context/SiteContext";
import { ReviewCard } from "../components/ReviewCard";
import { LeadForm } from "../components/LeadForm";
import { HOME_REVIEWS } from "../data/homeReviews";

export const Ra = (n) =>
  n
    ? n
        .replace(/\bKeyCRM\b/g, "keyCRM")
        .replace(/\bКЕЙ СРМ\b/g, "кей СРМ")
        .replace(/\bКейCRM\b/g, "кейCRM")
        .replace(/\bКЕЙCRM\b/g, "кейCRM")
        .replace(/\bКей СРМ\b/g, "кей СРМ")
        .replace(/\bKey CRM\b/gi, "key CRM")
    : "";


const caseMetric = (t) => {
  const m = t.match(/(\$\s?\d+[.,]?\d*|×\s?\d+[.,]?\d*|[−\-–]\s?\d+\s?%|\d+[.,]?\d*\+?\s?(?:%|год\S*|хв|днів|дні|день|міс\S*))/i);
  if (!m) {
    const k = t.indexOf(" = ");
    return k > 0 ? { h: t.slice(0, k).trim(), l: t.slice(k + 3).trim() } : null;
  }
  const s = t.trim(), v = m[1];
  if (s.endsWith(v)) return { n: v, l: s.slice(0, s.length - v.length).replace(/[\s=:—-]+$/, "") };
  if (s.startsWith(v)) return { n: v, l: s.slice(v.length).replace(/^[\s=:—-]+/, "") };
  return null;
};

export const CaseDetailPage = ({ slug: n }) => {
  var x;
  const { cases: s, navigateTo: o, openLeadModal: i } = useSite(),
    d = s.find(
      (p) =>
        p.slug === n ||
        p.id === n ||
        p.slug === `case-${n}` ||
        p.id === `case-${n}`,
    );
  /* №168: власні title / description / canonical для кожного кейсу, з назви й короткого результату кейсу */
  useEffect(() => {
    if (!d || !d.companyName) return;
    try {
      const name = Ra(d.companyName);
      const title = `${name} · Кейс Point B Group`;
      const result = [d.shortResultMetric, d.shortResultCaption].filter(Boolean).join(" ");
      const sphere = (d.industryTag || "").split("·")[0].trim();
      const desc = `Кейс Point B Group: ${name}${result ? ` — ${result}` : ""}${sphere ? `. ${sphere}` : ""}.`;
      const set = (sel, attr, val) => {
        const el = document.querySelector(sel);
        if (el) el.setAttribute(attr, val);
      };
      document.title = title;
      set('meta[name="description"]', "content", desc);
      set('meta[property="og:title"]', "content", title);
      set('meta[property="og:description"]', "content", desc);
      set('link[rel="canonical"]', "href", "https://www.pointb-group.com/" + (d.slug || n));
    } catch {}
  }, [d, n]);
  const [tabsHidden, setTabsHidden] = useState(false);
  const [stepActive, setStepActive] = useState(0);
  const [stepAuto, setStepAuto] = useState(true);
  const [stepRun, setStepRun] = useState(0);
  /* "Що ми зробили": завжди стартує з першого кроку, коли блок з'являється у в'юпорті; поза екраном — стоїть на 1 і не крутиться */
  /* телефон: у «стопки» низ кожної наступної картки має бути нижче за низ попередньої (крок 40px) — тоді в кінці блоку вони складаються рівно, а не нашаровуються хаотично */
  useEffect(() => {
    const fit = () => {
      const items = Array.from(document.querySelectorAll<HTMLElement>("#section-what-we-did .pb-tab-item"));
      items.forEach((it) => { it.style.minHeight = ""; });
      if (!window.matchMedia("(max-width:999px)").matches) return;
      let prev = 0;
      items.forEach((it) => {
        const h = it.getBoundingClientRect().height;
        const need = Math.max(h, prev - 40 + 6);
        if (need > h + 0.5) it.style.minHeight = Math.ceil(need) + "px";
        prev = Math.max(h, need);
      });
    };
    /* iOS Safari ховає/показує адресний рядок під час скролу -> resize лише по висоті; перерахунок тоді дає стрибки карток, тому реагуємо тільки на зміну ширини */
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      fit();
    };
    fit();
    const t1 = setTimeout(fit, 400), t2 = setTimeout(fit, 1600), t3 = setTimeout(fit, 3500);
    /* шрифти (swap) і нормалайзер міняють перенос рядків уже після першого fit -> перераховуємо, інакше min-height застарілий і картки «стрибають» */
    let alive = true;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (alive) fit(); });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", fit);
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); window.removeEventListener("resize", onResize); window.removeEventListener("load", fit); };
  }, [d && d.slug]);
  useEffect(() => {
    const el = document.querySelector("#section-what-we-did .pb-tabs");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      if (e.isIntersecting && e.intersectionRatio >= 0.3) {
        setStepActive(0);
        setStepAuto(true);
        setStepRun((r) => r + 1);
      } else if (!e.isIntersecting) {
        setStepActive(0);
        setStepAuto(false);
      }
    }, { threshold: [0, 0.3] });
    io.observe(el);
    return () => io.disconnect();
  }, [d && d.slug]);
  useEffect(() => {
    const el = document.querySelector(".pb-path");
    if (!el || !("IntersectionObserver" in window)) { el && el.classList.add("is-in"); return; }
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  useEffect(() => {
    const el = document.querySelector(".pb-flow");
    if (!el || !("IntersectionObserver" in window)) { el && el.classList.add("is-in"); return; }
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  useEffect(() => {
    let ly = window.scrollY;
    const f = () => {
      /* на телефоні панель статична (CSS) -> без setState на кожен розворот скролу: він перемальовував усю сторінку і «рвав» липкі картки */
      if (window.matchMedia && window.matchMedia("(max-width:767px)").matches) return;
      const y = window.scrollY, dy = y - ly;
      if (Math.abs(dy) > 6) {
        setTabsHidden(dy > 0 && y > 160);
        ly = y;
      }
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return d ? (
    <div key={d.slug} className="pb-cases-page pb-case-page bg-[color:var(--card)] min-h-screen text-[color:var(--ink)] selection:bg-[color:var(--tint)] selection:text-[color:var(--ink)] pb-20">
      <div data-hidden={tabsHidden ? "1" : "0"} className="pb-case-tabs bg-[color:var(--card)] border-b border-[color:var(--card-border)] sticky top-20 z-30 shadow-2xs">
        <div className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            id="case-back-to-list-btn"
            onClick={() => o("cases")}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)] hover:text-[color:var(--ink)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Усі кейси</span>
          </button>
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[13px] font-semibold text-[color:var(--ink-soft)] uppercase tracking-wider mr-1 hidden sm:inline">
              Кейси:
            </span>
            {s.map((p) => {
              const f = p.id === d.id || p.slug === d.slug;
              return (
                <button
                  key={p.id}
                  id={`case-switch-btn-${p.slug}`}
                  onClick={() => o(p.slug)}
                  className={`px-3 py-1 rounded-full text-[13px] font-semibold transition-all whitespace-nowrap ${f ? "bg-[color:var(--btn-dark)] text-[color:var(--on-dark)] shadow-xs" : "bg-[color:var(--tint)] text-[color:var(--ink-soft)] hover:text-[color:var(--ink)] hover:bg-[color:var(--tint)]"}`}
                >
                  {p.companyName}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <section className="pb-case-hero pb-band--arch">
        {d.coverImageUrl && (
          <div className="pb-case-hero-bg" aria-hidden="true">
            <img src={d.coverImageUrl} alt="" referrerPolicy="no-referrer" />
            <div className="pb-case-hero-shade" />
          </div>
        )}
        <div className="pb-wrap pb-case-hero-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-block px-3 py-1 rounded-full text-[13px] font-semibold bg-[color:var(--tint)] text-[color:var(--ink)] border border-[color:var(--card-border)]">
              {d.heroSphereTag}
            </div>
            <div className="flex items-center gap-2">
              {d.websiteUrl && (
                <a
                  href={d.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Вебсайт компанії"
                  className="pb-case-link group/link inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium text-[color:var(--ink-soft)] bg-[color:var(--tint)] hover:bg-[color:var(--accent-green)] hover:text-[color:var(--on-dark)] transition-all border border-[color:var(--card-border)] shadow-2xs"
                >
                  <Globe className="w-3.5 h-3.5 text-[color:var(--accent-green)] group-hover/link:text-[color:var(--ink)] transition-colors" />
                  <span className="pb-case-link-t">Вебсайт компанії</span>
                  <ExternalLink className="pb-case-link-ext w-2.5 h-2.5 opacity-60" />
                </a>
              )}
              {d.instagramUrl && (
                <a
                  href={d.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="pb-case-link group/link inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium text-[color:var(--ink-soft)] bg-[color:var(--tint)] hover:bg-pink-600 hover:text-[color:var(--ink)] transition-all border border-[color:var(--card-border)] shadow-2xs"
                >
                  <Instagram className="w-3.5 h-3.5 text-pink-600 group-hover/link:text-[color:var(--ink)] transition-colors" />
                  <span className="pb-case-link-t">Instagram</span>
                  <ExternalLink className="pb-case-link-ext w-2.5 h-2.5 opacity-60" />
                </a>
              )}
            </div>
          </div>
          <h1 className="pb-h2 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[color:var(--ink)] sm:tracking-tight leading-tight">
            {Ra(d.companyName)}
          </h1>
          <p className="text-base sm:text-lg text-[color:var(--ink-soft)] leading-relaxed max-w-3xl">
            {Ra(d.companyDescription)}
          </p>
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[color:var(--card)] border border-[color:var(--card-border)] text-center">
              <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)] uppercase tracking-wider mb-1">
                <Briefcase className="w-3.5 h-3.5 text-[color:var(--ink-soft)]" />
                <span>Сфера</span>
              </div>
              <div className="text-base font-bold text-[color:var(--ink)] leading-snug">
                {d.metadata.sphere}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[color:var(--card)] border border-[color:var(--card-border)] text-center">
              <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)] uppercase tracking-wider mb-1">
                <Users className="w-3.5 h-3.5 text-[color:var(--ink-soft)]" />
                <span>Співробітники</span>
              </div>
              <div className="text-base font-bold text-[color:var(--ink)] leading-snug">
                {String(d.metadata.employees).replace(/\s*співробітників\s*$/i, "")}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[color:var(--card)] border border-[color:var(--card-border)] text-center">
              <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)] uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5 text-[color:var(--ink-soft)]" />
                <span>Географія</span>
              </div>
              <div className="text-base font-bold text-[color:var(--ink)] leading-snug">
                {d.metadata.geography}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[color:var(--card)] border border-[color:var(--card-border)] text-center">
              <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)] uppercase tracking-wider mb-1">
                <Clock className="w-3.5 h-3.5 text-[color:var(--ink-soft)]" />
                <span>Час впровадження</span>
              </div>
              <div className="text-base font-bold text-[color:var(--ink)] leading-snug">
                {d.metadata.implementationTime}
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="pb-case-main">
        {((d.hasClientRequest && d.clientRequestItems && d.clientRequestItems.length > 0) ||
          (d.hasSituationBefore && d.situationBeforeItems && d.situationBeforeItems.length > 0)) && (() => {
          const before = d.hasSituationBefore && d.situationBeforeItems && d.situationBeforeItems.length > 0 ? d.situationBeforeItems : null;
          const req = d.hasClientRequest && d.clientRequestItems && d.clientRequestItems.length > 0 ? d.clientRequestItems : null;
          return (
            <section className="pb-band pb-band-white"><div className="pb-wrap">
              <div className={`pb-flow${before && req ? " pb-flow--both" : ""}`}>
                {before && (
                  <div id="section-situation-before" className="pb-flow-l">
                    <div className="pb-flow-pills" style={{ gridTemplateRows: `repeat(${before.length}, 1fr)` }}>
                      {before.map((p, f) => (
                        <div key={f} className="pb-flow-row">
                          <div className="pb-flow-pill" style={{ "--i": f } as React.CSSProperties}>
                            <span className="pb-flow-dot" />
                            <span>{Ra(p)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {before && req && (
                  <div className="pb-flow-mid" aria-hidden="true">
                    <svg className="pb-flow-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {before.map((_, k) => {
                        const y = ((k + 0.5) / before.length) * 100;
                        return <path key={k} d={`M0 ${y} C55 ${y} 45 50 100 50`} />;
                      })}
                    </svg>
                    <span className="pb-flow-arrow" />
                    <svg className="pb-flow-down" viewBox="0 0 24 40"><path d="M12 2 V 34 M3 25 L 12 36 L 21 25" /></svg>
                  </div>
                )}
                {req && (
                  <div id="section-client-request" className="pb-flow-r">
                    <span className="pb-flow-lab pb-flow-lab--w">Запит клієнта</span>
                    <h3 className="pb-flow-title">Що потрібно було зробити</h3>
                    <ul>
                      {req.map((p, f) => (
                        <li key={f} style={{ "--i": f } as React.CSSProperties}>
                          <span className="pb-flow-chk"><CircleCheck /></span>
                          <span>{Ra(p)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div></section>
          );
        })()}
        <section id="section-what-we-did" className="pb-band pb-band-grad"><div className="pb-wrap">
          <div className="pb-tabs-head">
            <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">Реалізація</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[color:var(--ink)] mt-1">Що ми зробили</h2>
          </div>
          <div className="pb-tabs" onMouseEnter={() => setStepAuto(false)}>
            {d.whatWeDidSteps.map((p, f) => {
              const on = f === Math.min(stepActive, d.whatWeDidSteps.length - 1);
              return (
                <div key={f} className="pb-tab-item" data-active={on ? "1" : "0"} style={{ "--i": f } as React.CSSProperties}>
                  <button
                    type="button"
                    className="pb-tab"
                    aria-expanded={on}
                    aria-controls={`pb-tabp-${f}`}
                    onClick={() => { setStepActive(f); setStepAuto(false); }}
                    onMouseEnter={() => { if (window.matchMedia && window.matchMedia("(hover:hover) and (min-width:1000px)").matches) { setStepActive(f); setStepAuto(false); } }}
                  >
                    <span className="pb-tab-n">{f + 1}</span>
                    <span className="pb-tab-t">{Ra(p.title)}</span>
                    {on && stepAuto && (
                      <span key={stepRun} className="pb-tab-bar" onAnimationEnd={() => setStepActive((f + 1) % d.whatWeDidSteps.length)} />
                    )}
                  </button>
                  <div id={`pb-tabp-${f}`} className="pb-tab-panel" role="region">
                    <span className="pb-tab-ghost" aria-hidden="true">{String(f + 1).padStart(2, "0")}</span>
                    <h3 className="pb-tab-h">{Ra(p.title)}</h3>
                    <div className="pb-tab-d">{Ra(p.description)}</div>
                    {d.whatWeDidSteps.length > 1 && (
                      <div className="pb-tab-foot">
                        <span className="pb-tab-prog" aria-hidden="true">
                          {d.whatWeDidSteps.map((_, k) => (
                            <i key={k} data-on={k <= f ? "1" : "0"} />
                          ))}
                        </span>
                        {f + 1 < d.whatWeDidSteps.length && (
                          <button
                            type="button"
                            className="pb-tab-next"
                            onClick={() => { setStepActive(f + 1); setStepAuto(false); }}
                          >
                            {"Далі: " + Ra(d.whatWeDidSteps[f + 1].title)}
                            <span aria-hidden="true">→</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div></section>
        <section id="section-result" className="pb-band pb-band-white">
          <div className="pb-wrap">
            <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">Стало</span>
            <h2 className="pb-h2 text-3xl sm:text-4xl font-extrabold text-[color:var(--ink)] mt-1 sm:tracking-tight">
              Результати впровадження
            </h2>
            {d.resultIntro && (
              <div className="pb-case-intro">{Ra(d.resultIntro)}</div>
            )}
            {d.businessValues && d.businessValues.length > 0 && (
              <div className="pb-case-metrics">
                {d.businessValues.map((p, f) => {
                  const m = caseMetric(Ra(p));
                  return (
                    <div key={f} className="pb-case-metric">
                      {m && m.h ? (
                        <>
                          <div key="h" className="pb-case-metric-h">{m.h}</div>
                          <div className="pb-case-metric-l">{m.l}</div>
                        </>
                      ) : m ? (
                        <>
                          <div key="n" className="pb-case-metric-n">{m.n}</div>
                          <div className="pb-case-metric-l">{m.l}</div>
                        </>
                      ) : (
                        <div key="t" className="pb-case-metric-t">{Ra(p)}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="pb-case-resgrid">
              {d.resultItems.map((p, f) => (
                <div key={f} className="pb-case-res p-5 rounded-2xl border flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[color:var(--btn-dark)] text-[color:var(--lime)] border border-[color:var(--accent-green)] flex items-center justify-center shrink-0 mt-0.5">
                    <CircleCheck className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-base text-[color:var(--ink)] leading-relaxed font-medium">{Ra(p)}</span>
                </div>
              ))}
            </div>
            {(() => {
              const own = d.clientQuote && d.clientQuote.text && !/Тут буде відгук/i.test(d.clientQuote.text) ? d.clientQuote : null;
              const nm = (d.companyName || "").toLowerCase();
              const home = own ? null : HOME_REVIEWS.find((r) => nm && r.role.toLowerCase().includes(nm));
              const r = own || home;
              return r ? (
                <div className="mt-8 pb-case-review">
                  <ReviewCard review={{ ...r, text: Ra(r.text) }} />
                </div>
              ) : null;
            })()}
            <div id="section-mid-cta" className="pb-case-cta">
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[color:var(--ink)]">Такий результат — і для вашого бізнесу</h3>
                <p className="text-base text-[color:var(--ink-soft)] leading-relaxed">
                  Розкажіть про свої задачі, і ми покажемо, як це буде у вашій ніші.
                </p>
              </div>
              <button
                id="case-mid-cta-btn"
                onClick={() => i(`Хочу так само, як у кейсі: ${d.companyName}`)}
                className="pb-case-cta-btn cursor-pointer"
              >
                <span>Хочу так само</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
        <section className="pb-band pb-band-navy"><div className="pb-wrap pb-case-end">
        <section id="section-systems-cta" className="pb-case-stack">
          <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">Технологічний стек</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[color:var(--ink)] mt-1 mb-4">Системи, які інтегрували</h2>
          <IntegrationTiles items={d.integratedSystems} />
        </section>
        <section id="case-skalar-form-section">
          <LeadForm
            title="Заявка на консультацію"
            defaultService={d.serviceType || "Впровадження keyCRM"}
            sourcePage={`case-${d.slug}`}
          />
        </section>
        {s.filter((p) => p.id !== d.id).length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">
                  Більше досвіду
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[color:var(--ink)] mt-1">
                  Інші кейси впровадження
                </h2>
              </div>
              <button
                onClick={() => o("cases")}
                className="text-[13px] font-semibold text-[color:var(--ink-soft)] hover:text-[color:var(--ink)] flex items-center gap-1"
              >
                <span>Каталог</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {s
                .filter((p) => p.id !== d.id)
                .slice(0, 3)
                .map((p) => (
                  <div
                    key={p.id}
                    onClick={() => o(p.slug)}
                    className="pb-more-case group"
                  >
                    {p.coverImageUrl && (
                      <span className="pb-more-bg" aria-hidden="true">
                        <img src={p.coverImageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
                      </span>
                    )}
                    <div className="pb-more-body">
                      <div className="pb-more-tag">{p.industryTag}</div>
                      <h4 className="pb-more-name">{p.companyName}</h4>
                      <div className="pb-more-metric">{p.shortResultMetric}</div>
                      <div className="pb-more-cap">{p.shortResultCaption}</div>
                    </div>
                    <span className="pb-more-go" aria-hidden="true">
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}
        </div></section>
      </div>
    </div>
  ) : (
    <div className="min-h-screen bg-[color:var(--card)] flex items-center justify-center p-6 text-center">
      <div className="bg-[color:var(--card)] p-10 rounded-3xl border border-[color:var(--card-border)] shadow-sm max-w-md">
        <h2 className="text-xl font-bold text-[color:var(--ink)] mb-2">
          Кейс не знайдено
        </h2>
        <p className="text-base text-[color:var(--ink-soft)] mb-6">
          Запитаний матеріал відсутній або був переміщений.
        </p>
        <button
          onClick={() => o("cases")}
          className="px-5 py-2.5 rounded-full bg-[color:var(--btn-dark)] text-[color:var(--on-dark)] text-sm font-semibold hover:bg-[color:var(--btn-dark-hover)]"
        >
          Повернутися до списку кейсів
        </button>
      </div>
    </div>
  );
};

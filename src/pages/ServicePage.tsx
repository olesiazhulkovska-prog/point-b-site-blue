import { ServiceStairs } from "../components/ServiceStairs";
import { ServiceWhyScroll } from "../components/ServiceWhyScroll";
// @ts-nocheck
/* Відновлено з прод-збірки; імена та типи доводяться вручну. */
import React from "react";
import { ArrowRight, CircleCheck, Mail, Phone, Send } from "lucide-react";
import ExtraTiles from "../components/ExtraTiles";
import BulletIcon from "../components/BulletIcon";
import { useSite } from "../context/SiteContext";
import { KeyCrmPainsDiagram } from "../shared/KeyCrmPainsDiagram";
import { AiAgentHeroScene } from "../components/AiAgentHeroScene";
import { CrmFitSlider } from "../components/CrmFitSlider";
import { CrmCompareTable } from "../components/CrmCompareTable";
import { CrmRingScene } from "../components/CrmRingScene";
import { CustomCrmCompareDiagram } from "../shared/CustomCrmCompareDiagram";
import { LeadForm } from "../components/LeadForm";
import { KeyCrmStepsGallery } from "../components/KeyCrmStepsGallery";
import { equalizeStackCards } from "../effects/equalCards";
import "./ServicePage.css";
import "./ServiceCards.css";

type BandTone = "blue" | "light";

/** Full-width section background; tone alternates blue / light down the page. */
const Band = ({
  tone,
  arch,
  children,
}: {
  tone: BandTone;
  arch?: boolean;
  children: React.ReactNode;
}) => (
  <div className={`pb-band pb-band--${tone}${arch ? " pb-band--arch" : ""}`}>
    {children}
  </div>
);

/** Tones for the sections below the hero: light first, then alternating; the form band is always blue. */
const bandTones = (count: number): BandTone[] =>
  Array.from({ length: count }, (_, i) =>
    i === count - 1 || i % 2 === 1 ? "blue" : "light",
  );
export const tc = "249,133,19";
export const In = "143,163,255";
export const ac = (n, s, o, i, d, x) => {
  (n.beginPath(),
    n.moveTo(s + x, o),
    n.arcTo(s + i, o, s + i, o + d, x),
    n.arcTo(s + i, o + d, s, o + d, x),
    n.arcTo(s, o + d, s, o, x),
    n.arcTo(s, o, s + i, o, x),
    n.closePath());
};
export const Cq = ({ mode: n }) => {
  const s = React.useRef(null);
  return (
    React.useEffect(() => {
      var B;
      const o = s.current;
      if (!o) return;
      const i = o.getContext("2d");
      if (!i) return;
      const d =
        (B = window.matchMedia) == null
          ? undefined
          : B.call(window, "(prefers-reduced-motion: reduce)").matches;
      let x = 0,
        p = 0,
        f = 0,
        b = true,
        y = performance.now(),
        j = 0;
      const h = Math.min(window.devicePixelRatio || 1, 2);
      let A = [],
        U = [],
        v = [],
        w = [];
      const k = () => {
          if (n === "keycrm")
            ((A = Array.from(
              {
                length: 6,
              },
              (L, $) => ({
                x: x * (0.06 + ($ / 5) * 0.88),
                y: p * (0.5 + Math.sin($ * 1.7) * 0.28),
              }),
            )),
              (U = Array.from(
                {
                  length: 14,
                },
                (L, $) => ({
                  seg: $ % 5,
                  p: Math.random(),
                  v: 0.08 + Math.random() * 0.08,
                  gold: $ % 3 === 0,
                }),
              )));
          else if (n === "ai-bots") {
            const D = Math.max(6, Math.round(x / 170));
            v = Array.from(
              {
                length: D,
              },
              (L, $) => ({
                x: ($ / D) * x + Math.random() * 60,
                y: Math.random() * p,
                w: 90 + Math.random() * 70,
                lines: 1 + Math.floor(Math.random() * 2),
                v: 10 + Math.random() * 10,
                mine: $ % 2 === 0,
                ph: Math.random() * 6,
              }),
            );
          } else {
            const te = Math.ceil(x / 146) + 1,
              ae = Math.ceil(p / 90) + 1;
            w = [];
            for (let re = 0; re < ae; re++)
              for (let me = 0; me < te; me++) {
                const Ne = (re + me) % 3 === 0;
                w.push({
                  x: me * 146 + (re % 2) * 40 - 20,
                  y: re * 90 - 10,
                  w: Ne ? 120 : 120 * 0.6,
                  h: 64,
                  ph: Math.random() * 12,
                });
              }
          }
        },
        R = () => {
          const D = o.getBoundingClientRect();
          ((x = D.width),
            (p = D.height),
            (o.width = Math.max(1, Math.round(x * h))),
            (o.height = Math.max(1, Math.round(p * h))),
            i.setTransform(h, 0, 0, h, 0, 0),
            k(),
            H(0));
        },
        H = (D) => {
          if (((j += D), i.clearRect(0, 0, x, p), n === "keycrm")) {
            i.lineWidth = 1;
            for (let L = 0; L < A.length - 1; L++) {
              const $ = A[L],
                te = A[L + 1];
              ((i.strokeStyle = `rgba(${In},0.22)`),
                i.setLineDash([3, 7]),
                i.beginPath(),
                i.moveTo($.x, $.y),
                i.bezierCurveTo(
                  ($.x + te.x) / 2,
                  $.y,
                  ($.x + te.x) / 2,
                  te.y,
                  te.x,
                  te.y,
                ),
                i.stroke());
            }
            i.setLineDash([]);
            for (const L of A)
              ((i.strokeStyle = `rgba(${In},0.4)`),
                (i.fillStyle = "rgba(255,255,255,0.6)"),
                ac(i, L.x - 14, L.y - 14, 28, 28, 8),
                i.fill(),
                i.stroke(),
                (i.fillStyle = `rgba(${In},0.5)`),
                i.fillRect(L.x - 5, L.y - 5, 10, 10));
            for (const L of U) {
              d ||
                ((L.p += L.v * D),
                L.p > 1 && ((L.p = 0), (L.seg = (L.seg + 1) % (A.length - 1))));
              const $ = A[L.seg],
                te = A[L.seg + 1],
                ae = L.p,
                re = ($.x + te.x) / 2,
                me =
                  (1 - ae) ** 3 * $.x +
                  3 * (1 - ae) ** 2 * ae * re +
                  3 * (1 - ae) * ae * ae * re +
                  ae ** 3 * te.x,
                Ne =
                  (1 - ae) ** 3 * $.y +
                  3 * (1 - ae) ** 2 * ae * $.y +
                  3 * (1 - ae) * ae * ae * te.y +
                  ae ** 3 * te.y,
                ge = L.gold ? tc : In;
              ((i.fillStyle = `rgba(${ge},0.85)`),
                (i.shadowColor = `rgba(${ge},0.8)`),
                (i.shadowBlur = 10),
                ac(i, me - 5, Ne - 4, 10, 8, 2),
                i.fill(),
                (i.shadowBlur = 0));
            }
          } else if (n === "ai-bots")
            for (const L of v) {
              d ||
                ((L.y -= L.v * D),
                L.y < -60 && ((L.y = p + 30), (L.x = Math.random() * x)));
              const $ = 14 + L.lines * 11,
                te = Math.min(1, Math.min(L.y + 60, p - L.y + 20) / 120),
                ae = Math.max(0, te) * 0.9;
              ((i.fillStyle = L.mine
                ? `rgba(${In},${0.12 * ae + 0.04})`
                : `rgba(17,17,68,${0.08 * ae + 0.02})`),
                (i.strokeStyle = L.mine
                  ? `rgba(${In},${0.4 * ae})`
                  : `rgba(17,17,68,${0.28 * ae})`),
                ac(i, L.x, L.y, L.w, $, 10),
                i.fill(),
                i.stroke(),
                (i.fillStyle = L.mine
                  ? `rgba(${In},${0.45 * ae})`
                  : `rgba(17,17,68,${0.35 * ae})`));
              for (let re = 0; re < L.lines; re++)
                i.fillRect(
                  L.x + 10,
                  L.y + 9 + re * 11,
                  (L.w - 20) * (re === L.lines - 1 && L.lines > 1 ? 0.55 : 1),
                  3,
                );
              if (!L.mine)
                for (let re = 0; re < 3; re++) {
                  const me =
                    0.4 + 0.6 * Math.max(0, Math.sin(j * 4 - re * 0.9 + L.ph));
                  ((i.fillStyle = `rgba(${tc},${0.7 * ae * me})`),
                    i.beginPath(),
                    i.arc(L.x + L.w - 26 + re * 8, L.y + $ + 8, 2.2, 0, 7),
                    i.fill());
                }
            }
          else
            for (const L of w) {
              const $ = Math.max(0, Math.sin(j * 0.6 + L.ph)),
                te = $ > 0.82 ? ($ - 0.82) / 0.18 : 0;
              ((i.strokeStyle = `rgba(${In},${0.14 + te * 0.5})`),
                (i.fillStyle =
                  te > 0 ? `rgba(${tc},${te * 0.12})` : "rgba(17,17,68,0)"),
                ac(i, L.x, L.y, L.w, L.h, 10),
                i.fill(),
                i.stroke(),
                te > 0.3 &&
                  ((i.strokeStyle = `rgba(${tc},${te * 0.55})`), i.stroke()));
            }
        },
        F = (D) => {
          f = requestAnimationFrame(F);
          const L = Math.min(0.05, (D - y) / 1e3);
          ((y = D), b && H(L));
        };
      R();
      const C = new ResizeObserver(R);
      C.observe(o);
      const ee = new IntersectionObserver((D) => {
        b = D.some((L) => L.isIntersecting);
      });
      return (
        ee.observe(o),
        d || (f = requestAnimationFrame(F)),
        () => {
          (cancelAnimationFrame(f), C.disconnect(), ee.disconnect());
        }
      );
    }, [n]),
    (
      <canvas
        ref={s}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
      />
    )
  );
};
export const ServicePage = ({ serviceType: n }) => {
  const { navigateTo: s } = useSite(),
    o = {
      keycrm: {
        tag: "Послуга · CRM/ERP-системи",
        title: "Впровадження keyCRM під ключ",
        shortDescription:
          "Ми допомагаємо бізнесам перейти від хаосу до зрозумілої та автоматизованої системи продажів, обліку та спілкування із клієнтами.",
        whatWeDoTitle: "Що ми робимо",
        whatWeDoItems: [
          {
            step: "01",
            title: "Аналіз і брифінг",
            result: "Технічне завдання і план впровадження",
            badge: "ТЗ і план",
            desc: "Вивчаємо ваші бізнес-процеси, ролі співробітників, модель продажів. Спільно формуємо технічне завдання, узгоджуємо результат і терміни.",
          },
          {
            step: "02",
            title: "Налаштування системи",
            result: "Воронки, статуси й інтеграції працюють",
            badge: "Інтеграції",
            desc: "Створюємо воронки продажів із чіткою структурою дій, налаштовуємо статуси, автоматизації, завдання, нагадування. Підключаємо месенджери, email, телефонію та інтегруємо keyCRM із сайтами, ботами, платіжними системами та обліковими системами.",
          },
          {
            step: "03",
            title: "Фіскалізація",
            result: "Чеки відповідають вимогам податкової",
            badge: "Податкова",
            desc: "Налаштовуємо фіскалізацію відповідно до вимог податкової. Працюємо разом із вашим бухгалтером, консультуємо та адаптуємо систему під ваші процеси. Оновлюємо налаштування, коли змінюється законодавство або сама система.",
          },
          {
            step: "04",
            title: "Документи і регламенти",
            result: "Регламенти й права доступу за ролями",
            badge: "Регламенти і ролі",
            desc: "Створюємо зрозумілі регламенти для співробітників (що і як робити). Налаштовуємо права доступу відповідно до ролей у компанії.",
          },
          {
            step: "05",
            title: "Навчання та супровід",
            result: "Відеоінструкції та навчальні дзвінки",
            badge: "Відео та дзвінки",
            desc: "Готуємо індивідуальні відеоінструкції за вашими сценаріями роботи. Проводимо навчальні дзвінки та консультації. Пояснюємо, як читати звіти системи.",
          },
          {
            step: "06",
            title: "Аудит і підтримка",
            result: "Перевірені інтеграції й супровід після запуску",
            badge: "Після запуску",
            desc: "Перевіряємо коректність роботи інтеграцій і процесів. За потреби робимо коригування. Супроводжуємо проєкт після запуску.",
          },
        ],
        secondBlockTitle: "Чому обирають нас",
        secondBlockItems: [
          {
            title: "Будуємо робочу систему",
            desc: "Ми не просто «налаштовуємо кнопки», а будуємо робочу систему під ваші бізнес-процеси.",
          },
          {
            title: "Адаптація під специфіку",
            desc: "Кожна деталь адаптується під специфіку вашої компанії без шаблонних рішень.",
          },
          {
            title: "Навчання команди та підтримка",
            desc: "Ви отримуєте команду, яка навчає ваших співробітників, допомагає делегувати процеси, та завжди готова відповісти на запитання.",
          },
        ],
        resultTitle: "Результат для вашого бізнесу",
        resultSubtitle:
          "Прозорі воронки, автоматизовані процеси і команда, яка впевнено працює в CRM",
        resultItems: [
          "Жодна заявка не губиться | звернення з сайту, месенджерів і телефонії приходять в одну систему разом з історією спілкування",
          "Менеджер не тримає процес у голові | задачі, нагадування й наступний крок ставить система",
          "Система працює за вашою логікою продажів, а не навпаки | статуси, поля й права доступу під ваші процеси, а не під чужий шаблон",
          "Замовлення, склад, оплати й чеки сходяться між собою | без ручного перенесення між програмами",
          "Команда працює в системі, а не повз неї | відеоінструкції під ваші сценарії, навчальні дзвінки й супровід після запуску",
        ],
        extraBlockTitle: "Навчання та супровід",
        extraBlockItems: [
          "Готуємо відеоінструкції для команди",
          "Проводимо навчальні дзвінки",
          "Пояснюємо, як читати звіти системи",
          "Супроводжуємо проєкт після запуску",
        ],
        leadServicePreset: "Впровадження keyCRM",
      },
      "ai-bots": {
        tag: "Послуга · AI та автоматизація",
        title: "Боти та AI\u2060-\u2060агенти для ваших клієнтів",
        shortDescription:
          "Клієнт отримує відповідь за секунди, у будь-якому каналі. Менеджер підключається тільки там, де це справді потрібно.",
        whatWeDoTitle: "Що вміють боти та AI-агенти",
        whatWeDoKicker: "Можливості",
        whatWeDoItems: [
          {
            step: "01",
            title: "Спілкується з клієнтом",
            bullets: [
              "Приймає звернення з усіх каналів",
              "Відповідає на часті запитання цілодобово",
              "Ставить уточнювальні запитання і кваліфікує звернення",
              "Кличе менеджера, коли розмова виходить за сценарій",
            ],
          },
          {
            step: "02",
            title: "Доводить до замовлення",
            bullets: [
              "Розраховує вартість",
              "Бронює товар або послугу",
              "Приймає оплату через платіжні системи",
              "Створює замовлення в CRM разом з історією листування",
            ],
          },
          {
            step: "03",
            title: "Тримає клієнта в курсі",
            bullets: [
              "Підказує статус замовлення",
              "Повідомляє про зміну статусу",
              "Нагадує про оплату або наступний крок",
              "Збирає зворотний зв’язок після угоди",
            ],
          },
          {
            step: "04",
            title: "Працює з вашими даними",
            bullets: [
              "Відповідає тим, що є у вашій базі, і нічого не вигадує",
              "Навчається на вашій базі знань",
              "Підключається до CRM, сайту й Google Таблиць",
              "Запитує документи, коли вони потрібні",
            ],
          },
        ],
        secondBlockTitle: "Переписки з клієнтом",
        secondBlockSubtitle:
          "Чат-боти не замінюють живе спілкування, а допомагають команді працювати ефективніше:",
        secondBlockItems: [
          {
            title: "Підхоплення діалогу в будь-який момент",
            desc: "Менеджер може підхопити діалог у будь-який момент, бачачи всю історію попередніх повідомлень.",
          },
          {
            title: "Аналітика по конверсії",
            desc: "Прозора статистика: скільки клієнтів розпочали спілкування та дійшли до фіналу сценарію.",
          },
          {
            title: "Контроль якості та передача в CRM",
            desc: "Можливість передавати переписку у Telegram або CRM для аудиту та контролю стандартів обслуговування.",
          },
        ],
        resultTitle: "Результат для вашого бізнесу",
        resultSubtitle:
          "Що змінюється у вашій роботі, коли перші відповіді бере на себе агент",
        resultItems: [
          "Збільшення швидкості реакції на запити",
          "Зменшення навантаження на менеджерів",
          "Підвищення конверсії завдяки автоматизації",
          "Прозорість переписки та процесу обробки заявок",
          "Підвищення лояльності клієнтів через персоналізовані відповіді",
        ],
        extraBlockTitle: "Платформи та канали комунікацій",
        extraBlockItems: [
          "Сайт (чат-віджет: бот і агент відповідають на сторінці)",
          "Telegram (боти з WebApp, каталогами та оплатами)",
          "Instagram (Instagram Direct: відповіді в direct, коментарях і на stories)",
          "Facebook (Facebook Messenger: бот і агент у чаті сторінки)",
          "WhatsApp (WhatsApp Business API: бот і агент у месенджері)",
          "Viber (агент і чат-бот відповідають клієнтам)",
          "TikTok (бот і агент відповідають клієнтам)",
          "Пошта (бот і агент опрацьовують листи)",
          "Телефонія (агент говорить голосом, дзвінок лишається в CRM)",
        ],
        leadServicePreset: "Кастомні чат-боти та AI",
      },
      analytics: {
        tag: "Послуга · Власна розробка",
        title: "Власна CRM-система",
        shortDescription:
          "Ми будуємо CRM-систему з нуля — під вашу логіку бізнесу, а не в межах готової платформи. Проєктуємо та розробляємо рішення без обмежень готових платформ, прив'язки до постачальника й ліцензійних платежів. Повна власність на код, інтеграції будь-якої складності та супровід після запуску.",
        whatWeDoTitle: "Що ми робимо (етапи створення системи)",
        whatWeDoItems: [
          {
            step: "01",
            title: "Аналіз і ТЗ",
            desc: 'Розбираємо реальні бізнес-процеси компанії, а не типову логіку "з коробки". Формуємо технічне завдання під конкретну структуру угод, юросіб, циклів виробництва чи логістики.',
          },
          {
            step: "02",
            title: "Розробка системи",
            desc: "Будуємо CRM з нуля — без обмежень готової платформи чи ліцензійних платежів. Проєктуємо структуру під ваш процес, а не підганяємо процес під готове рішення.",
          },
          {
            step: "03",
            title: "Інтеграції",
            desc: "Підключаємо систему до того, що вже працює у вас: сайт і маркетплейси, банк і платіжні системи, доставка, облікові системи, склад, телефонія та месенджери.",
          },
          {
            step: "04",
            title: "Навчання та супровід",
            desc: "Навчаємо команду працювати в новій системі. Після запуску лишаємось поруч: дивимось, що виявилось незручним у реальній роботі, і доробляємо.",
          },
        ],
        secondBlockTitle: "Чому обирають нас",
        secondBlockItems: [
          {
            title: "Код і доступи передаємо вам",
            desc: "Система лишається вашою навіть без нас.",
          },
          {
            title: "Проєктуємо під ваш процес, а не під шаблон",
            desc: "Система росте разом із бізнесом, без функціональних стель.",
          },
          {
            title: "10+ років досвіду в IT-інтеграціях",
            desc: "CRM, облікові системи, аналітика, боти — тому розробка одразу враховує майбутні підключення.",
          },
        ],
        resultTitle: "Результат для вашого бізнесу",
        resultSubtitle:
          "Система, яка відповідає вашій реальній логіці роботи — без костилів і без процесів, що ведуться поза CRM",
        resultItems: [
          "Проєктуємо і розробляємо CRM з нуля під ваш бізнес",
          "Інтегруємо з сайтами й маркетплейсами, банком і платіжними системами, доставкою, обліковими системами, складом, телефонією та месенджерами",
          "Навчаємо команду і супроводжуємо після запуску",
          "Увесь процес — в одній системі, без паралельних таблиць і записів",
        ],
        extraBlockTitle: "Кому підходить",
        extraBlockItems: [
          "Кілька юросіб і нетипові процеси | Складна логістика, виробничий цикл, свої статуси угод.",
          "Готова платформа вже тисне | Кастомізація в її межах вичерпалась.",
          "Підписка на роки вперед не влаштовує | Хочеться вкласти один раз і володіти системою.",
          "Дані мають лишатись на своїх серверах | Власні вимоги до безпеки й розміщення.",
        ],
        comparison: {
          title: "Чим це відрізняється від впровадження готової CRM",
          keycrm:
            "Налаштовуємо наявну систему під вашу роботу: воронки, статуси, поля, права й інтеграції.",
          custom:
            "Розробляємо з нуля, коли готова платформа вже не витримує складності ваших процесів — навіть із доробками.",
        },
        leadServicePreset: "Власна CRM-система",
      },
    }[n];
  const tones = bandTones("comparison" in o && o.comparison ? 6 : 5);
  React.useEffect(() => equalizeStackCards(), [n]);
  return (
    <div className="bg-[color:var(--card)] min-h-screen text-[color:var(--ink)] selection:bg-[color:var(--tint)] selection:text-[color:var(--ink)]">
      <Band tone="blue" arch={tones[0] === "light"}>
        <section className="pb-hero relative overflow-hidden bg-transparent py-24 md:py-32">
          <Cq mode={n} />
          <div className="relative z-10 max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div className="pb-hero-copy space-y-4">
              <h1 className="pb-h2 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[color:var(--ink)] sm:tracking-tight leading-tight">
                {String(o.title)
                  .split(/(keyCRM)/)
                  .map((t, i) =>
                    t === "keyCRM" ? (
                      <span key={i} className="normal-case">
                        {t}
                      </span>
                    ) : (
                      t
                    ),
                  )}
              </h1>
              <p className="text-base sm:text-lg text-[color:var(--ink)]/85 leading-relaxed font-normal pt-2">
                {o.shortDescription}
              </p>
              <a
                className="pb-hero-cta"
                data-ds-round="1"
                href="#lead-form"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("lead-form")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <span>
                  {n === "keycrm"
                    ? "Замовити впровадження keyCRM"
                    : n === "ai-bots"
                      ? "Розробити AI-агента"
                      : "Обговорити власну CRM"}
                </span>
                <span className="pb-hero-cta__ic" aria-hidden="true">
                  <ArrowRight className="w-5 h-5" />
                </span>
              </a>
            </div>
            <div
              id={n === "ai-bots" ? "pb-why-cards" : undefined}
              className={`pb-hero-media${n === "keycrm" ? " pb-hero-media--after" : ""} relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[color:var(--card-border)] shadow-[0_24px_60px_-20px_rgba(17,17,68,0.25)] p-4 sm:p-6 flex items-center justify-center`}
              style={{
                backgroundImage: "var(--panel-gradient)",
              }}
            >
              <div className="w-full max-w-[720px] flex items-center justify-center">
                {n === "keycrm" && <KeyCrmPainsDiagram />}
                {n === "ai-bots" && <AiAgentHeroScene />}
                {n === "analytics" && <CrmRingScene />}
              </div>
            </div>
          </div>
        </section>
      </Band>
      <Band tone={tones[0]}>
        <section className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="pb-head max-w-2xl">
            <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">
              {o.whatWeDoKicker || "Методологія"}
            </span>
            <h2 className="pb-h2 text-2xl sm:text-3xl font-extrabold text-[color:var(--ink)] mt-1 sm:tracking-tight">
              {o.whatWeDoTitle}
            </h2>
          </div>
          {n === "keycrm" && o.whatWeDoItems.length === 6 ? (
            <KeyCrmStepsGallery items={o.whatWeDoItems} />
          ) : (
            <div className={`pbs-grid${"bullets" in o.whatWeDoItems[0] ? " pbs-grid--kc" : ""}`} data-n={o.whatWeDoItems.length}>
              {o.whatWeDoItems.map((i, d) => (
                <div key={d} className="pbs-card">
                  <div className="pbs-head">
                    <h3 className="pbs-title">{i.title}</h3>
                    <span className="pbs-n" aria-label={i.step ? `Крок ${i.step}` : `Модуль 0${d + 1}`}>
                      <span aria-hidden="true">{i.step ? String(i.step).padStart(2, "0") : `0${d + 1}`}</span>
                    </span>
                  </div>
                  {i.desc && <p className="pbs-desc">{i.desc}</p>}
                  {"bullets" in i && Array.isArray(i.bullets) && (
                    <ul className="pbs-list">
                      {i.bullets.map((x, p) => (
                        <li key={p}>
                          <BulletIcon text={x} index={p} />
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </Band>
      <Band tone={tones[1]}>
        {o.secondBlockItems.length === 3 ? (
          <ServiceWhyScroll
            key={n}
            eyebrow="Цінність"
            video={
              n === "ai-bots"
                ? "https://res.cloudinary.com/dset5uqua/video/upload/v1795093403/gemini_generated_video_8321928d_koqakd.webm"
                : n === "analytics"
                  ? "https://res.cloudinary.com/dset5uqua/video/upload/v1796982455/dashboards_10s_v2_njbrbi.webm"
                  : undefined
            }
                        title={o.secondBlockTitle}
            subtitle={"secondBlockSubtitle" in o ? (o.secondBlockSubtitle as string) : undefined}
            items={o.secondBlockItems}
          />
        ) : (
        <section>
          <div className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
            <div className="pb-head max-w-3xl">
              <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">
                Цінність
              </span>
              <h2 className="pb-h2 text-2xl sm:text-3xl font-extrabold text-[color:var(--ink)] mt-1 sm:tracking-tight">
                {o.secondBlockTitle}
              </h2>
              {"secondBlockSubtitle" in o && o.secondBlockSubtitle && (
                <p className="text-base sm:text-base text-[color:var(--ink-soft)] mt-2 font-normal">
                  {o.secondBlockSubtitle}
                </p>
              )}
            </div>
            <div id={o.secondBlockTitle === "Чому обирають нас" ? "pb-why-cards" : undefined} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {o.secondBlockItems.map((i, d) => (
                <div
                  key={d}
                  className={`${o.secondBlockTitle === "Чому обирають нас" ? "pbw-card " : ""}p-7 rounded-2xl bg-[color:var(--card)] border border-[color:var(--card-border)]`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[color:var(--btn-dark)] text-[color:var(--lime)] flex items-center justify-center font-bold text-sm mb-4">
                    {d + 1}
                  </div>
                  <h3 className="text-base font-bold text-[color:var(--ink)] mb-2">
                    {i.title}
                  </h3>
                  <p className="text-base text-[color:var(--ink-soft)] leading-relaxed">
                    {i.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}
      </Band>
      <Band tone={tones[2]}>
        <section className="text-[color:var(--ink)]">
          <div className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
            <div className="pb-head max-w-3xl">
              <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">
                Фінансовий та операційний ефект
              </span>
              <h2 className="pb-h2 text-3xl sm:text-4xl font-extrabold text-[color:var(--ink)] mt-1 sm:tracking-tight">
                {o.resultTitle}
              </h2>
              <p className="text-[color:var(--muted)] text-base mt-1">
                {o.resultSubtitle}
              </p>
            </div>
            <ServiceStairs items={o.resultItems} />
          </div>
        </section>
      </Band>
      <Band tone={tones[3]}>
        <section className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="p-8 sm:p-12 rounded-3xl bg-[color:var(--card)] border border-[color:var(--card-border)] shadow-xs">
            <div className="pb-head max-w-2xl">
              <h2 className="pb-h2 text-2xl sm:text-3xl font-extrabold text-[color:var(--ink)] sm:tracking-tight">
                {o.extraBlockTitle}
              </h2>
            </div>
            <ExtraTiles items={o.extraBlockItems} />
          </div>
        </section>
      </Band>
      {"comparison" in o && o.comparison && (
        <Band tone={tones[4]}>
          <section className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
            <div className="p-8 sm:p-12 rounded-3xl bg-[color:var(--card)] text-[color:var(--ink)] border border-[color:var(--card-border)] shadow-sm">
              <div className="pb-head max-w-2xl">
                <h2 className="pb-h2 text-2xl sm:text-3xl font-extrabold text-[color:var(--ink)] sm:tracking-tight">
                  {o.comparison.title}
                </h2>
              </div>
              <CrmFitSlider keycrm={o.comparison.keycrm} custom={o.comparison.custom} />
              <CrmCompareTable
                leftTitle="Впровадження готової CRM"
                rightTitle="Власна система"
                rows={[
                  {
                    q: "Скільки коштує і як платиться",
                    left: "Підписка платформи щомісяця — за кількість користувачів, плюс разова оплата впровадження.",
                    right: "Разова оплата розробки. Далі — тільки хостинг і доопрацювання, коли вони вам потрібні. Система і код ваші на 100%.",
                  },
                  {
                    q: "Як швидко запускається",
                    left: "Налаштовуємо на готовій основі: воронки, поля, інтеграції. У наших кейсах CRM запускалась від 1,5 місяця.",
                    right: "Спершу розбір процесів, потім розробка. Запускаємо етапами: перший модуль працює, поки решта в роботі. Строк називаємо після розбору.",
                  },
                  {
                    q: "Що можна змінити під себе",
                    left: "Усе, що передбачила платформа: воронки, статуси, поля, автоматизації, інтеграції через API. Чого в ній немає — того не додати.",
                    right: "Будь-що: кілька юросіб, нестандартні статуси, складна логістика, виробництво. Логіка будується під ваші процеси, а не навпаки.",
                  },
                  {
                    q: "Хто відповідає за сервер і оновлення",
                    left: "Вендор платформи: хостинг, бекапи й оновлення входять у підписку. Оновлення приходять самі — разом зі змінами, яких ви не замовляли.",
                    right: "Сервер ваш. Оновлення виходять тоді, коли ви їх замовили; технічний супровід можемо вести ми, при необхідності.",
                  },
                ]}
              />
            </div>
          </section>
        </Band>
      )}
      <Band tone={tones[tones.length - 1]}>
        <section className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="pb-head text-center">
            <span className="text-[13px] font-bold uppercase tracking-widest text-[color:var(--accent-green)]">
              Готові почати?
            </span>
            <h2 className="pb-h2 text-2xl sm:text-3xl font-extrabold text-[color:var(--ink)] mt-1 sm:tracking-tight">
              Обговоримо ваші процеси і оцінимо технічне завдання
            </h2>
            <p className="pb-center-p text-[color:var(--ink-soft)] text-base mt-1">
              Заповніть заявку або зв'яжіться з нашою командою будь-яким зручним
              способом
            </p>
            <div className="pb-cta-contacts flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-5">
              <a
                href="mailto:point.b.here@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[color:var(--card)] border border-[color:var(--card-border)] text-[13px] sm:text-sm font-semibold text-[color:var(--ink)] hover:border-[color:var(--card-border)] hover:bg-[color:var(--card)] transition-all shadow-xs"
              >
                <Mail className="w-3.5 h-3.5 text-[color:var(--accent-green)]" />
                <span>point.b.here@gmail.com</span>
              </a>
              <a
                href="tel:+380737860040"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[color:var(--card)] border border-[color:var(--card-border)] text-[13px] sm:text-sm font-semibold text-[color:var(--ink)] hover:border-[color:var(--card-border)] hover:bg-[color:var(--card)] transition-all shadow-xs"
              >
                <Phone className="w-3.5 h-3.5 text-[color:var(--accent-green)]" />
                <span>+380 73 78 600 40</span>
              </a>
              <a
                href="https://t.me/m/csptpTj_ZTRi"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2F4BFF]/10 border border-[#2F4BFF]/30 text-[13px] sm:text-sm font-semibold text-[#1B2Ea1] hover:bg-[#2F4BFF]/20 transition-all shadow-xs"
              >
                <Send className="w-3.5 h-3.5 text-[#2F4BFF]" />
                <span>Написати в Telegram</span>
              </a>
            </div>
          </div>
          <div id="lead-form" style={{ scrollMarginTop: 96 }}>
          <LeadForm
            defaultService={o.leadServicePreset}
            sourcePage={`service-${n}`}
          />
          </div>
        </section>
      </Band>
    </div>
  );
};

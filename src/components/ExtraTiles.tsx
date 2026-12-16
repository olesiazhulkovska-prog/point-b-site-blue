import {
  BarChart3, Building2, KeyRound, Layers, LifeBuoy, MessageCircle,
  MessageSquare, Globe, Mail, Send, ShieldCheck, Smartphone, Phone, PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { siTelegram, siInstagram, siViber, siWhatsapp, siMessenger, siTiktok, siFacebook } from "simple-icons";

const RULES: [RegExp, LucideIcon][] = [
  [/чат на сайті|^сайт/i, Globe],
  [/^пошта/i, Mail],
  [/відео/i, PlayCircle],
  [/дзвін|телефон/i, Phone],
  [/рекоменд|аналіт/i, BarChart3],
  [/супровод/i, LifeBuoy],
  [/telegram/i, Send],
  [/instagram/i, MessageCircle],
  [/viber/i, Smartphone],
  [/whatsapp|messenger/i, MessageSquare],
  [/середньому|великому|юросіб/i, Building2],
  [/готова crm|кастомізац|платформа/i, Layers],
  [/незалежн|ліценз|платити/i, KeyRound],
  [/безпек|сервер|дані мають/i, ShieldCheck],
];
const BRANDS: [RegExp, { path: string; title: string }][] = [
  [/telegram/i, siTelegram],
  [/instagram/i, siInstagram],
  [/viber/i, siViber],
  [/whatsapp/i, siWhatsapp],
  [/^facebook/i, siFacebook],
  [/messenger/i, siMessenger],
  [/tiktok/i, siTiktok],
];

function BrandTiles({ items }: { items: string[] }) {
  return (
    <div className="pbxt pbxt--brand">
      {items.map((t, i) => {
        const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
        const name = m ? m[1] : t;
        const desc = m ? m[2] : "";
        const icons = BRANDS.filter(([r]) => r.test(name)).map(([, ic]) => ic);
        const Fallback = icons.length ? null : RULES.find(([r]) => r.test(name))?.[1] ?? MessageSquare;
        return (
          <div className="pbxt__t pbxt__t--brand" key={i}>
            <span className="pbxt__logos" aria-hidden="true">
              {Fallback && <Fallback size={44} strokeWidth={1.5} />}
              {icons.map((ic) => (
                <svg key={ic.title} viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
                  <path d={ic.path} />
                </svg>
              ))}
            </span>
            <span className="pbxt__name">{name}</span>
            {desc && <span className="pbxt__desc">{desc}</span>}
          </div>
        );
      })}
    </div>
  );
}

const FALLBACK: LucideIcon[] = [PlayCircle, Phone, BarChart3, LifeBuoy];

export default function ExtraTiles({ items }: { items: string[] }) {
  if (items.some((t) => BRANDS.some(([r]) => r.test(t)))) return <BrandTiles items={items} />;
  return (
    <div className="pbxt">
      {items.map((t, i) => {
        const [head, ...rest] = t.split(" | ");
        const desc = rest.join(" | ");
        const Icon = RULES.find(([r]) => r.test(head))?.[1] ?? FALLBACK[i % FALLBACK.length];
        return (
          <div className="pbxt__t" key={i}>
            <span className="pbxt__i"><Icon size={26} strokeWidth={1.7} /></span>
            <span className="pbxt__x">
              {desc ? (<><strong className="pbxt__h">{head}</strong><span className="pbxt__s">{desc}</span></>) : t}
            </span>
          </div>
        );
      })}
    </div>
  );
}

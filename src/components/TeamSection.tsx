import "./TeamSection.css";

const TEAM = [
  { name: "Лев Кошовий", role: "CEO, Head of CRM & ERP Solutions", text: "Вибудовує підхід до впровадження, навчає команду і наглядає за всіма проєктами.", img: "/assets/team-lev.webp", pos: "50% 22%" },
  { name: "Валентина Бабенко", role: "Solutions Manager", text: "Підбирає рішення під ваш запит і показує, що саме воно вам дасть.", img: "/assets/team-valentyna.webp", pos: "50% 20%" },
  { name: "Ксенія Крамченко", role: "Project Manager", text: "Веде проєкт від старту до запуску: строки, задачі, комунікація з командою й клієнтом.", img: "/assets/team-kseniia.webp", pos: "50% 20%" },
  { name: "Анастасія Приймак", role: "Інтегратор CRM", text: "Налаштовує CRM під ваші процеси: воронки, поля, автоматизації, імпорт даних — щоб система працювала на вас.", img: "/assets/team-anastasiia.webp", pos: "50% 18%" },
];

export const TeamSection = () => (
  <div className="pb-team__grid">
    {TEAM.map((m) => (
      <article key={m.name} className="pb-team__card">
        <div className="pb-team__ph">
          <img src={m.img} alt={m.name} width={720} height={900} loading="lazy" decoding="async" style={{ objectPosition: m.pos }} />
        </div>
        <h3 className="pb-team__n">{m.name}</h3>
        <p className="pb-team__r">{m.role}</p>
        <p className="pb-team__t">{m.text}</p>
      </article>
    ))}
    <p className="pb-team__dev">Крім команди вище, над проєктами працюють 8 розробників — інтеграції, боти, сайти.</p>
  </div>
);

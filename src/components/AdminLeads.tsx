import React from "react";

/* Вкладка адмінки «Заявки з сайту»: ключ keyCRM і серверний журнал заявок (/api/admin). */

type Lead = Record<string, string>;
type KeyInfo = { source: "admin" | "env" | "none"; last4: string; updatedAt: string | null };

async function adminApi(action: string, extra: object = {}) {
  let login = "";
  let password = "";
  try {
    login = sessionStorage.getItem("pb_admin_login") || "";
    password = sessionStorage.getItem("pb_admin_pw") || "";
  } catch {}
  try {
    const r = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, login, password, ...extra }),
    });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  } catch {
    return { status: 0, data: {} as any };
  }
}

const errorText = (status: number, code?: string) => {
  if (status === 401) return "Сервер не прийняв пароль. Вийдіть з адмінки та увійдіть знову.";
  if (code === "invalid_key") return "Це не схоже на ключ API. Скопіюйте його з keyCRM повністю.";
  if (code === "key_rejected") return "keyCRM не прийняла цей ключ. Старий лишився без змін.";
  if (code === "crm_unreachable" || code === "crm_error")
    return "Не вдалося перевірити ключ у keyCRM. Спробуйте ще раз за хвилину.";
  if (status === 503) return "Серверне сховище на цьому середовищі не налаштоване.";
  return "Сервер не відповів. Спробуйте ще раз.";
};

const FIELDS: [string, string][] = [
  ["telegram", "Telegram"],
  ["role", "Посада"],
  ["service", "Послуга"],
  ["industry", "Сфера"],
  ["employeesCount", "Команда"],
  ["ordersCount", "Замовлень"],
  ["budget", "Бюджет"],
  ["primaryTask", "Задача"],
  ["heardFrom", "Звідки дізналися"],
  ["page", "Сторінка"],
];

const card = "bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs";

export const AdminLeads = () => {
  const [leads, setLeads] = React.useState<Lead[] | null>(null);
  const [hasMore, setHasMore] = React.useState(false);
  const [listError, setListError] = React.useState("");
  const [info, setInfo] = React.useState<KeyInfo | null>(null);
  const [key, setKey] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [note, setNote] = React.useState<{ ok: boolean; text: string } | null>(null);

  const [confirmRef, setConfirmRef] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState("");

  const remove = async (ref: string) => {
    setDeleting(true);
    setDeleteError("");
    const r = await adminApi("deleteLead", { ref });
    setDeleting(false);
    // 404: заявку вже видалено (наприклад, з іншої вкладки).
    if (r.status === 200 || r.data.error === "lead_not_found") {
      setLeads((list) => list?.filter((l) => l.ref !== ref) ?? null);
      setConfirmRef("");
    } else setDeleteError(errorText(r.status, r.data.error));
  };

  const load = React.useCallback(async () => {
    setLeads(null);
    setListError("");
    const [l, k] = await Promise.all([adminApi("leads"), adminApi("keyStatus")]);
    if (l.status === 200) {
      setLeads(l.data.leads);
      setHasMore(l.data.hasMore);
    } else setListError(errorText(l.status, l.data.error));
    if (k.status === 200) setInfo(k.data);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    const r = await adminApi("setKey", { key: key.trim() });
    setBusy(false);
    if (r.status === 200) {
      setInfo(r.data);
      setKey("");
      setNote({ ok: true, text: "Ключ перевірено в keyCRM і збережено. Redeploy не потрібен." });
    } else setNote({ ok: false, text: errorText(r.status, r.data.error) });
  };

  const failed = leads?.filter((l) => l.crm === "failed").length || 0;

  return (
    <div className="space-y-6">
      <form onSubmit={save} className={`${card} space-y-3`}>
        <h3 className="text-lg font-bold text-neutral-950">Ключ API keyCRM</h3>
        <p className="text-xs text-neutral-600">
          {!info
            ? "Стан ключа ще невідомий."
            : info.source === "none"
              ? "Ключ не задано — заявки не передаються в CRM."
              : `Зараз діє ключ, що закінчується на …${info.last4} (${
                  info.source === "admin"
                    ? `оновлено тут ${new Date(info.updatedAt as string).toLocaleString("uk-UA")}`
                    : "з налаштувань Vercel"
                }).`}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            autoComplete="off"
            aria-label="Новий ключ API keyCRM"
            placeholder="Вставте новий ключ"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="flex-1 min-w-0 rounded-xl border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900"
          />
          <button
            type="submit"
            disabled={busy || !key.trim()}
            className="rounded-xl bg-neutral-950 text-white text-xs font-bold px-5 py-2.5 disabled:opacity-50 cursor-pointer"
          >
            {busy ? "Перевіряємо…" : "Перевірити й зберегти"}
          </button>
        </div>
        {note && (
          <p role="status" className={`text-xs font-semibold ${note.ok ? "text-emerald-700" : "text-red-700"}`}>
            {note.text}
          </p>
        )}
      </form>

      <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <h3 className="text-lg font-bold text-neutral-950">Журнал заявок</h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            Усі заявки з форм сайту, зокрема ті, що не дійшли в keyCRM. Видалення тут не прибирає картку в keyCRM.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {leads && (
            <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-bold">
              {hasMore ? "Останні 100" : `Всього: ${leads.length}`}
            </span>
          )}
          {failed > 0 && (
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold">
              Не дійшли в CRM: {failed}
            </span>
          )}
          <button
            type="button"
            onClick={load}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-800 cursor-pointer"
          >
            Оновити
          </button>
        </div>
      </div>

      {listError ? (
        <div role="alert" className={`${card} text-center text-xs text-red-700`}>{listError}</div>
      ) : !leads ? (
        <div className={`${card} text-center text-xs text-neutral-500`}>Завантажуємо…</div>
      ) : leads.length === 0 ? (
        <div className={`${card} text-center text-xs text-neutral-500`}>Заявок у журналі поки немає.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {leads.map((l) => (
            <div key={l.id} className={`${card} space-y-3 ${l.crm === "failed" ? "!border-red-400" : ""}`}>
              <div className="flex items-start justify-between gap-2 border-b border-neutral-100 pb-2">
                <span className="font-bold text-neutral-950 text-sm break-words min-w-0">{l.name}</span>
                <span className="text-[11px] text-neutral-500 whitespace-nowrap">
                  {new Date(l.createdAt).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </div>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${l.crm === "sent" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}
              >
                {l.crm === "sent" ? "У keyCRM" : `Не дійшла в CRM (${l.crmError})`}
              </span>
              <div className="text-xs text-neutral-700 space-y-1 break-words">
                <div>
                  <strong>Телефон:</strong> {l.contact}
                </div>
                {FIELDS.filter(([k]) => l[k]).map(([k, label]) => (
                  <div key={k}>
                    <strong>{label}:</strong> {l[k]}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3">
                {confirmRef === l.ref ? (
                  <>
                    <span className="text-xs text-neutral-700 w-full">Видалити назавжди? Відновити не вийде.</span>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => remove(l.ref)}
                      className="rounded-lg border border-red-400 bg-red-100 text-red-800 px-3 py-1.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {deleting ? "Видаляємо…" : "Так, видалити"}
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => setConfirmRef("")}
                      className="rounded-lg border border-neutral-300 text-neutral-800 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Скасувати
                    </button>
                    {deleteError && <span role="alert" className="text-xs text-red-700 w-full">{deleteError}</span>}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRef(l.ref);
                      setDeleteError("");
                    }}
                    className="rounded-lg border border-neutral-300 text-neutral-800 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Видалити
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

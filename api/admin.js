// Vercel Serverless Function для адмінки: журнал заявок і ключ API keyCRM.
//   POST /api/admin {login, password, action: "leads" | "deleteLead" | "keyStatus" | "setKey", ref?, key?}
// Пароль і email — ті самі, що для /api/cases (ADMIN_PASSWORD, ADMIN_LOGINS).
// Повний ключ keyCRM назад у браузер не віддається — лише останні 4 символи.
import { createHash, timingSafeEqual } from 'node:crypto';
import { hasStore, readLeads, deleteLead, readCrmKey, saveCrmKey } from './_lib/secure.js';

const sha = (v) => createHash('sha256').update(String(v ?? '')).digest();

async function keyStatus() {
  const stored = await readCrmKey();
  const key = stored?.key || process.env.KEYCRM_API_KEY || '';
  return { source: stored?.key ? 'admin' : key ? 'env' : 'none', last4: key.slice(-4), updatedAt: stored?.updatedAt || null };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    return res.status(400).json({ ok: false, error: 'invalid_json' });
  }

  const adminPw = process.env.ADMIN_PASSWORD;
  if (!adminPw) return res.status(503).json({ ok: false, error: 'not_configured' });
  const logins = (process.env.ADMIN_LOGINS || 'point.b.here@gmail.com,olesiazhulkovska@gmail.com')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const loginOk = logins.includes(String(body.login ?? '').trim().toLowerCase());
  if (!loginOk || !timingSafeEqual(sha(body.password), sha(adminPw))) {
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  if (!hasStore()) return res.status(503).json({ ok: false, error: 'not_configured' });

  try {
    if (body.action === 'leads') return res.status(200).json({ ok: true, ...(await readLeads()) });
    if (body.action === 'deleteLead') {
      const done = await deleteLead(String(body.ref ?? ''));
      return done ? res.status(200).json({ ok: true }) : res.status(404).json({ ok: false, error: 'lead_not_found' });
    }
    if (body.action === 'keyStatus') return res.status(200).json({ ok: true, ...(await keyStatus()) });
    if (body.action === 'setKey') {
      const key = String(body.key ?? '').trim();
      if (!/^[A-Za-z0-9+/=_-]{20,300}$/.test(key)) return res.status(400).json({ ok: false, error: 'invalid_key' });
      // Зберігаємо лише ключ, який keyCRM справді приймає.
      let check;
      try {
        check = await fetch('https://openapi.keycrm.app/v1/pipelines?limit=1', {
          headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
          signal: AbortSignal.timeout(8000),
        });
      } catch {
        return res.status(502).json({ ok: false, error: 'crm_unreachable' });
      }
      if (check.status === 401 || check.status === 403) return res.status(400).json({ ok: false, error: 'key_rejected' });
      if (!check.ok) return res.status(502).json({ ok: false, error: 'crm_error', status: check.status });
      await saveCrmKey(key);
      return res.status(200).json({ ok: true, ...(await keyStatus()) });
    }
    return res.status(400).json({ ok: false, error: 'bad_action' });
  } catch (e) {
    console.error('admin api failed', e?.message);
    return res.status(500).json({ ok: false, error: 'storage_failed' });
  }
}

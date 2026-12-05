// Зашифроване сховище у Vercel Blob (журнал заявок і ключ keyCRM).
// Blob-посилання публічні, тому весь вміст шифрується AES-256-GCM.
// Секрет: SETTINGS_SECRET (якщо задано) або BLOB_READ_WRITE_TOKEN.
import { put, list, del } from '@vercel/blob';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const LEADS = 'secure/leads/';
const KEY = 'secure/keycrm/';

export const hasStore = () => !!process.env.BLOB_READ_WRITE_TOKEN;

const keys = () => [process.env.SETTINGS_SECRET, process.env.BLOB_READ_WRITE_TOKEN]
  .filter(Boolean)
  .map((s) => createHash('sha256').update(`pointb:${s}`).digest());

function seal(obj) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', keys()[0], iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64');
}

function open(text) {
  const b = Buffer.from(text, 'base64');
  for (const k of keys()) {
    try {
      const d = createDecipheriv('aes-256-gcm', k, b.subarray(0, 12));
      d.setAuthTag(b.subarray(12, 28));
      return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
    } catch { /* інший секрет */ }
  }
  return null;
}

const write = (path, obj) => put(path, seal(obj), { access: 'public', contentType: 'text/plain', addRandomSuffix: true });

async function read(url) {
  const r = await fetch(url, { cache: 'no-store' });
  return r.ok ? open(await r.text()) : null;
}

// Мітка часу «навпаки»: список Blob відсортований за назвою, тож нові заявки йдуть першими.
export const saveLead = (lead) => write(`${LEADS}${String(1e13 - Date.now()).padStart(13, '0')}.bin`, lead);

export async function readLeads(limit = 100) {
  const { blobs, hasMore } = await list({ prefix: LEADS, limit });
  const leads = (await Promise.all(blobs.map(async (b) => {
    const lead = await read(b.url).catch(() => null);
    return lead && { ...lead, ref: b.pathname };
  }))).filter(Boolean);
  return { leads, hasMore: !!hasMore, unreadable: blobs.length - leads.length };
}

// Видалення заявки назавжди (запит людини про видалення її даних).
export async function deleteLead(ref) {
  if (!ref.startsWith(LEADS) || !ref.endsWith('.bin')) return false;
  const blob = (await list({ prefix: ref, limit: 1 })).blobs.find((b) => b.pathname === ref);
  if (!blob) return false;
  await del(blob.url);
  return true;
}

const keyBlobs = async () => (await list({ prefix: KEY, limit: 100 })).blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1));

// Ключ, збережений через адмінку (або null).
export async function readCrmKey() {
  if (!hasStore()) return null;
  const [latest] = await keyBlobs();
  return latest ? read(latest.url) : null;
}

// Кожне збереження — новий файл (без затримки CDN-кешу), старі видаляються.
export async function saveCrmKey(key) {
  const old = await keyBlobs();
  const record = { key, updatedAt: new Date().toISOString() };
  await write(`${KEY}${Date.now()}.bin`, record);
  if (old.length) await del(old.map((b) => b.url)).catch(() => {});
  return record;
}

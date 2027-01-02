// Serveur Node.js de Casa Montana : héberge le site prérendu (dist/) et l'API de demande de réservation.
// Aucune dépendance externe requise (Node.js >= 20).
// Usage :
//   node server/index.mjs                 -> site + API sur PORT (défaut 3000)
//   node server/index.mjs --api-only      -> API seule sur PORT (défaut 8787), utilisé en développement avec Vite
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const API_ONLY = process.argv.includes('--api-only');
const PORT = Number(process.env.PORT) || (API_ONLY ? 8787 : 3000);
const HOST = process.env.HOST || '127.0.0.1';
// Sur Vercel, seul /tmp est inscriptible (stockage non durable).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/casa-montana' : path.join(ROOT, 'data'));
const RESERVATIONS_FILE = path.join(DATA_DIR, 'reservations.jsonl');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
// Stockage durable optionnel (recommandé sur Vercel) : Upstash Redis via son API REST, sans dépendance.
// Variables acceptées : UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (Upstash direct)
// ou KV_REST_API_URL / KV_REST_API_TOKEN (intégration « Upstash for Redis » du marketplace Vercel).
const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/+$/, '');
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const DURABLE_STORAGE = Boolean(UPSTASH_URL && UPSTASH_TOKEN);
const RESERVATIONS_KEY = 'casa-montana:reservations';
const requestKey = (id) => `casa-montana:request:${id}`;
async function upstash(command) {
  const res = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`Upstash: ${data.error}`);
  return data.result;
}

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'business.json'), 'utf8'));
const R = config.reservation;

// ---------- E-mail transactionnel optionnel (Resend, API REST sans dépendance) ----------
// Variables : RESEND_API_KEY, RESERVATION_FROM_EMAIL (adresse d'envoi vérifiée), RESERVATION_NOTIFY_EMAIL (équipe).
const RESEND_KEY = process.env.RESEND_API_KEY || '';
const EMAIL_FROM = process.env.RESERVATION_FROM_EMAIL || 'Casa Montana <onboarding@resend.dev>';
const NOTIFY_TO = process.env.RESERVATION_NOTIFY_EMAIL || '';
const IG_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN || '';

async function sendEmail({ to, subject, text, replyTo }) {
  if (!RESEND_KEY || !to) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) { console.error('[email] Resend HTTP', res.status); return false; }
    return true;
  } catch (err) {
    console.error('[email] envoi impossible', err.message);
    return false;
  }
}

function formatEmailDate(dateStr, locale) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${dateStr}T12:00:00Z`));
  } catch { return dateStr; }
}

function clientEmailText(rec, lang) {
  const L = lang === 'nl' || lang === 'en' ? lang : 'fr';
  const locale = L === 'fr' ? 'fr-BE' : L === 'nl' ? 'nl-BE' : 'en-GB';
  const date = formatEmailDate(rec.date, locale);
  const time = rec.time.replace(':', 'h');
  const who = rec.group ? (L === 'fr' ? 'plus de ' + R.maxPeopleOnline + ' personnes' : L === 'nl' ? 'meer dan ' + R.maxPeopleOnline + ' personen' : 'more than ' + R.maxPeopleOnline + ' guests') : rec.people + (L === 'fr' ? (rec.people > 1 ? ' personnes' : ' personne') : L === 'nl' ? ' personen' : rec.people > 1 ? ' guests' : ' guest');
  const T = {
    fr: {
      subject: `Votre demande chez Casa Montana — ${rec.reference}`,
      hello: `Bonjour ${rec.firstName},`,
      intro: 'Nous avons bien reçu votre demande de table :',
      date: 'Date', time: 'Heure', people: 'Personnes', ref: 'Référence',
      notConfirmed: 'Il s’agit d’une demande, pas encore d’une réservation confirmée. L’équipe revient vers vous par e-mail ou téléphone pour confirmer la table.',
      address: 'Casa Montana — Rue Charles Sambon 21, 1300 Wavre',
      instagram: 'Une question ? Écrivez-nous sur Instagram : ' + config.social.instagram,
      bye: 'A presto, alla Casa.',
      team: 'Nouvelle demande de table',
    },
    nl: {
      subject: `Je aanvraag bij Casa Montana — ${rec.reference}`,
      hello: `Beste ${rec.firstName},`,
      intro: 'We hebben je tafelaanvraag goed ontvangen:',
      date: 'Datum', time: 'Uur', people: 'Personen', ref: 'Referentie',
      notConfirmed: 'Dit is een aanvraag, nog geen bevestigde reservering. Het team neemt contact met je op per e-mail of telefoon om de tafel te bevestigen.',
      address: 'Casa Montana — Rue Charles Sambon 21, 1300 Wavre',
      instagram: 'Een vraag? Stuur ons een bericht op Instagram: ' + config.social.instagram,
      bye: 'A presto, alla Casa.',
      team: 'Nieuwe tafelaanvraag',
    },
    en: {
      subject: `Your request at Casa Montana — ${rec.reference}`,
      hello: `Hello ${rec.firstName},`,
      intro: 'We have received your table request:',
      date: 'Date', time: 'Time', people: 'Guests', ref: 'Reference',
      notConfirmed: 'This is a request, not a confirmed booking yet. The team will get back to you by email or phone to confirm the table.',
      address: 'Casa Montana — Rue Charles Sambon 21, 1300 Wavre',
      instagram: 'A question? Message us on Instagram: ' + config.social.instagram,
      bye: 'A presto, alla Casa.',
      team: 'New table request',
    },
  }[L];
  const lines = [
    T.hello, '', T.intro, '', `${T.date} : ${date}`, `${T.time} : ${time}`, `${T.people} : ${who}`, `${T.ref} : ${rec.reference}`, '',
    T.notConfirmed, '', T.address, T.instagram, '', T.bye,
  ];
  if (rec.message) lines.splice(9, 0, '', `${rec.firstName} ${rec.lastName}${rec.email ? ' · ' + rec.email : ''}${rec.phone ? ' · ' + rec.phone : ''}`, rec.message ? `“${rec.message}”` : '');
  return { subject: T.subject, text: lines.join('\n'), teamSubject: `${T.team} — ${rec.reference}` };
}

let igCache = { at: 0, items: [] };
async function instagramLatest() {
  if (!IG_TOKEN) return { configured: false, items: [] };
  if (Date.now() - igCache.at < 10 * 60 * 1000 && igCache.items.length) return { configured: true, items: igCache.items };
  try {
    const r = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=3&access_token=${encodeURIComponent(IG_TOKEN)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return { configured: true, items: igCache.items };
    const data = await r.json();
    const items = (Array.isArray(data.data) ? data.data : []).slice(0, 3).map((m) => ({
      id: m.id, caption: (m.caption || '').slice(0, 160), image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url, permalink: m.permalink,
    })).filter((m) => m.image);
    igCache = { at: Date.now(), items };
    return { configured: true, items };
  } catch {
    return { configured: true, items: igCache.items };
  }
}

// ---------- Utilitaires dates (heure de Bruxelles) ----------
function brusselsNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? '';
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    day: map[get('weekday')] ?? date.getDay(),
    minutes: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10),
    date: `${get('year')}-${get('month')}-${get('day')}`,
  };
}
function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function weekdayOf(dateStr) {
  return new Date(dateStr + 'T12:00:00Z').getUTCDay();
}
function toMinutes(hhmm, openMinutes) {
  const [h, m] = String(hhmm).split(':').map((n) => parseInt(n, 10));
  let t = h * 60 + (m || 0);
  if (openMinutes !== undefined && t <= openMinutes) t += 1440;
  return t;
}
function dayRange(day) {
  const d = config.hours.days[String(day)];
  if (!d) return null;
  const open = toMinutes(d.open);
  return { open, close: toMinutes(d.close, open) };
}
function allowedSlots(dateStr) {
  if (R.closedDates.includes(dateStr) || R.specialClosures.some((c) => c.date === dateStr)) return [];
  const range = dayRange(weekdayOf(dateStr));
  if (!range) return [];
  const now = brusselsNow();
  const last = Math.min(range.close - R.lastSeatingBeforeCloseMinutes, 24 * 60 - R.slotMinutes);
  const slots = [];
  for (let m = range.open; m <= last; m += R.slotMinutes) {
    if (dateStr === now.date && m < now.minutes + R.leadTimeMinutes) continue;
    slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return slots;
}

// ---------- Stockage & anti-abus ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
const seenRequests = new Map(); // requestId -> reference
const references = new Set();
if (fs.existsSync(RESERVATIONS_FILE)) {
  for (const line of fs.readFileSync(RESERVATIONS_FILE, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const rec = JSON.parse(line);
      if (rec.requestId && rec.reference) seenRequests.set(rec.requestId, rec.reference);
      if (rec.reference) references.add(rec.reference);
    } catch { /* ligne ignorée */ }
  }
}
const rateBuckets = new Map(); // ip -> [timestamps]
function rateLimited(ip) {
  const now = Date.now();
  const win = 10 * 60 * 1000;
  const list = (rateBuckets.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  rateBuckets.set(ip, list);
  return list.length > 6;
}

function newReference(dateStr) {
  const ymd = dateStr.replaceAll('-', '');
  for (let i = 0; i < 10; i++) {
    const code = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
    const ref = `CM-${ymd}-${code}`;
    if (!references.has(ref)) {
      references.add(ref);
      return ref;
    }
  }
  return `CM-${ymd}-${Date.now().toString(36).toUpperCase()}`;
}

function validateReservation(body) {
  const errors = {};
  const data = body && typeof body === 'object' ? body : {};
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const firstName = str(data.firstName);
  const lastName = str(data.lastName);
  const email = str(data.email).toLowerCase();
  const phone = str(data.phone);
  const occasion = str(data.occasion).slice(0, 40);
  const message = str(data.message);
  const date = str(data.date);
  const time = str(data.time);
  const group = data.group === true;
  const people = Number(data.people);

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = 'Date invalide.';
  if (!time || !/^\d{2}:\d{2}$/.test(time)) errors.time = 'Heure invalide.';
  if (!Number.isInteger(people) || people < 1 || people > 60) errors.people = 'Nombre de personnes invalide.';
  if (!group && Number.isInteger(people) && people > R.maxPeopleOnline) errors.people = `Pour plus de ${R.maxPeopleOnline} personnes, choisissez l’option groupe.`;

  if (!errors.date) {
    const now = brusselsNow();
    const maxDate = addDays(now.date, R.maxDaysAhead);
    if (date < now.date) errors.date = 'Cette date est déjà passée.';
    else if (date > maxDate) errors.date = `Les demandes en ligne sont possibles jusqu’à ${R.maxDaysAhead} jours à l’avance.`;
    else if (!errors.time) {
      const slots = allowedSlots(date);
      const range = dayRange(weekdayOf(date));
      if (!range || R.closedDates.includes(date) || R.specialClosures.some((c) => c.date === date)) {
        errors.date = 'La Casa est fermée ce jour-là. Choisissez une autre date.';
      } else if (slots.length === 0) {
        errors.time = 'Plus aucun créneau n’est disponible pour cette date.';
      } else if (!slots.includes(time)) {
        errors.time = 'Ce créneau n’est pas disponible. Choisissez une autre heure.';
      }
    }
  }

  if (firstName.length < 2 || firstName.length > 60) errors.firstName = 'Indiquez votre prénom (2 à 60 caractères).';
  if (lastName.length < 2 || lastName.length > 60) errors.lastName = 'Indiquez votre nom (2 à 60 caractères).';
  if (!email && !phone) {
    errors.email = 'Indiquez un e-mail ou un téléphone.';
    errors.phone = 'Indiquez un e-mail ou un téléphone.';
  }
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.email = 'Cet e-mail ne semble pas valide.';
  if (phone && (phone.length > 30 || !/^\+?[0-9 .()-]{7,20}$/.test(phone))) errors.phone = 'Ce numéro de téléphone ne semble pas valide.';
  if (message.length > 600) errors.message = 'Message trop long (600 caractères maximum).';
  if (data.consent !== true) errors.consent = 'Le consentement est requis pour traiter votre demande.';

  return {
    errors,
    clean: { firstName, lastName, email, phone, occasion, message, date, time, group, people, lang: str(data.lang).slice(0, 5), requestId: str(data.requestId).slice(0, 80) },
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('too_large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  if (req.method === 'GET' && pathname === '/api/health') return sendJson(res, 200, { ok: true, service: 'casa-montana' });

  if (req.method === 'POST' && pathname === '/api/reservations') {
    const ip = (req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress) || 'unknown';
    if (rateLimited(ip)) return sendJson(res, 429, { ok: false, error: 'Trop de demandes envoyées depuis cette connexion. Réessayez dans quelques minutes ou contactez-nous sur Instagram.' });
    let raw;
    try {
      raw = await readBody(req);
    } catch {
      return sendJson(res, 413, { ok: false, error: 'Requête trop volumineuse.' });
    }
    let body;
    try {
      body = JSON.parse(raw || '{}');
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Requête invalide.' });
    }
    // Honeypot : un robot remplit le champ caché. On répond « ok » sans enregistrer.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return sendJson(res, 200, { ok: true, reference: 'CM-000000-0000', status: 'demande_enregistree' });
    }
    const requestId = typeof body.requestId === 'string' ? body.requestId.trim().slice(0, 80) : '';
    if (requestId && !seenRequests.has(requestId) && DURABLE_STORAGE) {
      // Sur Vercel, chaque instance a sa propre mémoire : on vérifie aussi le stockage durable.
      try {
        const ref = await upstash(['GET', requestKey(requestId)]);
        if (ref) seenRequests.set(requestId, ref);
      } catch (err) {
        console.error('[reservations] lecture Upstash impossible', err.message);
      }
    }
    if (requestId && seenRequests.has(requestId)) {
      return sendJson(res, 200, { ok: true, reference: seenRequests.get(requestId), status: 'demande_enregistree', duplicate: true });
    }
    const { errors, clean } = validateReservation(body);
    if (Object.keys(errors).length > 0) {
      return sendJson(res, 422, { ok: false, error: 'Certaines informations sont incomplètes ou invalides. Merci de vérifier votre demande.', fields: errors });
    }
    const reference = newReference(clean.date);
    const record = {
      reference,
      createdAt: new Date().toISOString(),
      status: 'nouvelle_demande',
      requestId: clean.requestId || crypto.randomUUID(),
      people: clean.people,
      group: clean.group,
      date: clean.date,
      time: clean.time,
      firstName: clean.firstName,
      lastName: clean.lastName,
      email: clean.email,
      phone: clean.phone,
      occasion: clean.occasion,
      message: clean.message,
      consent: true,
      lang: clean.lang || 'fr',
      source: 'site_web',
    };
    if (DURABLE_STORAGE) {
      try {
        await upstash(['SET', requestKey(record.requestId), reference, 'EX', String(90 * 24 * 3600)]);
        await upstash(['RPUSH', RESERVATIONS_KEY, JSON.stringify(record)]);
      } catch (err) {
        console.error('[reservations] enregistrement Upstash impossible', err.message);
        return sendJson(res, 503, { ok: false, error: 'Le service de demande est momentanément indisponible. Merci de réessayer dans quelques minutes ou de nous écrire sur Instagram.' });
      }
    }
    // Copie locale (serveur Node) ou temporaire (Vercel) en complément.
    fs.appendFileSync(RESERVATIONS_FILE, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
    seenRequests.set(record.requestId, reference);

    // Notification optionnelle vers un webhook (Zapier, Make, n8n, outil interne…) si configuré.
    if (process.env.RESERVATION_WEBHOOK_URL) {
      fetch(process.env.RESERVATION_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'reservation_request', record }),
      }).catch(() => { /* la demande est enregistrée localement même si le webhook échoue */ });
    }
    // E-mails optionnels : confirmation au client (dans sa langue) et alerte à l'équipe.
    // Sans clé Resend, rien n'est envoyé : la demande reste enregistrée.
    if (RESEND_KEY) {
      const mail = clientEmailText(record, record.lang);
      const jobs = [];
      if (record.email) jobs.push(sendEmail({ to: record.email, subject: mail.subject, text: mail.text, replyTo: NOTIFY_TO || undefined }));
      if (NOTIFY_TO) jobs.push(sendEmail({ to: NOTIFY_TO, subject: mail.teamSubject, text: clientEmailText(record, 'fr').text + '\n\n' + [record.firstName, record.lastName, record.email, record.phone].filter(Boolean).join(' · ') + (record.message ? '\n' + record.message : '') }));
      await Promise.allSettled(jobs);
    }
    return sendJson(res, 201, { ok: true, reference, status: 'demande_enregistree' });
  }

  if (req.method === 'GET' && pathname === '/api/instagram') {
    const ig = await instagramLatest();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600');
    return sendJson(res, 200, { ok: true, ...ig });
  }

  if (req.method === 'GET' && pathname === '/api/admin/reservations') {
    if (!ADMIN_TOKEN) return sendJson(res, 503, { ok: false, error: 'Administration désactivée : définissez ADMIN_TOKEN.' });
    const auth = req.headers.authorization || '';
    if (auth !== `Bearer ${ADMIN_TOKEN}`) return sendJson(res, 401, { ok: false, error: 'Non autorisé.' });
    const list = [];
    if (DURABLE_STORAGE) {
      try {
        const rows = await upstash(['LRANGE', RESERVATIONS_KEY, '0', '-1']);
        for (const row of Array.isArray(rows) ? rows : []) {
          try { list.push(typeof row === 'string' ? JSON.parse(row) : row); } catch { /* ligne ignorée */ }
        }
        return sendJson(res, 200, { ok: true, count: list.length, reservations: list });
      } catch (err) {
        console.error('[reservations] lecture Upstash impossible', err.message);
        return sendJson(res, 502, { ok: false, error: 'Stockage des demandes momentanément indisponible.' });
      }
    }
    if (fs.existsSync(RESERVATIONS_FILE)) {
      for (const line of fs.readFileSync(RESERVATIONS_FILE, 'utf8').split('\n')) {
        if (!line.trim()) continue;
        try { list.push(JSON.parse(line)); } catch { /* ignore */ }
      }
    }
    return sendJson(res, 200, { ok: true, count: list.length, reservations: list });
  }

  return sendJson(res, 404, { ok: false, error: 'Route API inconnue.' });
}

// ---------- Fichiers statiques (site prérendu) ----------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method Not Allowed');
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }
  if (pathname === '/') pathname = '/index.html';
  let filePath = path.normalize(path.join(DIST, pathname));
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  let stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
  if (stat && stat.isDirectory()) {
    const idx = path.join(filePath, 'index.html');
    if (fs.existsSync(idx)) { filePath = idx; stat = fs.statSync(idx); } else stat = null;
  }
  if (!stat && !path.extname(pathname)) {
    const alt = path.join(DIST, pathname, 'index.html');
    if (fs.existsSync(alt)) { filePath = alt; stat = fs.statSync(alt); }
  }
  let status = 200;
  if (!stat) {
    const nf = path.join(DIST, '404.html');
    if (fs.existsSync(nf)) { filePath = nf; stat = fs.statSync(nf); status = 404; } else { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Page introuvable'); }
  }
  const ext = path.extname(filePath).toLowerCase();
  let cache = 'no-cache';
  if (pathname.startsWith('/assets/')) cache = 'public, max-age=31536000, immutable';
  else if (/^\/(images|brand|og)\//.test(pathname)) cache = 'public, max-age=2592000';
  else if (ext === '.html') cache = 'no-cache';
  const compressible = /\.(html|css|js|json|svg|xml|txt|webmanifest)$/i.test(filePath);
  const wantsGzip = compressible && stat.size > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': cache,
    Vary: 'Accept-Encoding',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000',
  };
  if (wantsGzip && req.method !== 'HEAD') {
    const gz = zlib.gzipSync(fs.readFileSync(filePath), { level: 6 });
    headers['Content-Encoding'] = 'gzip';
    headers['Content-Length'] = gz.length;
    res.writeHead(status, headers);
    return res.end(gz);
  }
  headers['Content-Length'] = stat.size;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
}

// Exporté pour la fonction serverless Vercel (api/[...path].mjs).
export { handleApi };

// Sous Vercel, le module est importé par la fonction : on ne démarre pas de serveur HTTP.
if (!process.env.VERCEL) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
      if (API_ONLY) return sendJson(res, 404, { ok: false, error: 'Mode API uniquement.' });
      return serveStatic(req, res, url);
    } catch (err) {
      console.error('[server] erreur inattendue', err);
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'Erreur serveur.' });
      else res.end();
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`Casa Montana — ${API_ONLY ? 'API seule' : 'site + API'} sur http://${HOST}:${PORT}`);
    if (!API_ONLY && !fs.existsSync(DIST)) console.warn('Attention : dist/ est absent. Lancez « npm run build » avant « npm start ».');
  });
}

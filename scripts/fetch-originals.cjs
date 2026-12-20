// Télécharge les 89 photos originales du transfert SwissTransfer fourni dans originals/
// Usage : node scripts/fetch-originals.cjs
const fs = require('fs');
const path = require('path');

const LINK = process.env.SWISSTRANSFER_LINK || '01a26b55-e4a8-7451-b838-f01aaeb28272';
const outRoot = path.join(process.cwd(), 'originals');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseCookies(res) {
  const list = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const map = {};
  for (const c of list) {
    const [pair] = c.split(';');
    const i = pair.indexOf('=');
    map[pair.slice(0, i)] = pair.slice(i + 1);
  }
  return map;
}

async function fetchRetry(url, opts = {}, tries = 4) {
  let lastErr;
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(url, opts);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      lastErr = e;
      await sleep(1200 * (t + 1));
    }
  }
  throw lastErr;
}

async function pool(items, limit, worker) {
  let i = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

(async () => {
  let pageRes;
  for (let t = 0; t < 4; t++) {
    try { pageRes = await fetch(`https://www.swisstransfer.com/dl/${LINK}`); if (pageRes.ok) break; } catch (e) {}
    await sleep(1500);
  }
  const html = await pageRes.text();
  const cookies = parseCookies(pageRes);
  const cookieHeader = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
  const xsrf = decodeURIComponent(cookies['SWISSTRANSFER-API-XSRF-TOKEN'] || '');
  const re = /\{"id":"(01a26b55-[0-9a-f-]+)","path":"((?:[^"\\]|\\.)*)","size":(\d+),"chunk_size":\d+,"mime_type":"((?:[^"\\]|\\.)*)"/g;
  const files = [];
  let m;
  while ((m = re.exec(html))) files.push({ id: m[1], path: JSON.parse('"' + m[2] + '"'), size: +m[3] });
  console.log('files in transfer:', files.length);
  if (files.length !== 89) throw new Error('Unexpected file count: ' + files.length);

  const headers = {
    Accept: 'application/json', 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest',
    'X-XSRF-TOKEN': xsrf, Origin: 'https://www.swisstransfer.com', Referer: `https://www.swisstransfer.com/dl/${LINK}`, Cookie: cookieHeader,
  };

  let done = 0;
  for (let i = 0; i < files.length; i += 10) {
    const batch = files.slice(i, i + 10);
    let j;
    for (let t = 0; t < 4; t++) {
      const r = await fetch(`https://www.swisstransfer.com/api/1/links/${LINK}/files`, {
        method: 'POST', headers, body: JSON.stringify({ download_url_requests: batch.map((f) => ({ file: f.id })) }),
      });
      j = await r.json();
      if (j.result === 'success') break;
      await sleep(1500);
    }
    if (!j || j.result !== 'success') throw new Error('API error ' + JSON.stringify(j));
    await pool(j.data, 4, async (d) => {
      const f = files.find((x) => x.id === d.file);
      const dest = path.join(outRoot, f.path);
      if (fs.existsSync(dest) && fs.statSync(dest).size === f.size) { done++; return; }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const buf = await fetchRetry(d.url);
      if (buf.length !== f.size) throw new Error('Size mismatch ' + f.path);
      fs.writeFileSync(dest, buf);
      done++;
    });
    console.log('downloaded', done, '/', files.length);
  }
  console.log('DONE');
})().catch((e) => { console.error(e); process.exit(1); });

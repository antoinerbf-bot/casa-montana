// Adaptateur serverless (Vercel) pour l'API de Casa Montana.
// La logique reste dans server/index.mjs (source unique, aussi utilisée par `npm start`).
// Attention : sur Vercel le stockage local (/tmp) n'est pas durable. Définissez
// RESERVATION_WEBHOOK_URL pour recevoir chaque demande, ou hébergez server/index.mjs
// sur un serveur Node avec un disque persistant (voir docs/DEPLOYMENT.md).
import { handleApi } from './index.mjs';

export async function runApi(req, res, pathname) {
  try {
    const url = new URL(pathname, 'http://localhost');
    await handleApi(req, res, url);
  } catch (err) {
    console.error('[api] erreur inattendue', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: 'Erreur serveur.' }));
    } else {
      res.end();
    }
  }
}

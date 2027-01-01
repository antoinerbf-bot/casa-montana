# Déploiement

Le site est composé de deux parties :

1. un **front statique prérendu** (`dist/`) : HTML complet par route, JS/CSS, images AVIF/WebP, `sitemap.xml`, `robots.txt` ;
2. un **serveur Node.js sans dépendance** (`server/index.mjs`, Node ≥ 20) qui sert `dist/` et l'API `/api/*`.

Le site est en ligne sur Vercel : **https://casa-montana.vercel.app** (voir section 4). Les étapes ci-dessous décrivent aussi la mise en ligne sur un serveur Node avec domaine propre.

## 1. Préparer la configuration

- Renseigner les informations validées dans `config/business.json` (voir `docs/CONTENU-A-CONFIRMER.md`).
- Logo officiel : `public/brand/logo-master.png` et ses déclinaisons sont déjà en place. En cas de nouveau fichier : `node scripts/brand-assets.mjs --from <fichier carré>` puis `npm run brand`.
- Définir l'URL réelle au moment du build : `VITE_SITE_URL=https://www.domaine.be` (canonical, Open Graph, JSON-LD, sitemap, robots).

## 2. Construire

```bash
npm ci
npm run build     # tsc --noEmit + vite build + SSR + prérendu + sitemap/robots
```

Résultat : dossier `dist/` (environ 37 Mo avec les images). Vérifier la sortie : « 10 routes prérendues » et l'URL du site affichée.

## 3. Héberger sur un serveur Node (VPS, cPanel/O2Switch avec Node, etc.)

```bash
PORT=3000 HOST=127.0.0.1 ADMIN_TOKEN=<jeton-long-aleatoire> \
DATA_DIR=/var/lib/casa-montana/data \
RESERVATION_WEBHOOK_URL=<url-optionnelle> \
node server/index.mjs
```

- `DATA_DIR` doit être **hors du dossier déployé** et sauvegardé (fichier `reservations.jsonl`). Sans cela, une mise à jour du code peut effacer les demandes.
- `HOST=127.0.0.1` : le serveur n'écoute que localement, derrière un reverse proxy HTTPS.
- Ne jamais laisser `ADMIN_TOKEN` vide en production (l'endpoint admin reste alors inaccessible, ce qui est sûr, mais l'administration devient impossible).
- Processus géré par `systemd`, PM2 ou le gestionnaire Node du panel, avec redémarrage automatique.

### Variante cPanel / o2switch (application Node.js)

1. Envoyer le projet dans un dépôt Git, puis le cloner depuis cPanel → **Git™ Version Control** (ou copier les fichiers par le gestionnaire de fichiers, sans `node_modules/`, `dist/`, `originals/` ni `data/`).
2. Dans cPanel → **Setup Node.js App** (Application Node.js) : créer une application avec pour racine le dossier du projet, fichier de démarrage `server/index.mjs`, version Node ≥ 20, mode Production.
3. Renseigner les variables d'environnement de l'application : `HOST=127.0.0.1`, `ADMIN_TOKEN` (jeton long), `DATA_DIR=/home/<utilisateur>/casa-montana-data` (hors du dossier du code), et `RESERVATION_WEBHOOK_URL` si un webhook est utilisé. Le port est fourni par l'application Node de cPanel (`PORT`).
4. Ouvrir le terminal cPanel dans le dossier du projet et construire le site avec l'URL réelle :

```bash
npm ci
VITE_SITE_URL=https://www.domaine.be SITE_URL=https://www.domaine.be npm run build
```

5. Redémarrer l'application Node depuis cPanel. Relier le domaine à l'application, activer HTTPS (AutoSSL / Let's Encrypt) et vérifier `https://www.domaine.be/api/health`.
6. Après chaque mise à jour : `git pull`, `npm ci`, `npm run build` (avec `VITE_SITE_URL`), puis redémarrer l'application. `DATA_DIR` n'est pas touché.

> Le build (`npm run build`) doit être relancé à chaque changement de contenu ou de code : il régénère `dist/` (HTML prérendu, sitemap, robots).

### Exemple de reverse proxy Nginx

```nginx
server {
  listen 443 ssl http2;
  server_name www.domaine.be;
  # ssl_certificate ... (Let's Encrypt)
  client_max_body_size 1m;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
  }
}
server {
  listen 80;
  server_name www.domaine.be domaine.be;
  return 301 https://www.domaine.be$request_uri;
}
```

Rediriger `domaine.be` → `www.domaine.be` (ou l'inverse) pour un canonical unique. Conserver les en-têtes de sécurité du serveur Node.

## 4. Vercel (déployé)

Projet Vercel : `antoinerbf-bots-projects/casa-montana` → **https://casa-montana.vercel.app**.

- `vercel.json` : build `npm run build`, sortie `dist/`, `trailingSlash: false`, en-têtes de cache et de sécurité, configuration des fonctions de `api/`.
- `api/health.mjs`, `api/reservations.mjs`, `api/admin/reservations.mjs` : fonctions serverless qui appellent la même logique que le serveur Node (`server/vercel-api.mjs` → `server/index.mjs`). `server/index.mjs` ne démarre pas de serveur HTTP quand `VERCEL` est défini.
- Variables d'environnement de production : `VITE_SITE_URL=https://casa-montana.vercel.app`, `ADMIN_TOKEN` (secret, pour `GET /api/admin/reservations` ; une copie locale est dans `data/admin-token.txt`, hors dépôt) et les variables de l'intégration Vercel « Upstash for Redis » (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, …).
- Déployer : `vercel --prod --yes` depuis la racine du projet.
- **Stockage des demandes** : sur Vercel, le disque `/tmp` n'est pas durable (les demandes peuvent disparaître). Solutions :
  - **En place** : la ressource Upstash Redis `casa-montana-reservations` (intégration marketplace « Upstash for Redis », offre gratuite) est reliée au projet ; ses variables `KV_REST_API_URL` / `KV_REST_API_TOKEN` sont lues par `server/index.mjs` (équivalentes à `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). Les demandes sont enregistrées dans Redis (clé `casa-montana:reservations`, 90 jours de déduplication par `requestId`) et consultables via `GET /api/admin/reservations` avec `ADMIN_TOKEN`. Gérer la base : https://vercel.com/d/dashboard/integrations/upstash/icfg_FcuONian8FyvZzrSG9b23JPa/resources/store_SHlWBMKK9cg9q2jR
  - Ou définir `RESERVATION_WEBHOOK_URL` pour recevoir chaque demande (Make, n8n, Zapier…).
  - Ou héberger `server/index.mjs` sur un serveur Node (section 3) pour un stockage `reservations.jsonl` permanent.
- Déploiement automatique : le dépôt GitHub `antoinerbf-bot/casa-montana` est relié au projet ; chaque push sur `main` déclenche un déploiement de production.
- Domaine propre : Vercel → Project Settings → Domains → ajouter `www.domaine.be`, puis `VITE_SITE_URL=https://www.domaine.be` et redéployer.

Un hébergement purement statique (sans les fonctions `api/`) ferait fonctionner le site, mais pas le formulaire de réservation.

## 5. Checklist avant mise en ligne

- [ ] `docs/CONTENU-A-CONFIRMER.md` : lignes 1 à 12 au minimum validées.
- [x] Logo officiel en place, `npm run build` relancé.
- [x] `VITE_SITE_URL` = adresse réelle : `https://casa-montana.vercel.app` (vérifier `dist/sitemap.xml`, `dist/robots.txt`, canonical et `og:url` sur `/`). À mettre à jour si un domaine propre est ajouté.
- [ ] HTTPS actif, redirection HTTP → HTTPS.
- [ ] `ADMIN_TOKEN` fort et gardé hors dépôt ; `DATA_DIR` persistant et sauvegardé. Sur Vercel : `ADMIN_TOKEN` et le stockage Upstash Redis sont configurés.
- [ ] Canal de réception des demandes testé (webhook ou consultation admin) ; envoi réel d'une demande test puis suppression de la ligne dans `reservations.jsonl`.
- [x] `mentions-legales` : hébergeur (Vercel Inc.) et responsable de la publication (CASA MONTANA SRL) complétés.
- [ ] Test sur un vrai mobile : barre fixe « La carte / Réserver / Itinéraire », menu, formulaire.
- [ ] GA4 : identifiant renseigné ou laissé vide (aucun script chargé dans ce cas).
- [ ] Avertir l'établissement que la table n'est jamais confirmée automatiquement par le site.

## 6. Sauvegarde et exploitation

- Sauvegarder `DATA_DIR/reservations.jsonl` quotidiennement.
- Consulter les demandes : `curl -H "Authorization: Bearer $ADMIN_TOKEN" https://www.domaine.be/api/admin/reservations`.
- Suivi : `GET /api/health` → `{ "ok": true, "service": "casa-montana" }`.
- Mise à jour : `git pull` (ou copie), `npm ci`, `npm run build` (avec `VITE_SITE_URL=https://www.domaine.be`), redémarrage du processus. `DATA_DIR` n'est pas touché.
- Le serveur Node compresse les fichiers texte (gzip) et applique les en-têtes de sécurité de base (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS).

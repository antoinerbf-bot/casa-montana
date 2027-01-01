# Casa Montana — site officiel

Site vitrine multilingue (français, néerlandais, anglais) pour **Casa Montana — Aperitivo Italiano & Bar à Spritz**, Rue Charles Sambon 21, 1300 Wavre (CASA MONTANA SRL, BE 1040.598.776).

Concept : « La Dolce Vita, à deux pas de chez vous. » — signature : « On vient pour un verre. On reste pour le moment. »

## Stack

- React 19 + TypeScript strict + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite`) + `react-router-dom` 7 + `lucide-react`.
- Rendu prérendu (SSR) à la compilation : `src/entry-server.tsx` + `scripts/prerender.mjs` génèrent un HTML complet par route, `sitemap.xml` et `robots.txt`.
- Découpage par route : chaque page est chargée à la demande (`React.lazy` dans `src/App.tsx`) et a son propre fichier JavaScript. `src/main.tsx` charge le fichier de la route courante avant d'hydrater le HTML prérendu.
- Serveur Node.js sans dépendance (`server/index.mjs`, Node ≥ 20) : héberge `dist/` et expose l'API de demande de réservation. Une variante serverless Vercel existe dans `api/` (voir `docs/DEPLOYMENT.md`).
- Pipeline images : `sharp` → AVIF + WebP responsives (480 / 768 / 1080 / 1440 / 1920 px), manifeste `src/data/images.generated.json`.

## Démarrage rapide

```bash
npm install
npm run build          # typecheck + build client + build SSR + prérendu des 28 routes (9 pages × 3 langues + 404)
npm start              # site + API sur http://127.0.0.1:3000 (PORT pour changer)
```

Développement (hot reload) :

```bash
npm run dev:api        # API seule sur http://127.0.0.1:8787 (Vite proxy /api vers 8787)
npm run dev            # Vite sur http://127.0.0.1:5173
```

Régénérer les images (les originaux doivent être présents dans `originals/`) :

```bash
npm run images
```

## Variables d'environnement

| Variable | Usage | Défaut |
|----------|-------|--------|
| `PORT` | Port du serveur Node | `3000` (`8787` en `--api-only`) |
| `HOST` | Interface d'écoute | `127.0.0.1` (mettre `0.0.0.0` derrière un reverse proxy) |
| `ADMIN_TOKEN` | Jeton `Authorization: Bearer …` pour `GET /api/admin/reservations` | vide (endpoint désactivé) |
| `DATA_DIR` | Dossier de stockage des demandes (`reservations.jsonl`) | `./data` |
| `RESERVATION_WEBHOOK_URL` | URL appelée en POST JSON à chaque nouvelle demande (Slack, Make, n8n, e-mail…) | vide |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Stockage durable des demandes sur Upstash Redis (recommandé sur Vercel, sans dépendance npm). Sur Vercel, l'intégration « Upstash for Redis » du marketplace fournit `KV_REST_API_URL` / `KV_REST_API_TOKEN`, aussi acceptés | vide (stockage fichier local ou `/tmp` sur Vercel) |
| `VITE_SITE_URL` / `SITE_URL` | URL publique utilisée à la compilation pour canonical, Open Graph, JSON-LD, sitemap, robots | `https://casa-montana.vercel.app` |

Aucun secret n'est écrit dans le code. Ne jamais committer de fichier `.env`. Un modèle est fourni dans `.env.example`.

## Pages

| Route | Contenu |
|-------|---------|
| `/` | Accueil en 11 sections (hero, Benvenuti, Aperitivo, Une Casa qui vit, La Casa Live, Visages, Occasions interactives, Journal, CTA final, Adresse & carte, pied de page) |
| `/la-casa` | L'esprit du lieu, récit, chapitres de soirée, décor |
| `/la-carte` | 4 catégories confirmées : L'aperitivo (Spritz), Cocktails, Vini, Gli antipasti — sans prix ni produits inventés |
| `/evenements` | La Casa Live : univers concerts / DJ / soirées, galerie musique, renvoi Instagram. Aucun événement inventé |
| `/galerie` | 41 photos avec filtres (Tout, L'aperitivo, La Casa, Les visages, En musique) et visionneuse |
| `/reservation` | Demande de réservation en 3 étapes + récapitulatif + écran de confirmation |
| `/contact` | Adresse, horaires indicatifs, carte OpenStreetMap chargée au clic, réseaux sociaux |
| `/mentions-legales`, `/confidentialite` | Pages légales (RGPD) |
| `*` | Page 404 en HTTP 404 et `noindex` |

## Langues et adresses

- Chaque page existe en trois langues avec sa propre adresse : `/la-carte` (français), `/nl/la-carte` (néerlandais), `/en/la-carte` (anglais). La page d'accueil néerlandaise est `/nl`, l'anglaise `/en`.
- La langue est lue dans l'adresse : le HTML prérendu et la page affichée sont toujours dans la même langue, y compris pour les robots et les partages sociaux.
- Le sélecteur de langue de l'en-tête renvoie vers la même page dans l'autre langue. Les anciennes adresses `?lang=nl` et `?lang=en` sont redirigées vers la nouvelle adresse.
- Chaque page déclare ses versions `hreflang` (fr, nl, en, x-default) et son adresse `canonical` dans la langue courante. Le plan du site (`sitemap.xml`) liste les 27 pages dans les trois langues avec leurs versions alternes.
- Les liens internes utilisent `LocalLink` (`src/components/LocalLink.tsx`) : il ajoute le préfixe de langue automatiquement.
- Les titres, descriptions et textes légaux existent dans les trois langues (`src/i18n/{fr,nl,en}.ts`).

## Modifier les contenus

- **Coordonnées, horaires, règles de réservation, crédits, fonctionnalités** : `config/business.json` (source unique). Champs `phone` et `email` vides → non affichés. Un `npm run build` est nécessaire après modification.
- **Carte** : `src/data/menu.ts`. Seules 4 catégories sont publiées, sans prix. Pour publier un produit : ajouter `{ name, description, price, allergens }` dans `items` de la catégorie, puis `npm run build`.
- **Événements confirmés** : `src/data/events.ts` (`events: []` aujourd'hui). Ajouter un objet `{ id, title, date, startTime, endTime, description, image, imageAlt, bookingUrl }` ; il apparaît sur `/evenements`.
- **Occasions** : `src/data/occasions.ts`.
- **Photos de la galerie** : `src/data/photos.ts`. Les images proviennent de `scripts/images.config.mjs` → `npm run images`.
- **Logo** : logo officiel dans `public/brand/logo-master.png` (médaillon rond, 1024×1024, fond transparent). Déclinaisons générées par `npm run brand` : `logo-160/320/512/640.png`, `favicon-32/48.png`, `apple-touch-icon.png` (180×180) et l'image Open Graph. Pour changer de logo : `node scripts/brand-assets.mjs --from <fichier carré>` puis `npm run build`.
- **Effets 3D et mouvement** : `Tilt` (inclinaison + reflet qui suit le pointeur), `Parallax` (profondeur au défilement), `Reveal` avec `effect="3d"` (apparition en perspective) et `Coverflow3D` (album 3D de la section « Les visages », `src/components/Coverflow3D.tsx` : flèches, points, clavier, glissement tactile, lecture automatique). Le hero et les en-têtes de page réagissent au pointeur. Les effets au pointeur sont réservés aux appareils à pointeur fin et tout est désactivé si `prefers-reduced-motion` est actif. Chaque changement de page entre en perspective (`PageTransition` dans `src/components/Layout.tsx`). La section finale de l'accueil (`FacadeScene`, `src/components/FacadeScene.tsx`) est une scène 3D : façade, halos, faisceau, poussières et médaillon sur des plans de profondeur différents, caméra qui suit le pointeur ; les pages secondaires utilisent la même scène via `CtaBand`.
- **Accueil « Une soirée à la Casa »** : onze sections (hero, Benvenuti, Aperitivo, Une Casa qui vit, La Casa Live, Visages, Occasions, Journal, CTA final, Adresse & carte, pied de page), dont six tableaux plein écran (hero, l'aperitivo, la Casa Live, les visages, les occasions, la façade) dans `src/pages/Home.tsx`, styles `.chapitre*` en fin de `src/styles/app.css`. Un seul moteur de profondeur (un écouteur de défilement, un pointeur) règle `--p` par chapitre et `--mx` / `--my` sur la racine ; chaque photo choisit son amplitude avec `--d`. Le défilement agit aussi sur mobile ; le pointeur, seulement sur pointeur fin ; tout est coupé si `prefers-reduced-motion` est actif.
- **Textes des pages** : `src/pages/*.tsx`, styles dans `src/styles/app.css`.
- **Traductions** : `src/i18n/fr.ts` est la référence ; `src/i18n/en.ts` et `src/i18n/nl.ts` contiennent les versions anglaise et néerlandaise. Toute clé ajoutée dans `fr.ts` doit exister dans les deux autres langues (vérifié par TypeScript).

## Demande de réservation (API)

`POST /api/reservations` — corps JSON :

```json
{
  "requestId": "uuid-fourni-par-le-client",
  "people": 4, "group": false,
  "date": "2026-12-23", "time": "19:00",
  "firstName": "Camille", "lastName": "Dupont",
  "email": "camille@example.com", "phone": "",
  "occasion": "amis", "message": "", "consent": true, "website": ""
}
```

- Validation serveur : créneau réellement ouvert (horaires, fermetures, délai de 60 min, 60 jours à l'avance), 1 à 12 personnes en ligne (au-delà : `group: true`), e-mail ou téléphone, consentement obligatoire.
- Anti-abus : pot de miel `website`, limitation à 6 demandes / 10 min / IP, idempotence par `requestId` (même `requestId` → même référence, pas de doublon).
- Réponses : `201 { ok: true, reference: "CM-AAAAMMJJ-XXXX", status: "demande_enregistree" }` ; `200` avec `duplicate: true` ; `422 { ok: false, error, fields }` ; `429` ; `400`.
- Stockage : `data/reservations.jsonl` (une ligne JSON par demande). Si Upstash Redis est configuré (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`, ou `KV_REST_API_URL` / `KV_REST_API_TOKEN` fournis par l'intégration Vercel), les demandes sont enregistrées durablement dans Upstash Redis (clé `casa-montana:reservations`) et `GET /api/admin/reservations` les lit depuis Redis. Aucun e-mail n'est envoyé par le serveur : brancher `RESERVATION_WEBHOOK_URL` ou consulter les demandes.
- Administration : `GET /api/admin/reservations` avec `Authorization: Bearer $ADMIN_TOKEN` (renvoie `{ ok, count, reservations }`).
- `GET /api/health` → `{ "ok": true, "service": "casa-montana" }`.

La table n'est **jamais** confirmée automatiquement : l'écran final et les pages l'indiquent explicitement.

## Analytique et consentement

- Bandeau de consentement (`cm_consent_v1` dans `localStorage`), refus par défaut : `public/consent-init.js` positionne `analytics_storage: denied` avant tout chargement.
- GA4 n'est chargé que si `config/business.json` → `features.analyticsGa4Id` est renseigné **et** que l'utilisateur a accepté.
- Événements suivis : `reservation_start`, `reservation_request_submitted`, `menu_view`, `event_view`, `directions_click`, `phone_click`, `instagram_click`, `share_click` (`src/lib/analytics.ts`).
- Carte OpenStreetMap chargée uniquement après clic ; aucun son d'ambiance (aucun fichier sous licence disponible, champ `features.ambienceAudioUrl` vide → non affiché).
- Polices : hébergées localement dans `public/fonts` (Cormorant Garamond, Manrope, Caveat — sous-ensembles latin et latin-ext, fichiers variables). `src/styles/fonts.css` est généré par `npm run fonts`.

## Structure

```
config/business.json        configuration unique (établissement, horaires, réservation, crédits)
server/index.mjs            serveur statique + API (aucune dépendance)
scripts/                    pipeline images, prérendu, téléchargement des originaux
originals/                  89 photos originales (448 Mo, non servies, à conserver séparément)
public/images/              320 fichiers AVIF/WebP générés
public/brand/, public/og/   logo officiel, ses déclinaisons et l'image Open Graph 1200×630
src/pages/, src/components/ pages et composants
src/data/                   menu, occasions, événements, photos, manifeste images
src/lib/                    business, horaires, analytique
src/styles/app.css          design system
docs/                       livraison, déploiement, contenus à confirmer, inventaire photos
```

## Documentation

- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — mise en ligne (Node, reverse proxy, HTTPS, sauvegardes).
- [`docs/CONTENU-A-CONFIRMER.md`](docs/CONTENU-A-CONFIRMER.md) — informations à valider avant publication.
- [`docs/RAPPORT-LIVRAISON.md`](docs/RAPPORT-LIVRAISON.md) — tests réellement exécutés et résultats.
- [`docs/INVENTAIRE-PHOTOS.md`](docs/INVENTAIRE-PHOTOS.md) — inventaire des 89 photos originales.

## État de la mise en ligne

Le site est en ligne sur **https://casa-montana.vercel.app** (build avec `VITE_SITE_URL=https://casa-montana.vercel.app`). Le logo officiel est en place. Les demandes de réservation sont enregistrées durablement dans Upstash Redis (intégration Vercel « Upstash for Redis », ressource `casa-montana-reservations`, offre gratuite) et consultables via `GET /api/admin/reservations` avec `ADMIN_TOKEN`. Aucune notification automatique n'est encore branchée (`RESERVATION_WEBHOOK_URL` vide). Plusieurs informations doivent encore être confirmées : voir `docs/CONTENU-A-CONFIRMER.md`.

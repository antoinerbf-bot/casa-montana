# Rapport de livraison — tests réellement exécutés

Date des tests : 17 décembre 2026. Environnement : Windows, Node.js v26.13.1, npm, Chrome headless (CDP). Tous les résultats ci-dessous proviennent de commandes ou de navigateurs réels exécutés pendant le développement. Les éléments non testés sont signalés comme tels.

## 1. Compilation et prérendu

| Test | Commande | Résultat |
|------|----------|----------|
| TypeScript strict | `npx tsc --noEmit` | OK, 0 erreur |
| Build complet | `npm run build` | OK : build client, build SSR, 10 routes prérendues (`/`, `/la-casa`, `/la-carte`, `/evenements`, `/galerie`, `/reservation`, `/contact`, `/mentions-legales`, `/confidentialite`, `/404`), `sitemap.xml`, `robots.txt` |
| Poids du bundle | sortie Vite | JS ≈ 387 kB (gzip ≈ 117 kB), CSS ≈ 67 kB (gzip ≈ 14 kB) |
| Images | `npm run images` | 312 fichiers AVIF + WebP créés dans `public/images/` (≈ 17 Mo), 46 originaux utilisés, image OG 1200×630 générée. Logo officiel (27/12/2026) : `logo-master.png` 1024 px + déclinaisons 160/320/512/640, favicons 32/48, icône Apple 180 et image OG avec logo via `npm run brand` |

## 2. API de réservation (curl sur le serveur local)

Serveur : `PORT=8765 ADMIN_TOKEN=dev-secret-token node server/index.mjs`.

| Cas | Résultat observé |
|-----|------------------|
| `GET /api/health` | `200 {"ok":true,"service":"casa-montana"}` |
| `POST /api/reservations` valide (4 pers., mer. 23/12/2026, 19:00) | `201 {"ok":true,"reference":"CM-20261223-5C80","status":"demande_enregistree"}` |
| Même `requestId` renvoyé | `200`, même référence, `"duplicate":true`, aucune ligne ajoutée |
| Date fermée (lundi 21/12/2026) | `422`, champ `date` : « La Casa est fermée ce jour-là. » |
| Créneau invalide (23:45) | `422`, champ `time` : « Ce créneau n’est pas disponible. » |
| Consentement manquant | `422`, champ `consent` : « Le consentement est requis… » |
| Pot de miel rempli (`website`) | `200` réponse factice `CM-000000-0000`, rien enregistré |
| `GET /api/admin/reservations` sans jeton | `401 {"ok":false,"error":"Non autorisé."}` |
| `GET /api/admin/reservations` avec `Bearer dev-secret-token` | `200`, `count: 1`, demande listée |
| 7e envoi en moins de 10 min (constaté aussi depuis le navigateur) | `429` « Trop de demandes envoyées depuis cette connexion… » |

Les lignes de test écrites dans `data/reservations.jsonl` ont été supprimées après les tests ; le dossier `data/` est vide.

## 3. Parcours navigateur réel (Chrome headless, CDP)

Script automatisé sur le site servi par `http://127.0.0.1:8765` (build de production prérendu + hydraté). 18 contrôles :

| Contrôle | Résultat |
|----------|----------|
| Bandeau de consentement affiché, bouton « Accepter » → bandeau masqué, `cm_consent_v1 = granted` | OK |
| Sélecteur d'occasions (accueil) : clic sur « Un afterwork » → visuel, texte, `aria-pressed` et lien CTA mis à jour (`/reservation?occasion=afterwork&people=6`) | OK |
| Lien d'occasion → formulaire prérempli (6 personnes) | OK |
| Étape 1 sans date/heure → erreurs « Choisissez une date. », « Choisissez une heure. » | OK |
| Date un lundi → liste d'heures désactivée (« Fermé ce jour-là ») | OK |
| Date valide (mer. 23/12/2026) → 16 créneaux de 16:00 à 23:30 ; 19:00 → étape 2 | OK |
| Étape 2 vide → erreurs prénom, nom, e-mail/téléphone, consentement | OK |
| Étape 2 remplie → étape 3 récapitulatif (date, 19h00, 6 personnes, nom, e-mail, occasion, message) | OK |
| Envoi → écran « Demande bien reçue, merci ! », référence `CM-20261223-4606`, texte « ce n'est pas encore une réservation confirmée », ligne enregistrée dans `data/reservations.jsonl` | OK |
| Erreurs console pendant le parcours | 0 |
| Galerie : 43 photos, clic → visionneuse `dialog`, suivant → photo 2/43, `Échap` → fermeture | OK |
| Galerie : filtre « En musique » → 11 photos, compteur mis à jour | OK |
| Événements : message Instagram affiché, visionneuse musique (1/11) s'ouvre, bouton fermer fonctionne | OK |
| Contact : aucun iframe avant clic, clic « Afficher la carte » → iframe OpenStreetMap chargé | OK |
| La carte : clic onglet « Vini » → défilement (`#vini`) et onglet actif « Vini » | OK |
| Mobile 390×844 : barre fixe et burger visibles | OK |
| Mobile : menu ouvert (`aria-expanded=true`, verrouillage du défilement), clic « La Casa » → navigation, menu fermé, page en haut | OK |
| Erreurs console sur contact / carte / mobile | 0 |

Remarque : un premier essai d'envoi a échoué en `429` (limitation de débit déjà atteinte par les tests curl) et le formulaire a affiché le message d'erreur du serveur ; après redémarrage du serveur (compteurs remis à zéro), l'envoi a réussi. Ce comportement confirme la limitation anti-abus et sa gestion côté interface.

## 4. Contrôle statique des pages (captures Chrome headless)

10 routes × 2 tailles (1440×900 et 390×844) = 20 captures, avec défilement complet pour déclencher les images différées.

- Erreurs console / requêtes en échec : aucune (hors `404` attendu sur `/page-inexistante`).
- Débordement horizontal : aucun sur les 20 captures.
- Titre et `H1` uniques par page : OK.
- JSON-LD (`BarOrPub`, `WebSite`) présent sur les 9 pages indexables ; absent de la 404 (voulu), page 404 servie en HTTP 404 avec `noindex`.
- Revue visuelle effectuée sur : accueil (hero desktop et mobile), La Casa (desktop), La Carte (desktop et mobile), Soirées (desktop), Réservation (desktop et mobile), Contact (desktop). Défauts relevés et corrigés : bouton « Partager » du pied de page mal aligné (corrigé en CSS). Les captures des autres pages n'ont pas été inspectées visuellement une par une (métriques uniquement) ; `galerie_desktop.jpg` dépassait la limite de taille de lecture et n'a pas été revue.

## 5. Sources consultées

- **Instagram** `@casa.montana.wavre` : profil public accessible (bio « L'arte di vivere all'italiana », « Spritz • Vini • Antipasti », « Live Music & Events », mise en avant EVENT/AGENDA). Utilisé pour le ton et les catégories confirmées. Les publications n'ont pas été archivées.
- **Facebook** : la page `Casa.Montana.Wavre` n'a pas pu être consultée lors des tests (accès refusé) et l'URL fournie par un message de groupe était inutilisable ; l'URL retenue est donc à confirmer.
- **Photos** : 89 fichiers originaux re-téléchargés depuis le lien SwissTransfer fourni (2 dossiers : Photo Flo 29, SELECTION CASA 60), inventoriés dans `docs/INVENTAIRE-PHOTOS.md`.
- **Logo** : logo officiel fourni par l'établissement le 27 décembre 2026 (image carrée 1600×1600), détouré en médaillon rond transparent.
- Les horaires, le téléphone et l'e-mail n'ont pas été publiés depuis des sources tierces non validées.

## 6. Non testé / non mesuré

- **Lighthouse / Core Web Vitals** : non exécuté ; aucun score de performance n'est annoncé.
- **Envoi d'e-mails** : non implémenté (aucun fournisseur configuré) ; seul le webhook optionnel ou la consultation admin permettent de récupérer les demandes.
- **Navigateurs réels autres que Chrome** (Safari iOS, Firefox) : non testés.
- **Hébergement / HTTPS / déploiement public** : non réalisé (voir `docs/DEPLOYMENT.md`).
- **Multilingue** : structure prête, mais seule la version française existe.
- **Son d'ambiance** : aucun fichier sous licence, fonctionnalité masquée.
- **GA4** : identifiant vide, aucun script de mesure chargé ; les événements sont définis dans le code mais n'ont pas été vérifiés dans GA4.
- **Polices** : chargées depuis Google Fonts (dépendance externe au chargement).

## 7. Points d'attention

- Le logo officiel est en place ; l'URL de site par défaut reste un exemple et plusieurs informations doivent être validées : voir `docs/CONTENU-A-CONFIRMER.md`.
- Le dossier `originals/` (448 Mo) est exclu de Git via `.gitignore` ; il faut le conserver à part.
- `data/` est exclu de Git et vide après nettoyage des tests.

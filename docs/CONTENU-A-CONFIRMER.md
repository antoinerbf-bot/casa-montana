# Contenu à confirmer avant publication

Aucune information non confirmée n'a été inventée sur le site. Les éléments ci-dessous sont soit masqués, soit signalés comme indicatifs, soit à compléter. Chaque ligne indique où intervenir.

| # | Élément | État actuel sur le site | Action attendue |
|---|---------|-------------------------|-----------------|
| 1 | **Téléphone** | Non affiché (`phone` vide) | Confirmer le numéro officiel → `config/business.json` → `phone`. Un numéro figure sur des fiches tierces mais n'a pas été validé par l'établissement. |
| 2 | **E-mail de contact** | Non affiché (`email` vide) | Confirmer une adresse officielle → `config/business.json` → `email`. |
| 3 | **Horaires d'ouverture** | Affichés avec la mention « Horaires indicatifs » (mer–jeu 16h–01h, ven–sam 16h–02h, dim 16h–01h, fermé lun–mar) | Comparer à l'ardoise devant l'établissement et valider → `config/business.json` → `hours.days` et `hours.note` (retirer la mention « indicatif » une fois confirmé). |
| 4 | **Fermetures exceptionnelles** | Aucune (`closedDates`, `specialClosures` vides) | Communiquer les dates de fermeture (fêtes, congés, privatisations) → `config/business.json`. |
| 5 | **Carte : produits, prix, allergènes** | 4 catégories confirmées (Spritz, Cocktails, Vini, Gli antipasti) sans prix ni produits détaillés ; mention « Carte & prix : demandez la carte du moment sur place » | Fournir la liste des produits, prix et allergènes → `src/data/menu.ts` (`items`), puis `npm run images && npm run build` si de nouvelles photos sont ajoutées. La catégorie « softs / caffetteria » n'est pas publiée faute de confirmation. |
| 6 | **Événements / programmation** | Aucun événement publié. Message : « Retrouvez nos prochaines soirées sur Instagram. » | Fournir les dates confirmées (titre, date, heure, description, visuel) → `src/data/events.ts`. Les photos de concerts sont présentées comme des souvenirs, pas comme une programmation. |
| 7 | **Réservations en ligne : capacité et règles** | 1 à 12 personnes en ligne ; au-delà, demande personnalisée ; créneaux toutes les 30 min ; dernière entrée 60 min avant fermeture ; délai minimum 60 min ; 60 jours à l'avance | Valider ces règles ou les ajuster → `config/business.json` → `reservation` (et `src/pages/Reservation.tsx` / `server/index.mjs` qui lisent cette config). Confirmer que l'établissement accepte des demandes en ligne et non une confirmation automatique. |
| 8 | **Logo officiel** | Logo officiel reçu le 27/12/2026 (image carrée 1600×1600) : médaillon rond sur fond transparent dans `public/brand/logo-master.png`, déclinaisons et favicons générés | Traité. Si possible, fournir le fichier vectoriel (SVG/PDF/AI) pour l'impression et les grands formats ; sinon le remplacement se fait avec `node scripts/brand-assets.mjs --from <fichier>` puis `npm run build`. |
| 9 | **URL de production** | `https://casa-montana.example` (valeur d'exemple) | Communiquer le domaine réel → définir `VITE_SITE_URL` (et `SITE_URL`) avant `npm run build`. |
| 10 | **Hébergeur** | Mentions légales : « Hébergeur définitif : à compléter avant publication » | Choisir l'hébergeur et renseigner nom, adresse, site et n° d'entreprise → `src/pages/MentionsLegales.tsx` (ou via config). |
| 11 | **Responsable de la publication / contact RGPD** | « À confirmer » ; contact via formulaire ou Instagram | Donner le nom du responsable et une adresse e-mail de contact → `src/pages/MentionsLegales.tsx`, `src/pages/Confidentialite.tsx`, `config/business.json` (`email`). |
| 12 | **Droit à l'image** | Le site indique que les photos sont publiées avec l'accord des personnes représentées ; la galerie contient des visages identifiables | Confirmer que l'établissement dispose de l'autorisation de publication (ou d'une mention/signalétique sur place) pour les 43 photos publiées ; sinon préciser lesquelles retirer → `src/data/photos.ts` et `scripts/images.config.mjs`. |
| 13 | **Réseaux sociaux** | Instagram `@casa.montana.wavre` (compte public consulté), Facebook `https://www.facebook.com/Casa.Montana.Wavre` (non vérifié : page inaccessible lors des tests) | Confirmer l'URL exacte de la page Facebook ; corriger dans `config/business.json` → `social.facebook`. |
| 14 | **Crédits** | Design : « XRAGENCY » ; Photographies : « Flo » | Confirmer la mention exacte souhaitée (orthographe, lien éventuel) et l'accord de l'agence → `config/business.json` → `credits`. |
| 15 | **Mesure d'audience (GA4)** | Désactivée (`analyticsGa4Id` vide) ; bandeau de consentement affiché | Fournir l'identifiant de mesure GA4 si la mesure est souhaitée → `config/business.json` → `features.analyticsGa4Id`. |
| 16 | **Notification des demandes de réservation** | Aucun e-mail envoyé par le serveur ; données dans `data/reservations.jsonl`, webhook optionnel (`RESERVATION_WEBHOOK_URL`) | Choisir le canal de réception (e-mail, Slack, Make/n8n…) et configurer `RESERVATION_WEBHOOK_URL`, ou consulter l'API admin. Prévoir la sauvegarde de `data/`. |
| 17 | **Son d'ambiance** | Non affiché (`ambienceAudioUrl` vide) | Fournir un fichier audio sous licence libre de droits si le son d'ambiance est souhaité → `config/business.json` → `features.ambienceAudioUrl`. |
| 18 | **Coordonnées GPS** | 50.7161339, 4.6109429 (relevé indicatif sur une fiche Google Maps) | Vérifier le positionnement exact de la carte → `config/business.json` → `geo`. |
| 19 | **Traductions NL / EN** | Site disponible en français, néerlandais et anglais (sélecteur de langue dans l'en-tête ; textes dans `src/i18n/fr.ts`, `en.ts`, `nl.ts`) | Faire relire les traductions néerlandaise et anglaise par un locuteur natif avant publication, puis corriger `src/i18n/nl.ts` et `src/i18n/en.ts`. |

## Éléments volontairement absents (règle éditoriale)

- Aucun prix, produit, téléphone, e-mail, événement, capacité, avis client ou réservation confirmée n'a été inventé.
- Aucune animation photographiée n'est présentée comme un événement régulier.
- Les horaires sont marqués « indicatifs » tant qu'ils ne sont pas validés.
- Les liens de commande en ligne (type Deliveroo) et menus PDF n'ont pas été publiés faute de source officielle.

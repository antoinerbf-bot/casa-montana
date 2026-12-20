# Casa Montana V12 — visite et préparation de mise en ligne

Horaires habituels et téléphone public : fiche Google Maps de Casa Montana, Rue Charles Sambon 21, Wavre, consultée le 20 décembre 2026 ; les horaires concordent avec la fiche Bars10 (https://www.bars10.com/BE/Wavre/1151578108046212/Casa-Montana). Faire confirmer par le propriétaire les horaires exceptionnels et le numéro avant ouverture de l'indexation. L'appel téléphonique et Instagram sont de vrais canaux de contact ; aucun service de réservation automatisé n'est activé. Pas de promesse de disponibilité.

Le script SEO exige désormais `--approve-publication` et retire à la fois le blocage global Vercel et le blocage robots.txt, uniquement au moment de la validation. Les pages éditoriales sélectionnées deviennent indexables ; carte, agenda, réservation, juridique et confidentialité conservent leurs directives noindex. Ne pas exécuter sur une branche de présentation. Pour revenir au mode présentation, restaurer les versions de robots.txt, sitemap.xml, des fichiers HTML et vercel.json de la branche de présentation.

Le serveur Node prend en charge MP4 et WebM avec requêtes Range. Le déploiement public reste statique, sans collecte de données de réservation. Les informations d'horaires et de téléphone sont également incluses dans le balisage BarOrPub.

# Casa Montana V11 — entrée cinématique
Version de présentation : les trois langues (français, anglais, irlandais) partagent les mêmes parcours et médias. La façade originale est projetée sur un relief Blender ; le fichier source reste dans le dossier de création. Le film intérieur est un montage des photographies fournies, pas une captation filmée. Les animations respectent la préférence de mouvement réduit. Les vidéos utilisent WebM et MP4 compatibles.

Déploiement Vercel statique : `npm run build` génère `dist/`. Le formulaire de visite prépare un message à copier et envoyer sur Instagram ; il ne transmet aucune donnée et ne confirme aucune réservation. L'ancien service de réservation doit être explicitement activé et validé avant utilisation. L'indexation reste désactivée pendant la présentation ; voir la procédure de mise en production ci-dessous.

# Casa Montana — V5 / La vita si condivide

Refonte de l’accueil sur une base V4 multipage : film MP4 de 15 secondes créé à partir de six photographies originales, logo photographié provisoire, compositions photographiques superposées, album WebGL 3D avec alternative CSS 3D, boutons tactiles, pause du film et respect de la préférence de réduction des animations. Les pages secondaires conservent le contenu et le SEO V4 avec le nouveau thème. Le montage ne constitue pas une captation filmée de l'établissement.

Lancement : `node server.cjs` puis ouvrir http://localhost:3000. Le serveur livre le MP4 en acceptant les requêtes Range.

Tests de la version HTML autonome : rendu Chromium via injection HTML à 1440 et 390 px, film prêt et en lecture, navigation carte et retour, album CSS 3D avec bouton suivant. Le WebGL n'a pas pu être exécuté dans le navigateur de test ; son alternative CSS 3D est testée. Les tests Safari, appareils physiques et Lighthouse restent nécessaires.

# Casa Montana V4 — livraison privée
11 pages, 31 photos sélectionnées de l'archive originale, 3 tailles WebP par photo, enseigne photographique détourée de la V3, animation photo et composition CSS 3D. Aucun visuel généré pour représenter le lieu.

## Prévisualisation
Le fichier Casa-Montana-V4.html fourni séparément est autonome (ouvrir dans un navigateur).
Pour le projet multipage : Node.js >=20, `npm start` puis http://localhost:3000.
Pas de dépendance tierce. La production Node peut être configurée sur un hébergement compatible (dont Passenger si Node configuré).

## Avant lancement public — bloqueurs
- Faire valider logo numérique officiel et droits de diffusion des photographies.
- Remplacer les indications provisoires par carte réelle, prix, horaires, modalités de contact et événements validés. Ne pas inventer.
- Valider mentions légales, politique de confidentialité, durée de conservation, droits des personnes et conditions de réservation. Ne pas activer le module tant que ces conditions ne sont pas remplies.
- Valider domaine HTTPS officiel, puis `python3 seo-production.py https://DOMAINE-VALIDÉ.be --approve-publication`. Ce script remplace les balises noindex des 6 pages éditoriales par index,follow, génère canonical, Open Graph absolu, enrichit JSON-LD et génère sitemap.xml/robots.txt. Les pages carte, agenda et réservation restent noindex jusqu'à validation de leur contenu ; modifier la liste des pages indexables dans le script après validation. Ne pas indexer la prévisualisation.
- Ajouter ensuite horaires confirmés et téléphone au JSON-LD BarOrPub, et menu officiel dès disponibilité. Pour les futurs événements, créer une page distincte et un balisage Event uniquement lorsque date, lieu et contenu confirmés.
- Connecter Search Console, transmettre le sitemap, vérifier l'indexation, valider le domaine et le profil Google Business (accès propriétaire nécessaires), harmoniser nom/adresse/téléphone/horaires et liens, puis suivre les impressions et clics.
- Mettre en place des mesures de conversion avec consentement si nécessaire. Aucun traceur présent actuellement.

## Réservation — prototype backend
Désactivée par défaut. L'interface redirige vers Instagram, sans prétendre confirmer une réservation.
Le serveur Node propose un endpoint JSON qui valide les données, applique une limite de requêtes et enregistre les demandes en fichiers privés. Il ne gère ni disponibilité réelle, ni e-mail, ni notifications, ni confirmation par le personnel. Aucun paiement.
Après validation et tests sur un environnement sécurisé, variables :
BOOKING_ENABLED=true
BOOKING_ADMIN_TOKEN=<secret aléatoire long>
BOOKING_DATA_DIR=<répertoire privé persistant hors du projet>
SITE_URL=<domaine HTTPS officiel>
PORT=<port fourni par hébergeur>
GET /api/admin/reservations avec Authorization: Bearer <secret> retourne les demandes. Ne pas exposer le jeton dans le navigateur. L'activation exige un processus humain de traitement, une notification fiable (à intégrer), un contrôle des horaires/capacités et une politique de conservation/suppression. Limitation IP simple en mémoire à adapter si proxy. Le serveur n'a pas fait l'objet d'un audit de sécurité. Préférer l'intégration du logiciel de réservation existant si disponible.

## SEO local : intentions proposées, non volumes mesurés
Accueil : Casa Montana Wavre, bar italien Wavre, aperitivo Wavre.
La Casa : aperitivo italien Wavre, art de vivre italien.
Carte : carte Casa Montana, aperitivo Wavre, bar à cocktails Wavre (à confirmer selon offre).
La Casa Live : événements Wavre, musique live Wavre (programmation réelle uniquement).
Les moments : sortir à Wavre, où boire un verre à Wavre, afterwork Wavre (selon conditions d'accueil).
Contact : Casa Montana adresse, centre-ville Wavre, Brabant wallon.
Aucun bourrage de mots-clés, aucune page géographique artificielle. Première page non garantie.

## Contrôles réalisés
- 11 pages dans Chromium avec contenu autonome injecté, résolution mobile 390 px, aucun débordement horizontal constaté ni erreur JS capturée.
- Accueil desktop 1440 px, image chargée, galerie (ouverture, suivant, fermeture) et menu mobile.
- Liens internes et H1 uniques dans les fichiers HTML ; syntaxe JS/Node vérifiée.
- Génération SEO testée sur une copie avec example.com (domaine fictif non inclus dans la livraison).
- À réaliser : tests réseau/API dans un environnement autorisé, Safari/iOS/Android réels, Lighthouse et Core Web Vitals, test de réservation de bout en bout, audit accessibilité, vérification des contenus/consentements.
- CSS 3D interactif de compositions publicitaires, pas de modèle 3D architectural fidèle ni de film vidéo réel ; sources et plans à obtenir.
- Pas de publication ni de connexion Google effective.


## V6 — Charme, authenticité, convivialité
- Nouveau film de 17,5 s, 1280 × 720, 24 i/s : cinq photographies originales, fondus stables, retour à la première image. Aucun zoom ni déplacement de caméra artificiel.
- Enseigne photographique conservée, proportions réelles, intégrée à la composition du hero. Le fichier vectoriel officiel reste à fournir.
- Album horizontal avec sept scènes, commandes de défilement, pause automatique hors écran, respect du mode de réduction des animations.
- Effets de révélation et parallaxe légère au scroll. Moteur WebGL et fallback CSS de la V5 conservés.
- Carte : retranscription partielle de FLOD1103.jpeg (antipasti, softs, caffetteria), tarifs lisibles 6 € et 16 € indicatifs, non validés pour publication. Autres prix et carte complète à confirmer.
- Réservation et SEO : architecture V5 conservée. Prévisualisation sans envoi de demande. Configurer le backend et le domaine avant publication ; noindex volontaire avant validation.


## V6.1 — Correction de livraison
Serveur : charm.css et charm.js ajoutés à la liste des ressources autorisées. Les 67 références locales testées répondent HTTP 200 ; requête Range vidéo HTTP 206. Réservation désactivée par défaut. Ne pas publier sans validation des contenus et configuration du domaine.

## V7 — Charme et site trilingue
- 11 pages principales par langue : français à la racine, anglais sous /en/, irlandais (Gaeilge) sous /ga/ ; 3 pages 404. Drapeaux SVG accessibles, choix conservé par navigation dans la langue.
- Traductions des contenus, titres, meta descriptions, textes alternatifs, formulaires et labels. Signatures italiennes et noms de produits conservés comme identité de marque ; faire relire le gaélique par un locuteur natif avant publication.
- 30 variantes de photos régénérées à partir de 10 sources originales récupérées dans le ZIP tronqué ; autres visuels conservés à la meilleure définition disponible. Des flous de prise de vue ne peuvent être supprimés sans source plus nette.
- Fond crème et terracotta texturé par dégradés, logo photographique unique dans le hero, album horizontal continu, pause accessible et réduction de mouvement respectée.
- Fichiers SEO localisés, canonical et hreflang absolus générés avec le domaine officiel, sitemap multilingue. 18 URLs indexables après validation des contenus ; autres pages volontairement noindex tant que les données ne sont pas confirmées.
- Tests : 100 ressources/URLs HTTP sans échec, 36 pages en aperçu Chromium à 390 px sans débordement ni erreur JS détectée, sélection des langues, vidéo et défilement automatique contrôlés. Le navigateur local bloque la navigation directe vers localhost ; les tests visuels utilisent l'aperçu autonome.
- Réservation réelle non activée, aucune publication, aucun classement Google garanti. Logo vectoriel officiel toujours nécessaire.

## V8 — Charme, authenticité et convivialité
- Nouvelle séquence vidéo HD 1440 × 810, 17,6 s environ, fondus stables à partir de quatre photographies originales. Aperçu autonome : vidéo compressée à 1080 px pour limiter la taille.
- Nouvelle section photographique panoramique, accès rapides vers carte, adresse et événements, carte enrichie par un éditorial et page visite retravaillée.
- Palette chaleureuse et contrastée, navigation recentrée, traitement graphique cohérent sur les 33 pages. Drapeaux FR / EN / GA et logo graphique unique sur l'accueil.
- Les prix, horaires et modalités de réservation restent à confirmer. Les traductions irlandaises nécessitent une relecture native. Aucun événement, tarif ou avis inventé.
- Contrôle Chromium de l'aperçu autonome : 36 routes, résolution mobile 390 px, pas de débordement détecté ni erreur JS. Changement de langue, vidéo et accès à la carte contrôlés. Le test n'est pas un audit Lighthouse ni une validation d'hébergement de production.
- SEO multilingue V7 conservé, generator à exécuter avec le domaine officiel avant publication. Réservation désactivée par défaut.

## V9 — Finitions photographiques et parcours
- Archive originale complète disponible : les 108 variantes WebP du site (36 clichés, trois tailles) sont régénérées directement depuis les originaux, avec correction douce et sans agrandissement artificiel.
- Sélection de photos plus lisibles dans l'album automatique et le panorama de l'accueil. Film HD V8 conservé.
- Galerie filtrable en cinq catégories, navigation du plein écran limitée aux photos sélectionnées. Barre de progression discrète et accès contextuels à la visite sur cinq pages secondaires par langue.
- Carte : navigation par rubriques persistante et meilleure présentation des détails. Aucun prix ni produit non confirmé ajouté.
- 33 pages principales en français, anglais et Gaeilge + 3 pages 404. Métadonnées et architecture multilingues conservées, noindex avant validation.
- Contrôles : 134 URLs et ressources servies en HTTP sans échec ; 36 routes mobiles contrôlées en aperçu Chromium, aucun débordement horizontal ni erreur JavaScript détectée ; vidéo, changement de langue, filtre galerie, fenêtre plein écran et album automatique testés. Génération SEO testée avec un domaine fictif sur copie, 18 URLs éligibles.
- Réservation non activée ; logo numérique officiel, prix complets, horaires, validation du Gaeilge et domaine nécessaires avant publication. Pas de garantie de classement Google.

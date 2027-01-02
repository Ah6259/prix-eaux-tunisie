# Mémoire du projet — Prix des Eaux de Tunisie

Fichier lu automatiquement par Claude Code au début de chaque session dans ce dossier.
**À tenir à jour à chaque « update workflow »** (en même temps que le README et le guide).
Dépôt PUBLIC : ne rien écrire ici de personnel ni de secret.

## EN TOUT PREMIER (24/11/2026, problème vu par Ahmed)
- La mémoire générale, les « update workflow » et le journal de TOUS les sites sont dans le dépôt PRIVÉ **`Ah6259/projets-ahmed`**
  (le dépôt général), PAS ici. Une session ouverte sur ce seul dépôt ne voit donc pas le dernier travail d'Ahmed (le 24/11, Claude a
  répondu « dernier update workflow : 22/11 » alors qu'il y en avait deux le jour même dans projets-ahmed).
- **Au début de CHAQUE session, avant de répondre quoi que ce soit** : si `../projets-ahmed` n'existe pas, le brancher
  (`add_repo` Ah6259/projets-ahmed, puis `git clone --depth 30 https://github.com/Ah6259/projets-ahmed ../projets-ahmed`) ; sinon `git pull` ;
  puis `python3 "debut de session.py" eau` dans `../projets-ahmed` et en résumer le résultat à Ahmed.
- « Dernier workflow / dernière mise à jour » = regarder `git log` de projets-ahmed ET de ce dépôt (toutes branches), jamais un seul.

## Qui et comment travailler
- Propriétaire : Ahmed (compte GitHub `Ah6259`), débutant en git/web. Expliquer simplement, **en français**.
- **Toujours demander avant d'installer un logiciel.**
- Ahmed veut que **tout soit automatique** (il ne veut rien vérifier à la main).
- Noter chaque nouvelle étape dans « les etapes de creation de ce site eaux tunisie.md » (guide réutilisable).
- « update workflow » = mettre à jour CLAUDE.md + README + guide, puis commit/push.

## Le site
- Public : **https://prix-eau.clicvia.com/** (depuis le 11/10/2026 ; domaine clicvia.com d'Ahmed chez Cloudflare, ligne DNS
  `CNAME prix-eau → ah6259.github.io` nuage GRIS, fichier `CNAME` du dépôt). L'ancienne adresse https://ah6259.github.io/prix-eaux-tunisie/
  redirige seule vers la nouvelle (GitHub). Le site est à la RACINE « / » : `BASE_SITE` de protection.js (sw.js, vidéo) ; GoatCounter
  garde le préfixe `/prix-eaux-tunisie` (`window.goatcounter.path`). Si l'outil vidéo du PC réécrit le bloc VIDEO_SITE, remettre
  `"base": BASE_SITE` et l'ORIGINE prix-eau.clicvia.com. Dépôt `Ah6259/prix-eaux-tunisie` (GitHub Pages, branche main).
  Doit rester **public** (Pages gratuit). `gh` : "C:\Program Files\GitHub CLI\gh.exe".
- `Ah6259/prix-eau-tunisie` = simple **redirection** à garder (liens partagés + référencement). Ne pas y remettre de noindex ni de scraping.
- 35 marques, prix bouteille + **stika** (6 × bouteille, 12 si ≤ 0,75 L).
- Cache des téléphones : **changer le `?v=` de style.css / app.js dans index.html à chaque modification (`CSS_V` de build_guides.py, style.css, app.js et protection.js : 20261215a ; assets/son.js : 20261020b ; assets/textes-ar.js prend le ?v= d'app.js).**
- Image d'aperçu des liens partagés : `assets/og-image-v7.jpg` (05/10 : texte à gauche + nouvelle icône goutte + photo NEUTRE de l'eau versée à droite ; modèle `tools/og-image.html`, capture Edge 1200×630 puis JPEG qualité 88 ; aussi sur les 2 guides et les 35 pages marques, avec og:image:type JPEG), volontairement **sans nombre de marques ni noms de magasins**
  (l'ancienne affichait « 22 marques, Monoprix, Aziza »). Si on la change : nouveau nom de fichier (WhatsApp/Facebook gardent l'ancienne en cache).
- Tests d'affichage mobile : headless Chrome dans des iframes de 340/390 px (les petites fenêtres sont ignorées).

- **Photo du bandeau bleu (05/10)** — **RÈGLE (Ahmed) : photo SANS AUCUNE MARQUE, NEUTRE** (sinon les visiteurs croient à une
  publicité : l'ancienne montrait 5 marques), sans visage ni logo lisible, et NETTE (la photo floue du rayon n'était « pas claire »).
  Actuelle : eau versée d'une bouteille sans étiquette dans un verre (« Person pours water from a bottle into a glass in a kitchen.jpg »,
  Shixart1985, **CC BY 2.0** → crédit obligatoire), recadrée en bande AU-DESSUS du texte (`figure.hero-bande`,
  `assets/photo-neutre-eau-versee.jpg` 1440×173 + `-720.jpg` ; le test exige des fichiers `photo-neutre-*`).
  Rien par-dessus (pas de dégradé ni de flou) ; crédit en haut à droite de la photo (`.credit-photo`) et dans le pied de page ;
  preuve dans `preuves conditions d'utilisation/2026-10-05/photos/` (ignoré par git). La carte « La moins chère » ne doit pas descendre.
- **CSP : aucun gestionnaire en ligne** (`onerror=`, `onclick=`… interdits, bloqués par la CSP) : app.js utilise un écouteur
  global (ex. logo d'enseigne introuvable → `document.addEventListener("error", …, true)`) ; vérifié par test_site.mjs.
- **Pas de traduction automatique (05/10)** : `translate="no"` sur `<html>` + `<meta name="google" content="notranslate">`
  sur toutes les pages (index.html et gabarits de build_guides.py / build_pages.py) — Chrome traduisait en anglais les pages FR/AR.
- **Sécurité / anti-copie (05/10, consigne d'Ahmed)** : robots.txt interdit les robots d'IA et aspirateurs (moteurs de recherche permis) ;
  sur toutes les pages (accueil, guides, 35 marques — via les gabarits de `build_guides.py` / `build_pages.py`) : meta `noai, noimageai`,
  referrer, **CSP** (scripts : le site + gc.zgo.at + cdnjs ; envois : docs.google.com, formspree.io, goatcounter ; tuiles OpenStreetMap)
  et `protection.js` (pas de clic droit/glisser sur les photos, source ajoutée au texte copié, anti-iframe). **Aucun script
  en ligne ni `onerror=` dans les pages** (la CSP les bloque). Nouveau service externe dans app.js → l'ajouter à la CSP (le test le vérifie).

- **RÈGLE D'AHMED (25/10/2026, règle commune § 44) : la page « Comment fonctionne le site ? » (`a-propos/`, titre arabe
  « كيف يعمل الموقع؟ ») est mise à jour à CHAQUE modification visible, dans le même envoi** ; elle est fabriquée chaque nuit par
  `page_a_propos()` de `tools/build_guides.py` (modifier le générateur, jamais seulement le HTML), dans le plan du site, liée par
  `.lien-comment` sur l'accueil (sous les barres) et dans tous les pieds de page. Test `FONCTIONS` de `tools/test_site.mjs`
  (34 fonctions : repère dans le code -> phrase attendue dans la page) : nouvelle fonction = une ligne + son explication.
  Rien d'interne ni d'enseigne retirée dans cette page (Otrity, Monoprix : le test le vérifie).

## Sources de prix
- **Carrefour** (API GraphQL) et **Géant Drive** (HTML) : lus en direct chaque nuit par GitHub. Géant : `curl -k` en cas d'erreur de certificat (code 60).
  **Ce sont les DEUX seules enseignes lues sur leur propre site depuis le 23/10/2026 ; + Aziza (28/11/2026) et Monoprix (22/12/2026) via Glovo.**
- **AZIZA AJOUTÉE LE 28/11/2026 (« fais B » d'Ahmed ; Ahmed dit avoir l'ACCORD de Glovo : garder sa trace écrite)** : 3e enseigne,
  prix **vus sur Glovo** au magasin Aziza de **Gabès** (`aziza()` de collect_prices.py, page publique glovoapp.com lue une fois par nuit ;
  conditions d'utilisation de Glovo illisibles depuis le cloud : page derrière Cloudflare, jamais contournée). Données JSON de la page :
  `isOutOfStock` = écarté (§ 43), prix promo retenu, photos Glovo NON reprises (lots de 12-18 bouteilles pour un prix à l'unité).
  Aziza n'est JAMAIS « non disponible » (un seul magasin lu). `via` dans eaux.json -> mention « prix vu sur Glovo, magasin de Gabès »
  sous chaque prix (`viaTxt` d'app.js, FR + AR), logo `assets/logos/aziza.png` (panier-cœur jaune recadré du logo officiel d'aziza.tn,
  dont le texte est blanc), page `prix-eau-aziza/` (+ ar/) dans `MAGASINS` de build_guides.py (phrase `VIA_GLOVO`), sources/pied de page,
  llms.txt, textes de l'accueil (+ `ACCUEIL` de langues.py), a-propos (FONCTIONS : 38). Minimum 3 offres ; panne > 2 jours = robot rouge
  comme les autres. Tests : test_site.mjs (bloc Aziza, vérifié par sabotage), test_pannes.py (17 à 17e, 28 scénarios ; Glovo jamais
  appelé pendant les tests), test_disponibilite.py. Bilan de l'essai (22-27/11) : Carrefour Glovo = carrefour.tn au millime.
  **MG Maxi Tunis ajouté à l'essai silencieux le 19/12/2026** (idée 44, « fais » d'Ahmed : nouveau sur Glovo, 3 eaux en stock ; rien sur le site).
  **Monoprix : AJOUTÉ le 22/12/2026** (voir la rubrique « 22/12/2026 » en fin de fichier).
  Versions 20261128a (style.css, app.js, protection.js, CSS_V).
- **DÉCISION D'AHMED (23/10/2026) : le site doit être AUTONOME (rien sur le PC, rien à la main) → Otrity et Monoprix RETIRÉS
  du comparateur.** Otrity : Cloudflare bloque GitHub, y compris l'API wp-json (il n'était lu que depuis le PC d'Ahmed par la
  tâche Windows « PrixEaux-Otrity » et `tools/otrity_local.py`). Monoprix : relevé à la main par captures (`data/monoprix.json`),
  courses.monoprix.tn bloqué par Cloudflare MÊME depuis le PC. **Pas de contournement.** Retirés : collecte (`collect_prices.py` :
  `ENSEIGNES`/`SUIVIES` = carrefour, geant ; statut_sources nettoyé des enseignes retirées), affichage (app.js `NOMS_SRC`/`LOGOS`,
  logos supprimés), pages (`MAGASINS` de build_guides.py, pieds de page, FAQ, JSON-LD, textes, sitemap, llms.txt, manifeste),
  Telegram. Fichiers supprimés (gardés dans l'historique git) : `tools/otrity_local.py`, `tools/installer_pc.ps1`,
  `data/otrity.json`, `data/monoprix.json`, `assets/logos/otrity.png` et `monoprix.png`, `tools/barka_scrape.py`, `tools/build_data.py`.
  `data/historique.json` gardé tel quel (prix passés). Anciennes pages `prix-eau-monoprix/` et `prix-eau-otrity/` : courte page
  « … n'est plus suivi par le comparateur » en **noindex**, liens vers l'accueil et les 2 magasins suivis, hors du plan du site et
  sans aucun lien vers elles (`RETIRES` + `page_retiree()` de build_guides.py, refaites chaque nuit ; pas de 404 pour Google).
  Exception voulue : la liste « Magasin » du formulaire « Signaler un prix » garde Monoprix (un visiteur peut signaler un prix vu
  dans n'importe quel magasin, hors classement). Tests : `test_site.mjs` (aucune enseigne retirée dans les pages construites,
  data/eaux.json, sitemap, llms.txt, manifeste ; pages retirées en noindex), `test_pannes.py` (scénarios 14-14c + code du robot),
  `test_disponibilite.py`. Réintroduire une enseigne seulement si GitHub la lit seul (robot `tester-source.yml`).
- **Stock vérifié (23/10/2026, règle commune § 43)** : un prix n'est gardé que si le produit est EN STOCK. Carrefour : l'API sans en-tête
  `Store` = catalogue « default » (63 eaux), PAS un magasin → `collect_prices.carrefour()` lit CHAQUE magasin (`availableStores`, ~39) ;
  vendu nulle part = pas de prix ; sinon prix le plus courant + `magasins` [N, M] (« dans N magasins sur M » sous le prix).
  Géant : `quantity_product` 0 = écarté. Chaque format porte `non_dispo` = enseignes lues EN DIRECT ce jour
  qui ne le vendent pas → « non disponible » (jamais une enseigne en panne). Test `tools/test_disponibilite.py`.
- **Historique (avant le 23/10/2026)** : Otrity (épicerie en ligne, stika livrée ÷ 6 ou 12) relevé depuis le PC d'Ahmed ;
  Aziza et Monoprix retirés le 30/09/2026 (barka.tn : prix périmés) ; Monoprix revenu le 06/10/2026 par relevé MANUEL
  (captures, 30 jours dans le classement). Tout cela est arrêté (voir la décision du 23/10/2026 ci-dessus).
  Jumia exige une vérification « humain » : **pas de contournement**.

- **Photos libres des marques sans magasin** (05/10) : `data/photos_libres.json` (Open Food Facts, CC BY-SA ; images
  `assets/img/libres/`) appliquées par `collect_prices.appliquer_photos_libres` seulement si aucune photo de magasin ;
  crédit sous la photo + pied de page ; `sans_image_libre` = marques cherchées sans résultat. Hors ligne : `python tools/apply_meta.py`.
- **Règle (Ahmed, 04/10)** : chaque nouvelle enseigne ajoutée doit avoir **son logo officiel, dans ses couleurs**
  (robot `logos.yml` avec le champ « sites », puis recadrage dans `assets/logos/` + entrée dans `LOGOS` d'app.js).
- **Recherche quotidienne de nouvelles sources** (demande d'Ahmed, 04/10) : Routine Claude « Nouvelles sources de prix »
  chaque matin ; carnet `tools/sources_a_explorer.md` ; test de lecture depuis GitHub par le robot `tester-source.yml`.
  Elle propose, elle n'ajoute rien au site sans l'accord d'Ahmed.
  **Consigne GÉNÉRALE (22/11/2026, Ahmed)** : pour chaque source, elle note TOUS les rayons vendus et les compare à la liste
  ci-dessous ; chaque site concerné = « aussi pour : … » dans le carnet + dans son message ; un rayon sans site = « idée de nouveau site ».
  **Sites de suivi de prix d'Ahmed** (à compléter à CHAQUE nouveau site de prix, c'est la seule chose à faire) :
  - Prix des Eaux de Tunisie (ce dépôt) : eau en bouteille.
  - Prix des gaufrettes, biscuits et chips (https://clicvia.com/tableau-bord/prix-snacks/, dépôt privé projets-ahmed) : biscuits, gaufrettes, chips, snacks.
  - Prix Hygiène & Maison (dépôt privé projets-ahmed) : lessive, savon, dentifrice, shampoing, produits d'entretien.
  Exemple : Glovo (eau + biscuits, chips, lessive, dentifrice lisibles).
  **Idées du matin (22/11/2026, demande d'Ahmed)** : le message du matin se termine par 2-3 idées d'amélioration NUMÉROTÉES
  (ce site ou ses autres sites de prix), concrètes, jamais déjà proposées : carnet `tools/idees_du_matin.md` (règles en tête).
  Ahmed répond « fais N » / « non N » ; rien n'est fait sans son accord.
  **Consigne d'Ahmed (21/12/2026) : chaque idée proposée est TOUJOURS ajoutée au carnet `tools/idees_du_matin.md` (numéro + « en attente »)
  dans le même envoi que le message : Ahmed y reprend les idées quand il a du temps.**

## Robots (GitHub Actions)
- `maj-prix.yml` ≈ 1h07 Tunis : collect_prices → price_drops (Telegram) → build_history → build_pages → commit.
- `signalements.yml` toutes les 2 h de 8h05 à 22h05 : prix signalés (Google Forms → CSV) → site + Telegram.
  Depuis le 10/10/2026 : fichiers réécrits (donc commit + publication) SEULEMENT si un vrai signalement change (`ecrire_si_change`).
- **Audit des robots du 10/10/2026** (rapport : `audit des robots 2026-10-10.md` du dépôt privé projets-ahmed) : dans TOUS les dépôts,
  `tests.yml` ne tourne plus pour un envoi qui ne change que des `.md`, et un nouvel envoi annule le précédent ; ménage du gendarme
  le lundi seulement ; annuaires relus le 1er du mois ; ma-voiture : presse chaque jour, passage complet le lundi ;
  controle-matin ne refait plus les tests du site Documents.
- `battement-de-coeur.yml` le 1er du mois (évite la pause GitHub après 60 jours sans activité).
- `instagram.yml` chaque lundi 9h05 : `tools/image_semaine.py` → image 1080×1350 « les 5 stikas les moins chères »
  + texte (assets/instagram/) envoyés sur le canal Telegram ; Ahmed les repost sur Instagram.
- **`essai-glovo.yml` (22/11/2026, « fais » d'Ahmed ; Aziza passée sur le site le 28/11, Monoprix toujours en essai) : ESSAI SILENCIEUX de Glovo** chaque jour 10h17 (groupe `essai-glovo`) :
  `tools/essai_glovo.py` lit le rayon eaux de Monoprix Tunis, Carrefour Market Sousse et Aziza Gabès sur glovoapp.com (pages publiques,
  robots.txt permissif) → `tools/essai/glovo.json` (60 jours). RIEN sur le site. Comparaison Carrefour Glovo / carrefour.tn (1er jour :
  identiques au millime). Après quelques jours : bilan à Ahmed ; afficher Monoprix / Aziza seulement avec son accord (logo, mention « prix vu sur Glovo »).
- `logos.yml` (manuel) : télécharge les logos d'une enseigne ; `tester-source.yml` (manuel) : vérifie si GitHub peut lire un site.
- `telegram-bienvenue.yml` manuel. Groupe de concurrence commun `maj-prix`. Secret : `TELEGRAM_BOT_TOKEN`.
- Relancer à la main : `gh workflow run maj-prix.yml -R Ah6259/prix-eaux-tunisie`.
- **08/11/2026 (règle commune § 55)** : les 5 robots qui enregistrent font `git pull --rebase -X theirs` : un conflit avec un envoi fait
  pendant leur passage est réglé par git lui-même (la version du robot l'emporte), plus jamais « à relancer à la main ». Contrôle du
  lundi dans projets-ahmed (`outils communs/envoi-robot/controle_robots.py`).

## Robustesse
- `statut_sources` dans data/eaux.json ; source en panne → anciens prix gardés **7 jours** max puis retirés ;
  panne aussi si < 50 % d'offres plausibles ou < 30 % du nombre précédent.
- Le site avertit selon la date du **visiteur** (ℹ️ enseigne ≥ 2 j, ⚠️ tout ≥ 3 j ou aucun prix).
- **`python tools/test_pannes.py` (23 scénarios) à relancer après toute modification du robot.**
- **`node tools/test_site.mjs` (172 vérifications : accueil et pages fabriquées) à relancer après toute modification du site.**
- Affichage (06/10/2026) : `[hidden]{display:none!important}` dans style.css + **pas de faux boutons** (badges « Prix relevés / Sources citées / Gratuit » supprimés, info gardée en texte dans le bandeau avec le lien « sources citées ») ; test_site.mjs vérifie les deux (accueil, guides, marques).
  Il faut jsdom, installé une fois par PC : `npm install --no-save --no-package-lock jsdom` (node_modules ignoré par git).
- **`node tools/test_sw.mjs`** (service worker, faux navigateur ; accepte un dossier en argument pour tester une copie sabotée).
  `tests.yml` lance à chaque push : YAML des robots + test_site.mjs + test_sw.mjs + test_pannes.py (e-mail de GitHub si échec).
- **Service worker** (05/10/2026, installation complète Chrome/Android + iPhone) : `sw.js` à la racine, portée = dossier du site (`/` sur prix-eau.clicvia.com, `BASE_SITE` de protection.js),
  enregistré à la fin de `protection.js` (chargé par TOUTES les pages ; https seulement, try/catch ; app.js non touché).
  **Réseau d'abord** pour les pages HTML et les données (`data/*.js` sans ?v=, JSON : le visiteur voit toujours les prix du jour ;
  le cache ne sert que hors connexion, sinon page « Hors connexion » FR+AR) ; CSS/JS/images avec `?v=` : cache puis mise à jour.
  Jamais en cache : non-GET, autres origines (Google Forms, Formspree, GoatCounter, Telegram, OpenStreetMap, polices), autres sites d'Ahmed.
  Caches `prix-eaux-tunisie-<CACHE_VERSION>` (on ne supprime QUE les nôtres : origine partagée). Vieille version bloquée → changer
  `CACHE_VERSION`. Manifeste + apple-touch-icon + meta iPhone (`apple-mobile-web-app-capable`, `-title` « Prix Eaux ») sur l'accueil
  ET dans les gabarits de build_pages.py / build_guides.py (`CSS_V` de build_guides.py = même ?v= que index.html).
- Toujours lire les « échec » dans les journaux des robots (la reprise des anciens prix masque les pannes).

## Fonctions
- Canal Telegram https://t.me/prixeautunisie : baisses ≥ 1 % (prix stika) + prix signalés. Bouton « Alertes / PROMO ».
- Prix signalés 100 % automatiques : Google Forms (SIG_FORM dans app.js, champ « magazin » [sic]) → `tools/signalements.py`
  (plausibilité, ≤ 40 % de la médiane, doublons = « confirmé ») → affichés 30 jours, hors classement.
  Ajouts manuels : `data/signalements_manuels.json`.
  **Feuille illisible (23/10/2026, § 17 + § 38)** : erreur réseau, page HTML (connexion Google), réponse vide ou colonnes
  manquantes = relue 2 fois (2 puis 4 min) ; toujours illisible : site non touché, début noté dans `data/signalements.json`
  (`feuille_illisible_depuis`), robot ROUGE si la panne dure plus de 2 jours. Feuille lisible sans nouveau signalement = vert.
  Testé dans `tools/test_signalements.py` (sans réseau).
  Prix ≥ 100 lu en millimes (3900 = 3,900 DT). Les barres « Gagnant du match », hadith et « Signaler un prix »
  ouvrent chacune une FENÊTRE (help-pop) ; celle de Signaler = section formulaire dépliable + derniers prix signalés.
- Vote « mon eau préférée » (fenêtre Gagnant du match) : envoyé au même Google Forms avec format = VOTE et un jeton
  anonyme du navigateur dans « lieu » ; `tools/signalements.py` compte un vote par navigateur → `data/votes.js`.
- **Commande FERMÉE** (pas encore de fournisseur) : `fieldset.order-fields` disabled + tampon `div.tampon`.
  Rouvrir : retirer `disabled` + le tampon, remettre « prix et livraison confirmés sur WhatsApp » dans app.js.
  À la réouverture : ajouter aussi la carte publique des gouvernorats desservis (nombre de fournisseurs PARTENAIRES
  par gouvernorat, jamais de noms ni d'adresses) — décision d'Ahmed, pas avant.
- « Votre avis » : depuis le 20/12/2026 (§ 86, « commence par Prix des Eaux » d'Ahmed) envoyé d'abord au service d'e-mails Clicvia
  (`https://api-email.clicvia.com/message`, site `prix-eau`) -> e-mail à **eau@clicvia.com** (libellé Gmail « eau »), réponse directe au visiteur ;
  Formspree (mwlpakqj, adresse du formulaire) seulement en SECOURS si le service ne répond pas. CSP connect-src : api-email.clicvia.com. Tests dans test_site.mjs. Statistiques : GoatCounter (sans cookies) sur l'accueil, les pages marques et
  les guides (balise dans `pied()` de build_guides.py). Le même compteur `prix-eaux-tunisie.goatcounter.com` sert aussi
  aux autres sites d'Ahmed (outils pratiques, appels d'offres, code de la route, documents, portail), séparés par chemin. **06/11/2026 : Mon agent immobilier** (https://monagent.clicvia.com/, préfixe `/mon-agent-immobilier`) n'y était pas (aucune balise + CSP qui bloquait `gc.zgo.at`) : corrigé, voir plus bas. Depuis le 11/10/2026, réglage GoatCounter « Votre site » = `clicvia.com` ; chaque site garde son ancien préfixe (`/prix-eaux-tunisie/…`) : les liens du tableau de bord redirigent vers le bon sous-domaine (les lignes `partage/…` sont des clics, pas des pages).
- Grossistes : 494 grossistes actifs trouvés au Registre National des Entreprises (API publique `rne-api`, recherche par activité),
  classés par gouvernorat et fiabilité ★. Téléphones : robot Google Places du dépôt privé (clé dans ses secrets),
  **EN PAUSE depuis le 07/10/2026** (décision d'Ahmed : commande fermée ; lancement à la main seulement ;
  détails dans le CLAUDE.md du dépôt privé).
- Fournisseurs / livreurs : **dépôt PRIVÉ `Ah6259/dispatch-eau-prive`** (dossier local `../dispatch-eau-prive`,
  Excel `fournisseurs/fournisseurs-livreurs.xlsx`, données RNE dans `data/rne/`) — ne jamais les mettre dans ce dépôt public.
  Suivi quotidien : application Claude « Dispatch Eau ».
  Contexte : pénurie d'eau en bouteille été 2026 (saisies pour spéculation) → rôle d'intermédiaire plutôt que stockage.

## Commande automatisée — cahier des charges d'Ahmed (30/09/2026, à construire à la réouverture)
1. Le client passe commande sur le site (produits, adresse, position).
2. Le fournisseur partenaire de la zone reçoit la demande, **indique SES prix** et **confirme d'un clic**.
3. Le client reçoit ce prix et **confirme** (ou refuse).
4. Le fournisseur confirme le départ → le client voit « **en cours de livraison** » ; puis « livrée ».
Tout automatique (Dispatch Eau = tableau de bord d'Ahmed). Liste des fournisseurs = secret (dépôt privé proposé).
Pistes techniques proposées : robots dans un dépôt GitHub PRIVÉ ; téléphones via l'API Google Places (clé d'Ahmed,
quota gratuit, carte bancaire exigée par Google → plafond de dépense) + Pages Jaunes / OpenStreetMap en complément.

## Interface (état au 04/10/2026)
- En haut : titre + bouton « Alertes / PROMO » (Telegram), ligne « Mis à jour le… · N marques · N enseignes ».
- **Identité** (retour des visiteurs : le site doit dire ce qu'il est) : prix des magasins tunisiens, **indicatifs**,
  relevés dans les grandes surfaces et épiceries en ligne + prix signalés ; pour la future commande, **le prix final
  dépendra du fournisseur et du stock au moment de la livraison**.
- **La réponse sans clic** : carte verte « 💧 La moins chère aujourd'hui » (stika ou bouteille 1,5 L ; ligne courte
  « Stika (6 × 1,5 L) – Géant » ; petit bouton vert « ➦ Partager » WhatsApp sous le prix, 04/10) + top 5, puis
  « Voir le classement complet » (renderCompare dans #compare). Le prix le moins cher n'est affiché QU'ICI.
- Quatre barres (même style, une ligne sur téléphone) qui ouvrent une FENÊTRE : « ❤️ L'eau préférée des clients » (vote seul),
  « ۞ الماء في القرآن الكريم والحديث النبوي » (bouton « اقرأ » → versets du Coran puis hadiths sur l'eau, en arabe, 04/10), « 📍 Signaler un prix vu en magasin », « 🚚 Commande & livraison BIENTÔT » (explique la future commande :
  ce ne sont PAS les grandes surfaces qui livrent, grossistes/dépôts partenaires à leurs prix, 4 étapes, alerte d'ouverture).
  Les petits boutons-étiquettes ont été retirés (03/10 : en double et hors du premier écran).
- Telegram des prix signalés : UN message court par passage (une ligne par prix + lien « Signaler un prix »).
- `COMMANDE_OUVERTE = false` dans app.js. Boutons « + » et barre « Commander 🛒 » **visibles** (Ahmed les veut, 03/10) ;
  le panier mène au formulaire grisé + tampon.
- Droits : LICENSE « tous droits réservés » + mention © en pied de page.
- **Barre des filtres (04/10, demande d'Ahmed)** : 3 boutons sur une ligne (Stika/Bouteille · Type d'eau · Format),
  chacun ouvre un petit panneau (`.dd` / `.dd-panel`) ; le bouton affiche le choix actuel. Le tri est au-dessus de la liste des marques.
- **Logos des enseignes (04/10)** devant le nom du magasin (`LOGOS` / `enseigne()` dans app.js, fichiers `assets/logos/`) :
  Carrefour = icône + nom ; Géant = logo de geant.tn (figurine verte + « Géant » rouge) à la place du texte. Téléchargés depuis les sites par le robot
  manuel `logos.yml` (`tools/chercher_logos.py`). (Logos Otrity et Monoprix supprimés le 23/10/2026 : enseignes retirées.)
- Prochaine amélioration conseillée : cartes compactes.
- **Règle** : demander l'accord d'Ahmed avant de modifier le site (sauf s'il dit « fais »).

## Mise à jour du 05/10/2026 (design pro, photos, sécurité, installation)
- **Design pro** : en-tête blanc avec logo, bandeau bleu avec la photo NEUTRE (eau versée dans un verre, sans aucune
  marque : sinon les visiteurs croient à de la publicité), badges de confiance, icônes SVG, pied de page complet.
  Retour en arrière possible : tag git `avant-design-pro`.
- **Photos des bouteilles** : catalogues des magasins ; pour les marques sans magasin, photos LIBRES d'Open Food Facts
  (`data/photos_libres.json`, appliquées par `appliquer_photos_libres()` dans collect_prices.py, crédit affiché) :
  Tiba, Royal. Sans photo libre : Aziz, Bulla Régia, Saha, Rayan (Rayan serait devenue Élixir en 2015 → à confirmer).
- **Tri par résidu sec** : le filtre de format ne retire aucune marque (Hayet, vendue seulement en 1 L, est 1re).
- **Sécurité** : CSP stricte en meta (aucun script en ligne ni attribut `on…=`), meta noai, `protection.js`
  (anti-copie légère, anti-iframe), robots.txt COMMUN au site racine ah6259.github.io (robots d'IA interdits).
- **Installation sur téléphone** : `manifest.webmanifest` avec `"id": "/"` (depuis le 11/10/2026), service worker `sw.js`
  (réseau d'abord, cache seulement hors connexion), meta iPhone ; testé (`tools/test_sw.mjs`).
- **Partage** : image d'aperçu JPEG < 250 Ko (`og-image-v7.jpg`, sinon WhatsApp montre une petite vignette), aussi sur
  les 35 pages marques ; pas de traduction automatique (`translate="no"` + meta notranslate).
- **Statistiques** GoatCounter sur toutes les pages (le même compteur sert aux 5 sites, séparés par chemin).
- **Tests** : `node tools/test_site.mjs`, `node tools/test_sw.mjs`, `python tools/test_pannes.py` (21 scénarios), lancés
  aussi par `tests.yml` à chaque envoi.
- **Reste à faire (audit du 05/10)** : alerte quand une source de prix tombe en panne ; `data/baisses.js` manquant (404) ;
  texte Google « livrer à domicile » alors que la commande est fermée ; logo Otrity 404 ; `.gitattributes`.

## Visibilité (03/10/2026)
- Trafic : ~50 % Google, ~50 % Instagram. Partage WhatsApp : petit bouton « Partager » sur l'accueil ; gros bouton sur les pages marques et guides.
- **Pages par magasin (08/10/2026, plan Google « une page par recherche »)** : `prix-eau-carrefour/`, `prix-eau-geant/`
  (`page_magasin` de build_guides.py, `MAGASINS`) : bouteille + stika + « ailleurs dès », FAQ JSON-LD, liens dans tous les pieds de page.
  `prix-eau-monoprix/` et `prix-eau-otrity/` : pages « n'est plus suivi » en noindex depuis le 23/10/2026 (`RETIRES`).
  Plan complet : `plan referencement google.md` du dépôt privé projets-ahmed.
- Pages guides générées chaque nuit par `tools/build_guides.py` (appelé par build_pages) : `prix-stika/` (FR+AR, FAQ JSON-LD)
  et `quelle-eau/` (sodium, légèreté, calcium, magnésium d'après composition.js). Dans le sitemap et le pied de page.
- Titres des pages marques avec le prix de la stika ; lignes en arabe (mots latins isolés par U+2068/U+2069).
- Encore à faire par Ahmed : lien du site dans la bio Instagram ; demander l'indexation des 2 guides dans Search Console.
  Proposé : message aux journalistes (pénurie d'eau) et textes pour groupes Facebook.

## Décisions et idées en attente
- **Nom de domaine clicvia.com : ACHETÉ et EN PLACE (10-11/10/2026)** chez Cloudflare (renouvellement automatique, expire 10/10/2027).
  Portail = https://clicvia.com/ ; un sous-domaine par site (CNAME → ah6259.github.io, nuage GRIS, fichier `CNAME` dans chaque dépôt,
  « Enforce HTTPS » coché partout) : prix-eau, eau, mosquees, concours, documents, code, voiture, outils, appels-offres, comptes,
  conferences, auto-ecoles, avocats, comptables, mariage, pros ; à venir : immobilier. Google Search Console : propriété « Domaine »
  clicvia.com validée (NE PAS supprimer la ligne TXT google-site-verification). Détails : `memoire claude/domaine-et-depots-prives.md`
  du dépôt privé projets-ahmed. Passage éventuel en dépôts privés + Cloudflare Pages : plus tard (voir l'audit des minutes).
- **FAIT le 07/11/2026 (« fais tout » d'Ahmed, option 1) : « Mon Carrefour »** : le robot garde le prix de chaque eau dans CHAQUE
  magasin Carrefour qui l'a en stock (`par_mag` des produits) et le nom des 40 magasins (`magasins_carrefour` de eaux.json, API
  `availableStores{store_code store_name}`). Site : liste « 🛒 Mon Carrefour » au-dessus du classement (`#mon-carrefour`, app.js
  `MON_CARREFOUR`, localStorage « mon-carrefour ») ; prix Carrefour = celui du magasin choisi, eau absente de son stock = « non
  disponible » ; sans choix : comme avant. Visible après le 1er relevé de nuit qui contient `par_mag`. Tests : test_site.mjs (données
  inventées), test_disponibilite.py ; page « Comment fonctionne le site ? » (FONCTIONS) ; versions 20261107a (style.css, app.js, CSS_V).
- Reporté : publication immédiate des prix signalés (Apps Script onFormSubmit → workflow_dispatch).
- Idées : README « Nouveaux services » (prochain conseillé : « Quelle eau pour moi ? ») ; comparateur d'autres produits (mis de côté) ;
  vrais logos ; marques manquantes (Ovia…).
- Plan de continuité : voir README.

## Autres sites d'Ahmed (05/10/2026) — même méthode, mêmes règles
Outils pratiques, Appels d'offres, Code de la route, Documents Tunisie, + site racine ah6259.github.io (robots.txt COMMUN,
vérification Google Search Console). Dans le dossier parent `_claude code project\` : `nouveau site - procedure.md`
(procédure pour tout nouveau site), `regles communes a tous les sites.md`, `securite commune - consigne.md`,
`liste des idees de sites.md`. Toute remarque d'Ahmed sur un site s'applique à tous.

## Mise à jour du 05/10/2026 (soir)
- **Icône (famille commune des 5 sites)** : un seul symbole en aplats 2-3 tons, accent doré `#F2B33D`, sans texte ni brillance (règle d'Ahmed : jamais d'effet « image IA » ni de clip-art). Ce site : **goutte (blanc / bleu clair, eau en bas)**. Source = `assets/icons/icon.svg` ; PNG 192/512 = dessin arrondi, maskable 512 et iPhone 180 = même dessin sur carré plein, symbole à 78 %. Générateur (hors dépôt) : `_claude code project/icones des sites - generateur.py`. Changer l'icône → renouveler `CACHE_VERSION` de `sw.js`.
- **« Gratuit » mis en avant** (titres Google, descriptions, aperçus de partage, manifeste), seulement là où c'est vrai. La future partie payante n'est jamais annoncée à l'avance (décision d'Ahmed).
- **Aperçus WhatsApp** : tous les sites sont réglés pareil (1200 × 630, JPEG léger). WhatsApp sur PC fait de petites vignettes : envoyer les liens depuis le téléphone (ou transférer un message préparé sur le téléphone).
- **Règle d'Ahmed : tout tourne sur internet (GitHub), sans son PC ni son intervention, « même s'il meurt ».**
- Logo d'en-tête = même goutte, en ligne dans index.html et dans `LOGO_SVG` de `tools/build_guides.py` (pages marques et guides).
- Icône adaptative Android dédiée : `assets/icons/icon-maskable-512.png` (le manifeste ne réutilise plus icon-512).
- Titres : « comparateur gratuit » (accueil, 35 pages marques via build_pages.py, guides via build_guides.py).
- Plus rien ne dépend du PC depuis le 23/10/2026 (Otrity retiré).
- **Boutons « Partager » harmonisés** (06/10/2026, demande d'Ahmed, pas de doublon dans l'en-tête : le site avait déjà ses boutons) : `protection.js` intercepte tout lien `https://wa.me/?text=` (petit bouton de l'accueil, gros boutons des pages marques et guides) → clic compté `partage/<page>` dans GoatCounter, menu de partage du téléphone (`navigator.share`) s'il existe, sinon le lien WhatsApp s'ouvre normalement. Testé dans test_site.mjs.

- **Vidéo de présentation** (06/10/2026) : `assets/video/presentation.mp4`, 1080 × 1920, + couverture et aperçu 1200 × 630 (`apercu-video.jpg`). Son de fond : un vrai ruisseau (enregistré par jackthemurray, Freesound 433589, CC0, via Wikimedia Commons ; preuve dans le dossier privé `videos (outil)/preuves musique/`) — demande d'Ahmed, au lieu de la musique des autres sites. Page **`video/`** (lecteur + gros bouton « Ouvrir le site » + Partager, og:video / og:image) : réglages `tools/page_video.json`, fabriquée par node tools/page_video.mjs, à partir de quelle-eau/ (à relancer si cette page change). Le bouton « Partager » envoie un LIEN : la page vidéo + l'adresse du site dans le texte (`window.partagerLien`, bloc « vidéo de présentation » en fin du JS commun), jamais le fichier. Test `node tools/test_video.mjs`.
  Pour la refaire : `python fabriquer.py eau` puis `python brancher_partage.py eau` dans le dossier PRIVÉ du PC `videos (outil)/`.

## Mise à jour du 11/10/2026 (autres projets d'Ahmed, à savoir)
- **Immobilier Tunisie** https://immobilier.clicvia.com/ (dépôt `Ah6259/immobilier-tunis`) : 4 297 annonces, alertes Telegram,
  dépôt gratuit, vidéo ; mémoire dans son CLAUDE.md et `memoire claude/projet-immobilier.md` (dépôt privé projets-ahmed).
- **Code de la route** : code Pass partagé OFFERT aux élèves d'Ahmed (1 an, action `offert` du robot privé code-route-pass).
- **Portail clicvia.com** : aperçu de partage `og-image-v3.jpg` (18 services). Le site « Le message » (islam) est sur un
  AUTRE compte GitHub (lemessagelemessage8-lab.github.io) : carte sur la page clicvia.com (11/10), pas de sous-domaine.
- **Règle d'Ahmed : ne contacter personne** (agences, portails…) : Claude prépare des brouillons, Ahmed décide d'envoyer.

## Mise à jour du 07-08/10/2026 (à lire en début de session)
- **Toujours `git pull` avant de travailler** (ici ET dans `../` = dépôt PRIVÉ `Ah6259/projets-ahmed`) : Ahmed modifie aussi
  ses dépôts depuis le téléphone (sessions Claude en ligne). Ne jamais écraser ces changements en recopiant ou régénérant.
- **Dépôt PRIVÉ `Ah6259/projets-ahmed` (08/10)** = le dossier parent `_claude code project\` : règles communes, études,
  listes d'idées, liste de travail (`liste de ce qu'on va developper.md`, rubrique « 🧑 À faire par Ahmed »), preuves,
  moteur commun des annuaires + robot `annuaires.yml`. Les dépôts des sites sont exclus (`.gitignore`).
- **E-mail des commits** : dans tout nouveau dépôt, régler `user.email` sur l'adresse « noreply » de GitHub du compte
  AVANT le premier commit (le réglage général du PC n'est pas le bon).
- **Routine « Nouvelles sources de prix d'eau »** (chaque jour 9h47) : n'avait AUCUN dépôt dans ses sources du 04 au 08/10
  (push refusé, 403, recherche perdue, alors qu'elle se disait « réussie »). Corrigé le 08/10 : dépôt prix-eaux-tunisie
  branché en écriture, test des sites par `gh workflow run tester-source.yml …`, message « ⚠️ ÉCHEC : » en cas de problème ;
  1er enregistrement réussi le 08/10 (carnet `tools/sources_a_explorer.md`). La vérification du matin contrôle maintenant
  qu'elle a bien COMMITÉ. Piste en attente d'un « fais » : afficher les prix maximum officiels de l'eau (depuis le
  19/08/2026 : 0,5 L 0,600 · 1 L 0,800 · 1,5 L 0,850 · 2 L 0,950 DT).
- **Robot des téléphones des grossistes** (dépôt privé dispatch) : passage complet fait le 07/10 (494/494, 11 téléphones
  seulement), puis remis en PAUSE ; Google Cloud en essai gratuit, alerte de budget à 1 $, 900 recherches/mois au plus.
- **Nouveau site « Mes comptes »** (07/10) : https://ah6259.github.io/mes-comptes-tunisie/ (budget familial, gratuit 3 mois,
  chiffres gardés dans le téléphone, alarmes dans l'agenda du téléphone) — dossier `../mes comptes/site/`.
- **Tous les sites d'Ahmed** : bouton de paiement commun (or, contour brun, relief, reflet) ; ce site n'a pas de paiement.
- Indexation Google : les 13 sites sont prêts (plans du site lisibles, Google autorisé) ; statut réel = Search Console
  (tâches A.1 à A.3 d'Ahmed dans la liste de travail).

## Mise à jour du 11/10/2026 (soir)
- **En-tête** : titre 17 px sur téléphone (comme Points d'eau, demande d'Ahmed), ligne « Mis à jour… » 12 px ; version 20261011b.
- **`garder_anciennes_photos()`** (collect_prices.py) : une marque sans photo aujourd'hui (Hayet, absente du relevé Otrity du 11/10)
  garde sa dernière photo de magasin connue ; sinon test_site.mjs échoue (« chaque marque a une photo »).
- **Aperçu WhatsApp** : ce site avait déjà `og:url` / `og:locale` (grand aperçu) ; Points d'eau, Mosquées, Ma voiture et Outils
  ne l'avaient pas (petite vignette) → corrigés le 11/10. Règles communes : § 14 de `regles communes a tous les sites.md` (projets-ahmed).
- Autres sites le même jour : Points d'eau (5 photos qui défilent), Mosquées (photo du bandeau qui change toutes les 3 s,
  paragraphe d'accueil raccourci), GoatCounter de l'immobilier (préfixe `/immobilier-tunis`, filtrer par ce mot).

- **Visibilité Google (12/10/2026, règle commune § 8)** : liens vers nos autres sites en `https://<site>.clicvia.com/` (jamais `ah6259.github.io`), lien « Tous nos services » → https://clicvia.com/ dans le pied de page, `robots.txt` avec ligne Sitemap, `sitemap.xml` daté, JSON-LD sur l'accueil, clé IndexNow `377f054ba9c5ed40d6796adc8d87d1e8.txt` à la racine (ne pas supprimer : robot `indexnow` du portail). Contrôle : `node "outils visibilite/controle.mjs"` (dépôt projets-ahmed). Sitemap envoyé dans Search Console par Ahmed le 12/10/2026.

- **Google + Bing (12/10/2026)** : sitemap envoyé par Ahmed dans Google Search Console et dans Bing Webmaster Tools (site clicvia.com/), indexation de l'accueil demandée. Pour un nouveau site : mêmes gestes, voir `nouveau site - procedure.md` § 4 étape 5 (dépôt projets-ahmed).

- **Page Facebook Clicvia (12/10/2026)** : https://www.facebook.com/1327283777142447 — le robot `facebook` du dépôt du portail (`Ah6259.github.io`, `tools/facebook.mjs`, chaque jour 18h05) publie tout seul une page de ce site à son tour (titre, description et image `og:image` lus sur la page : les garder soignés). Ahmed ne publie rien à la main. Détail et dépannage : `nouveau site - procedure.md` § 4 étape 6 (dépôt projets-ahmed).

## Mise à jour du 13-14/10/2026 (autres projets d'Ahmed, à savoir)
- **Immobilier Tunisie** : 10 207 annonces (Tayara lu depuis le 13/10) ; page gratuite **« Où investir ? »**
  (https://immobilier.clicvia.com/investir/ : rendement des appartements par quartier, maisons/bureaux au m², terrains au m²,
  calculateur) + **Pass Investisseur payant** (19 DT/mois ou 99 DT/an, essai 7 jours, robot Telegram du dépôt privé
  immobilier-abonnes, bouton `activer-investisseur`). Modèle d'une partie payante « analyse de données » : règle commune § 11.9.
- **GoatCounter** : les 18 sites envoient bien leur préfixe et leur titre (vérifié le 13/10) ; « (inconnu) » dans les sources =
  visiteurs venus de WhatsApp / Instagram / Telegram ou adresse tapée (normal) ; « yahoo.io », « bing.io », « baidu.io » = robots.
- Liste de travail : 1.12 tester « One MCP » (rétro-ingénierie), 1.13 Pass Investisseur fait.

## Mise à jour du 15/10/2026 (immobilier : fiabilité des chiffres, à savoir pour tous les sites)
- Erreur grave vue par Ahmed : une location Tayara « 120 DT par nuit » envoyée sur Telegram comme vente à 120 000 DT (correction
  « × 1 000 » devinée). Règles générales ajoutées (`regles communes a tous les sites.md`, dépôt projets-ahmed) : **on ne devine
  jamais un chiffre ni son unité** (valeur pas sûre = mise de côté) ; **une seule porte d'entrée des données sûres pour toutes les
  IA** (test qui bloque un module qui ne l'utilise pas) ; **données propres et récentes : un prix de plus de 6 mois n'est jamais
  utilisé** ; les erreurs vues par Ahmed deviennent des tests de régression. Ce site-ci : prix relevés chaque nuit en magasin
  (pas de vieux prix) ; la règle s'applique si une IA ou une estimation y est ajoutée.
- Immobilier : estimation par délégation -> localité officielles ; carte IA du téléphone ; mot « IA » de notre modèle toujours
  blanc sur bleu #2C5872 (règle générale) ; une seule carte « Voir les annonces » sur l'accueil.
- **15/10/2026 (nuit) — Immobilier, Pass Propriétaire (29 DT / 30 j)** : 4 avantages ajoutés à l'analyse payée (« Fais 1, 2, 3 et 4 »
  d'Ahmed ; partie gratuite inchangée) : valeur de chaque atout calculée par l'IA, annonce prête à publier FR + AR, annonce mise en
  avant 30 jours sur le site (jeton vérifié par le robot), suivi de la concurrence chaque semaine sur Telegram. Détails : CLAUDE.md
  de immobilier-tunis. **Leçons pour tous les sites** : (1) un calcul fait à DEUX endroits (robot Python + page JS : empreinte d'un
  code payé) doit avoir un test croisé avec la MÊME valeur attendue — sinon un client payant n'est jamais servi (bug des codes VEN
  trouvé et corrigé) ; (2) quand un module du site change ses imports, les tests du dépôt privé qui copient ce module doivent copier
  ses nouvelles dépendances (tests privés rouges sinon) ; (3) deux robots qui écrivent les mêmes pages en même temps : le 2e
  échoue à l'enregistrement (Century 21 perdu une fois) -> relancer le robot.
- **Règle générale d'Ahmed (15/10/2026) : tout exemple montré au visiteur porte le tampon « EXEMPLE » / « مثال »** (modèle `.tg-tampon`
  de l'immobilier ; un vrai résultat calculé n'en porte pas et le dit). Ce site n'a pas d'exemple aujourd'hui ; à appliquer s'il en a un.
- **Règles générales d'expérience du visiteur (Ahmed, 15/10/2026)** : § 19 de `regles communes a tous les sites.md` (projets-ahmed) :
  « 1. À remplir » (cadre pointillé bleu) / « 2. Le résultat » (cadre vert), cartes compactes repliables, gratuit / payant clairs,
  tampon EXEMPLE, code facile à trouver, vrais boutons, un test par règle. À appliquer à ce site lors de sa prochaine modification.

## Mise à jour du 15/10/2026 (soir) — Immobilier : règles à appliquer à TOUTE analyse d'IA (aussi ce site s'il en a une)
- **Comparer des choses comparables** (« une pomme et une orange ») : même lieu fin (quartier, au plus délégation officielle), même
  type ET même sorte (duplex ≠ appartement ordinaire, villa ≠ maison), taille proche, au m² quand la surface est connue ; peu de
  points très dispersés = pas de verdict. Chaque remarque d'Ahmed sur une contradiction = une règle d'un contrôle quotidien + un test.
- **Contrôleurs d'une IA** : contrôle de cohérence quotidien (règles écrites), juge par les faits (le verdict s'est-il vérifié ?),
  IA critique (tâche Claude du matin qui relit un échantillon). La mesure décide de tous les paramètres, même ceux demandés.
- **% d'erreur d'une IA = interne** : jamais affiché aux visiteurs ; tableau envoyé à Ahmed chaque matin.
- **Fichier de données chargé avec ?v= : versionné par son CONTENU, jamais par la date** (sinon le téléphone garde l'ancien toute la
  journée). Ce site : vérifier `data/*.js` (chargés sans ?v= : réseau d'abord, donc OK).
- Détails : § 18 de `regles communes a tous les sites.md` et `memoire claude/projet-immobilier.md` (dépôt projets-ahmed).
- **Immobilier, noms de quartier (15/10 soir)** : le nom officiel d'une localité est aussi lu dans le LIEN et le titre de l'annonce
  (Ariana Essoghra rangée dans « Raoued ») ; quartier créé dès 1 annonce si le nom officiel est exact, jamais dans une autre délégation.
- **Règle commune (15/10 soir, Ahmed)** : le classement donné par le SITE SOURCE est sûr (lu en premier, utilisé dès 1 annonce si c'est
  exactement le nom officiel) ; ce qui manque vient d'un autre FAIT (délégation d'« Agba » lue sur la carte OpenStreetMap à sa position),
  jamais deviné. Ce site : les prix viennent déjà des sites des magasins eux-mêmes (même principe). Règles communes, fin du § 18.
- **Règles communes du 15/10 soir (§ 19, à appliquer ici à la prochaine modification)** : phrase d'accueil sur UNE ligne au téléphone,
  pas de grand espace autour des boutons du haut, « Comment ça marche ? » compact, espace insécable avant « ? ! : ; » dans les titres ;
  toute page qui calcule suit « 1. À remplir » -> « 2. Votre résultat » (gratuit + payant) -> carte du payant. Leçons immobilier :
  tester aussi sans les données internes (cache privé vide sur GitHub), ne jamais envoyer de pages pendant que le robot de relevé tourne.
- **Règle commune (15/10 soir)** : un robot de relevé enregistre ses données AVANT de refaire les pages et de lancer les tests (un test
  qui échoue bloque la publication, jamais la sauvegarde) ; GitHub ne garde qu'UN robot en attente par groupe de concurrence (ici
  `maj-prix`) : ce qui doit suivre un relevé se fait dans le même robot. À vérifier dans maj-prix.yml à la prochaine modification.
- **Règle commune (15/10 soir) pour TOUTE source, aussi ici (Carrefour, Géant… et toute nouvelle enseigne)** : sources lues en parallèle,
  chacune enregistrée dès qu'elle a fini, 1 s entre deux pages d'un même site (ou son Crawl-delay), réseau par un module commun, test
  qui le vérifie. collect_prices.py lit encore les enseignes l'une après l'autre : à adapter à sa prochaine modification.


## Mise à jour du 18/10/2026 — règles communes § 22 (retours des premiers visiteurs de l'immobilier, valables ici aussi)
- Haut de page sans image décorative (on croit devoir la toucher) ; après chaque envoi, vérifier le site EN LIGNE (une publication
  bloquée par un test rouge ne se voit pas) ; la carte et la recherche montrent les mêmes données ; pas de chiffre (moyenne, estimation,
  classement) sans un minimum écrit de données du même genre au même endroit ; un chiffre contesté par un visiteur est revérifié sur les
  vraies données et la règle trouvée devient un test. Détail : § 22 de `regles communes a tous les sites.md` (projets-ahmed).

## Mise à jour du 18/10/2026 (nuit) — règles communes § 23 (immobilier, valables ici aussi)
- **Le type d'une donnée se vérifie comme un prix** : la catégorie choisie par une source n'est pas une preuve ; elle est comparée au
  titre et au texte (corrigée si deux disent la même autre chose, écartée si un seul la contredit). Ici : un produit rangé dans
  « eau » par un magasin doit être vérifié par son nom (pas de soda ni de lot mixte dans le classement).
- **Un nom de lieu générique ne vaut que dans sa ville** (« centre ville » seul ne dit pas quelle ville).
- **Listes d'autres sites** (famma-dhaw.com…) : lues comme un visiteur pour VÉRIFIER nos listes, jamais leur base privée ;
  agrégateurs (bigdatis.tn) : jamais extraits sans accord écrit. Détail : § 23 de `regles communes a tous les sites.md` (projets-ahmed).
- **Un chiffre affiché dit exactement ce qu'il compte** (§ 23.9) : ici, « N marques · N enseignes » et tout nombre du site doivent
  être sans ambiguïté (ex. « 35 marques comparées », pas un total qui mélange autre chose).
- **Une IA ou une estimation se contrôle par une référence indépendante** (§ 23.10) : si ce site affiche un jour une estimation,
  la comparer chaque jour à un second calcul d'autres sources (rapport interne, écart ≥ 25 % = à regarder, jamais affiché).

## Mise à jour du 19/10/2026 — règle commune § 24 (immobilier, valable ici aussi)
- **Listes déroulantes lisibles et en couleurs** : la liste native du téléphone ignore les couleurs ; on affiche notre propre liste
  (catégories en bandeau de couleur, une ligne par choix, une seule langue, nombres « 8 453 »), la vraie `<select>` reste lue.
  Ce site utilise surtout des boutons-panneaux (`.dd`) : appliquer la même logique s'il ajoute une liste déroulante.

## Mise à jour du 18/10/2026 — règle commune § 25 (immobilier, valable ici aussi)
- **Visibilité : pas d'articles d'IA en masse ni de liens achetés** (risque de sanction Google pour tout clicvia.com). À la place, des pages
  écrites par nos robots à partir de nos données (immobilier : « Rapports du mois », https://immobilier.clicvia.com/rapports/). Ici, idée
  possible plus tard : un « rapport du mois » des prix de l'eau (évolution par marque, vrais relevés), avec l'accord d'Ahmed.
- **Rapports du mois de l'eau (18/10/2026, demande d'Ahmed)** : `tools/build_rapports.py` (appelé par build_pages.py, donc chaque nuit par
  maj-prix.yml) écrit `rapports/` et `rapports/AAAA-MM/` à partir de `data/historique.json` : prix MÉDIAN de la bouteille d'eau plate 1,5 L
  par marque (au moins 3 jours de prix dans le mois), stika ×6, prix le plus bas, stika la moins chère du mois, évolution (≤ 60 %, même
  marque les deux mois). Mois en cours recalculé chaque nuit ; mois fini figé (`data/rapports.json`). JSON-LD Article + FAQ, « Citer ces
  chiffres », bouton Partager ; lien dans les pieds de page (accueil + gabarit `pied()`). `_gabarit` accepte `racine` (pages à 2 niveaux).
  Tests : `python tools/test_rapports.py` (dans tests.yml) + bloc de test_site.mjs (médianes recalculées depuis l'historique).
- **Image d'aperçu PROPRE à chaque rapport (18/10/2026, Ahmed : au partage, Facebook montrait l'image du site)** : `tools/apercus.py`
  (Pillow, polices `tools/polices/`) dessine `rapports/AAAA-MM/apercu-<empreinte>.jpg` (titre, mois, marque la moins chère) ; og:image
  (paramètre `og_image` de `_gabarit`) + JSON-LD ; `pip install pillow` dans maj-prix.yml ; repli og-image-v7 sans Pillow ; test dans
  test_rapports.py. Robot `facebook-rafraichir` du portail : Facebook relit chaque matin les pages rapports/ (règle § 25.9).
- **`og:locale` = `fr_FR` / `ar_AR`, JAMAIS `fr_TN`** (18/10/2026) : Facebook rejetait toute la page (vraie cause du mauvais aperçu) ;
  corrigé sur tous les sites, test dans test_rapports.py (règle § 25.10).
- **Robot Facebook du portail** (`Ah6259.github.io/tools/facebook.mjs`) : chaque ARTICLE `rapports/AAAA-MM/(…/)?` des sites (immobilier,
  prix de l'eau, concours, appels d'offres, conférences) est publié UNE fois, deux passages par jour (10h10, 19h10), mémoire
  `donnees/facebook-articles.json` du portail ; bilans d'abord ; sous-pages d'un mois fini jamais rattrapées.

## Mise à jour du 18/10/2026 — Immobilier : annonces Facebook via Apify (à savoir)
- Procédure complète (connecteur Apify, accord d'Ahmed avant chaque run payant, budget 5 $/mois, scripts, règles Facebook /
  données personnelles) : `immobilier/facebook-apify/PROCEDURE.md` du dépôt privé projets-ahmed. Prochaine collecte : 18/11/2026.
- **Partage des rapports (18/10/2026, Ahmed)** : UN seul bouton « Partager ce rapport » (sous la signature « Un rapport de Prix des Eaux
  de Tunisie » et en bas) : `button[data-partage-rapport]` géré par protection.js (menu de partage du téléphone, sinon lien copié) —
  il partage la page du RAPPORT ; ne pas utiliser un lien wa.me sur ces pages (protection.js le transforme en partage de la page VIDÉO).
  Groupes Facebook : jamais par un robot ; Ahmed partage lui-même.
- **18/10/2026 (soir) — partage des rapports, les 5 sites** (immobilier, eau, concours, appels d'offres, conférences) : un seul bouton
  « Partager ce rapport » sous la signature et en bas, sans phrase d'aide, texte partagé SANS adresse (Facebook prenait l'adresse du
  texte et montrait l'accueil). Règle commune § 25.7-8 (projets-ahmed).

## Mise à jour du 18/10/2026 (soir) — VISITEUR SIMULÉ (règle générale, tous les sites)
- `tools/visiteur_simule.py` + `tools/visiteur_simule.html` (copie IDENTIQUE dans chaque dépôt ; source : règles communes § 26, projets-ahmed) :
  liens/images internes morts sur toutes les pages, puis Chromium à 390 px sur les pages du plan du site : page plus large que l'écran,
  image cassée, « NaN / undefined », page vide ; scénarios du site dans `tools/scenarios-visiteur.json` (prix affichés de l'accueil, guides,
  rapport du mois). Lancé par `tests.yml` à chaque envoi (rouge = e-mail). 1re trouvaille : tableau du rapport du mois trop large sur
  téléphone (436 px) -> `.tableau-defile` + tableau serré sous 480 px (gabarit de build_guides.py).

- **Test CSP des images (18/10/2026, VS.9, tous les sites qui affichent des images d'autres sites)** : test_site.mjs vérifie que
  chaque image d'un autre site (balise `<img>`, fond de carte OpenStreetMap, image citée par un script ou par `data/*.js`) est autorisée
  par la CSP `img-src` de SA page (cas vu sur Mosquées : 144 photos bloquées). Aucune violation ici (photos des bouteilles locales).
  Nouvelle image externe (ex. photo d'un magasin) = l'ajouter à `img-src` (gabarits de build_guides.py / build_pages.py aussi).

## Mise à jour du 18/10/2026 (soir) — règle commune « même chiffre, même verdict partout » (immobilier, valable ici aussi)
- Toute page qui juge ou compare (ici : « la moins chère », baisses Telegram, rapports du mois, pages magasins/marques) utilise le MÊME
  calcul ; deux pages ne donnent jamais deux chiffres différents pour la même chose. Après chaque amélioration d'un calcul, revérifier
  TOUTES les pages qui l'utilisent. Doublon retiré seulement s'il est SÛR. Détail : § 18 de `regles communes a tous les sites.md`.
- Ailleurs le même jour : immobilier modèle v10 (m² appris), favoris, médianes contradictoires corrigées, page investisseur vérifiée,
  rendement avec les loyers non meublés (IM.17), lieux de même nom expliqués (niveau écrit dans « Où ? »).
- **Règle commune du 18/10/2026 (soir), lieux** : un lieu VAGUE donné par une source (vide, « Autres villes », nom du gouvernorat seul) n'est
  jamais un lieu précis ; une seule porte de vérification pour toutes les sources ; un garde quotidien signale une source qui range
  anormalement beaucoup au même endroit ; une erreur trouvée = toutes celles de la même cause réparées. Ici : les prix viennent des sites
  des magasins (enseigne sûre) ; à appliquer si une source ou un lieu (magasin, ville) est ajouté. Détail : § 23 des règles communes.
- **Règle commune du 18/10/2026 (nuit), formulaires** : la liste « quel champ pour quel type » est écrite UNE fois pour tout le site ;
  un champ caché est vidé et ignoré ; un test parcourt tous les formulaires. Ici : filtres Stika/Bouteille · Type d'eau · Format —
  à appliquer si un filtre ne vaut que pour certains choix. Détail : § 23 des règles communes (immobilier : `CHAMPS_TYPE`).
- **Règle commune du 18/10/2026 (nuit), résultats au téléphone** : une ligne par élément d'une liste (texte secondaire coupé par « … »,
  jamais le prix), messages courts en pleine largeur, mesuré à 390 px dans un vrai navigateur. Ici : top 5 « La moins chère », classement
  complet, rapports du mois — à vérifier à la prochaine modification. Détail : règles communes (projets-ahmed).
- **Règle commune du 18/10/2026 (nuit), Pass** (§ 11.10 des règles communes) : la case pour taper un code est TOUJOURS visible (même si le
  téléphone a gardé un autre code), le code tapé remplace l'ancien, pas d'« essai gratuit » faux, encart du code court ; robot commun
  `verif-pass.yml` (projets-ahmed) qui contrôle chaque jour les pages Pass en ligne. Ce site n'a pas de Pass : à appliquer s'il en a un.
  Robot étendu le 18/10 à 10 pages (immobilier, code de la route, documents, outils, ma voiture, appels d'offres, concours, conférences) ;
  contrôle P8 : case du code dans le haut de la page (≤ 1 300 px) ou lien en haut qui y mène.
- **Règle commune du 18/10/2026 (nuit), lieux à plusieurs délégations** (§ 11.11) : une « délégation » affichée est toujours officielle ;
  un nom qui en couvre plusieurs (Djerba = Houmet Essouk + Midoun + Ajim) devient un groupe ; test anti-fausse délégation. Ici : à
  appliquer si le site classe un jour par lieu (magasins par ville).
  Même règle pour une VILLE partagée entre plusieurs délégations (Kairouan Nord + Sud, Gabès Medina + Ouest + Sud, Béja, Gafsa, Médenine) ;
  contrôle « comme un visiteur » dans les 24 gouvernorats à chaque publication, et la carte suit le filtre (même nombre carte / liste).
  Leçon (18/10 nuit) : vérifier contre une référence INDÉPENDANTE, jamais contre soi-même (immobilier : contrôle L3 = délégation
  donnée par la source). Ici : les prix viennent déjà des magasins eux-mêmes ; « même chiffre partout » se vérifie aussi contre la source.
- **Règle commune Pass § 11.10.9 (18/10/2026, Ahmed)** : motif du paiement = le CODE PERSONNEL, jamais le nom. Ce site n'a pas de Pass.
- **Règle commune du 18/10/2026, recherche « au son »** : Jerba = Djerba, Houmt = Houmet, Qairouan = Kairouan… même calcul pour ce
  qu'on tape et pour la liste. Ici : à appliquer si le site ajoute une recherche par texte (marques : « Safia » / « Safya »…).
  **Fait le 18/10/2026** : la case « Chercher une marque » utilise `assets/son.js` (outil commun copié TEL QUEL, chargé avant app.js) :
  « Maroua » = « Marwa », « Saffia » = « Safia » (l'ancienne recherche « nom qui contient » reste valable) ; test dans test_site.mjs.
- **Carte Leaflet isolée (règle commune, 18/10/2026)** : `.leaflet-container{isolation:isolate;z-index:0}` dans style.css, menus `.dd-panel`
  au z-index 1000 (les couches Leaflet, 400+, passaient devant une liste de l'immobilier) ; testé dans test_site.mjs.
- **Règle commune § 28.6 (18/10/2026, immobilier)** : aucun élément ne disparaît quand on zoome sur une carte (bulle « reste » en
  pointillés au niveau au-dessus ; test : même total à chaque niveau). Ici : à appliquer si le site affiche un jour une carte (magasins).

- **19/10/2026 — Visiteur simulé : contrôle des ESPACES (règle commune § 29)** : bouton « Voir le classement complet » pas centré (8 px sous la carte, 20 px au-dessus de la barre suivante) → 20 px des deux côtés (`.top-classement .compare-toggle`) ; version 20261019a ; 0 anomalie.
- **19/10/2026** : le portail (dépôt Ah6259.github.io) a enfin son `CLAUDE.md` (sa mémoire n'était que dans son README) ; tous les dépôts d'Ahmed
  ont maintenant un CLAUDE.md (règle de la procédure « nouveau site »).
- **19/10/2026 — règle commune « plus grand = plus cher »** (§ 18, immobilier) : une estimation ne donne jamais le même prix à un bien plus grand ; pente apprise sur les vraies données. Ici : à appliquer si le site estime un jour un prix par format (1,5 L vs 6 L).
- **19/10/2026 (soir) — Visiteur simulé aussi sur PC (règle commune § 29.bis)** : il revoit 12 pages à 1280 px et signale les « éléments
  posés l'un sur l'autre » (l'accueil de l'immobilier était cassé sur PC sans que personne ne le voie) ; ce site : 0 anomalie. Rappel :
  pas de faux boutons (une case qui ressemble à un bouton mène quelque part) ; un test de fichier chiffré ne cherche pas de mots dedans.
- **19/10/2026 (soir) — Leçon de Mosquées (règle commune § 29.bis.6)** : après chaque envoi, regarder le résultat du robot Tests ;
  un fichier fabriqué (ici : pages des marques, guides, rapports, `?v=`) est refait et enregistré dans le même envoi que son changement.
- **19/10/2026 (fin) — règles communes du soir (immobilier, valables ici)** : messages Telegram dans UNE seule langue par personne
  (langue du site au clic `…_ar`, `/ar` `/fr`, sinon celle de Telegram) ; le CANAL de ce site (un message pour tous) attend le choix
  d'Ahmed (français, arabe ou un canal par langue, liste de travail TG.1) ; liens vers d'autres sites revérifiés chaque semaine
  (disparu = retiré) ; jamais de carte vide ; robot rouge si une source arrive vide (format changé) ; lecture de secours schema.org,
  jamais un chiffre deviné. Ici : les prix viennent des magasins (une offre sans prix n'est déjà jamais affichée).
- **19/10/2026 (nuit) — règles communes § 27.7-12 et § 30 (immobilier, valables ici)** : recherche par texte = vrai nom avant ses
  autres écritures, nom exact d'abord, ville ajoutable, script qui tape CHAQUE nom de la liste (ici : les 35 marques) ; phrases sans
  coupure illogique (nombre + unité « 0,850 DT », « 6 × 1,5 L », « 10 % » jamais séparés : espace insécable), SEULEMENT les phrases,
  pas les boutons ni les titres (Ahmed). **Fait le 20/10/2026 (« Fais » d'Ahmed)** : recherche de marque = nom exact d'abord, puis
  « contient », puis « au son » (`rang()` dans `render()` d'app.js ; test : le nom de chacune des 35 marques la met en 1re position) ;
  `protection.js` (toutes les pages) colle chaque nombre à son unité dans TOUT le texte affiché (`window.collerUnites`, espace
  insécable avant DT, %, L, cl, ml, mg, دينار… et autour de « × » ; observateur pour le texte fabriqué par app.js) ; test dans
  test_site.mjs ; versions 20261020a.
- **20/10/2026 — règles communes (immobilier, valables ici)** : mesurer ce que la SOURCE montre et que nous ne montrons pas (ici : un
  produit, un prix ou une photo présent chez le magasin mais absent de notre site) -> robot rouge au-delà de 20 % ; photo d'un site sans
  https par un relais https (wsrv.nl) ; **une limite est dite tout de suite, en haut du message, avec les solutions** (Claude ne décide
  jamais seul que c'est impossible). Rien de changé sur ce site.
- **20/10/2026 — robots rouges (règle commune § 33, Ahmed : « je ne veux être alerté que si tu n'as pas pu régler »)** : tâche
  Claude « Réparer les robots rouges » (6h53 et 18h53, consignes `consignes des taches/reparer-robots-rouges.md` de projets-ahmed) :
  cherche les robots en échec de TOUS les dépôts, répare (3 essais), « Réparé seul » au journal ; sinon « À VOIR PAR AHMED » (e-mail).
  Les e-mails « Run failed » de GitHub sont COUPÉS depuis le 20/10/2026 (Ahmed : Settings → Notifications → Actions, « On GitHub » seul) :
  un robot rouge ne prévient plus personne par e-mail, seule la tâche « Réparer les robots rouges » les traite. Cas du jour : robot des
  appels d'offres bloqué à tort par le test de recherche au son (« ettudes » lu comme l'article) → test corrigé là, et dans Concours et
  Conférences. Rien de changé sur ce site. Mes comptes : pas de Pass pour le moment (site à tester et améliorer d'abord, PA.2).
- **20/10/2026 (après-midi) — tester comme GitHub (règle commune § 33.5, Ahmed : « pour toujours l'éviter », tous les sites)** : le relevé
  de l'immobilier a été bloqué toute la journée par un test qui lisait un dossier voisin (présent chez Claude, absent sur GitHub). Désormais,
  après le commit et AVANT chaque push : `python3 ../projets-ahmed/"outils communs/comme-github/essai_comme_github.py" . -- node tools/test_site.mjs`
  (dernier commit, sans historique, sans dossiers voisins ; « ÉCHEC » = ne pas envoyer) ; un test ne lit un fichier d'un autre dépôt que s'il
  existe (ici : `son.js` de projets-ahmed, déjà protégé par `existsSync`). Rien de changé sur ce site.
- **20/10/2026 (fin d'après-midi)** : Outils pratiques — lien vers TUNIMPOT (simulateur officiel du ministère des Finances, Google Play) sur la
  page « Impôt sur le revenu » (demande d'Ahmed). Leçon pour tous les sites : un lien vers un outil officiel est vérifié (existe, éditeur,
  répond) avant d'être mis ; jamais de lien mort. Rien de changé sur ce site.
- **20/10/2026 (soir)** : immobilier relancé (17 666 annonces) ; règles communes § 33.5 (l'outil « essai comme GitHub » lance les tests
  en `pipefail` ; on décide sur son CODE DE SORTIE, jamais derrière un `| tail`) et § 33.6 (un filtre de sécurité s'applique à tous les
  chemins ET à la mémoire des jours passés). Ici : à appliquer si un filtre de données est ajouté (ex. produit « eau » vérifié par son nom).
  Rien de changé sur ce site.
- **20/10/2026 (nuit)** : immobilier : 17 666 annonces en ligne ; règle commune § 34 (pages et données publiées ENSEMBLE : empreinte des
  données vérifiée avant publication, limite de temps des robots = 2 fois leur durée) et § 35 (un fait absent du texte = « non » seulement
  si le texte a été lu ; détection contrôlée sur un échantillon). Ici : maj-prix.yml relève, fabrique et enregistre dans le même robot
  (conforme au § 34) ; § 35 à appliquer si un produit est classé d'après son texte (ex. « eau gazeuse »). Rien de changé sur ce site.
- **20/10/2026 (nuit), règle commune § 35.5 (Ahmed)** : toute source est lue EN ENTIER (titre + description complète de chaque fiche, pas
  seulement la carte de la liste). Ici : les magasins donnent nom + format + prix (pas de description) ; si une source donne un texte
  (eau gazeuse, pack mixte…), il est lu avant de classer le produit. Rien de changé sur ce site.
- **20/10/2026 (nuit)** : immobilier — décision d'Ahmed : une donnée dont un fait important est encore inconnu (villa louée non lue) reste
  VISIBLE mais n'est pas apprise par l'IA tant que son texte n'est pas lu (règle commune § 35.3). Rien de changé sur ce site.
- **20/10/2026 (nuit), règle commune § 36 (Ahmed : « ne pas fatiguer les sites par notre lecture »)** : petits sites >= 3 s entre deux
  pages, grands portails 1 s, pause selon le temps de réponse, arrêt après 3 coupures de suite, plafond de pages par passage, une page
  lue une seule fois (modèle : robot/commun.py de l'immobilier). Ici : Carrefour et Géant = grands sites, lus une fois par nuit ; seule
  pause de 0,5 s dans `collect_prices.py` = ancienne source barka (retirée le 30/09) — à mettre à 1 s si elle revient. Rien de changé sur ce site.
- **20/10/2026 (nuit, fin)** : immobilier — locaux commerciaux : local seul / murs + fonds / fonds de commerce (lus dans le texte, étiquette,
  filtre « Local », IA sur les seuls locaux) ; bug grave corrigé (avis de l'IA d'une AUTRE annonce sur 14 339 cartes, listes alignées par
  position après un filtre). Règles communes § 35.6-7. Ici : à vérifier si une page aligne deux listes (prix ↔ marques) après un filtre.
  Rien de changé sur ce site.
- **20/10/2026 (nuit, fin)** : sur le PC (Windows), après `git pull` : l'outil « essai comme GitHub » (projets-ahmed) marche aussi sous
  Windows (bash de Git pour Windows, jonction au lieu d'un lien symbolique, node_modules du dépôt jamais touchés) ; les tests de
  l'immobilier demandent `pip install pyflakes` une fois par PC (à proposer à Ahmed avant d'installer). Rien de changé sur ce site.
- **22/10/2026 — règle commune § 41 (immobilier, valable ici)** : un lieu ou un nom en double (français / arabe, même son) est fusionné ;
  un contrôle compare des choses comparables (jamais une alerte grave sur des prix trop dispersés) ; après une nouvelle source,
  regarder la publication suivante ; un outil de test ne s'arrête jamais sans rien dire ; un prix n'est montré que dans son unité
  écrite (ici : bouteille / stika, jamais mélangées) ; jamais de commentaire `//` au milieu d'une ligne de JavaScript. Le visiteur
  simulé commun a une nouvelle version (`outils communs/visiteur-simule/` de projets-ahmed, IM.36) : à recopier ici à la prochaine
  modification. Documents Tunisie : étapes de l'accueil avec pastilles 1-2-3 (demande d'Ahmed). Rien de changé sur ce site.
- **22/10/2026 (soir) — immobilier (à savoir, règles valables ici)** : un avis ou un verdict n'est jamais donné quand les prix comparés
  sont très dispersés (3e quart ≥ 2,5 × le 1er : « prix très variés ») ; une barre ou une fourchette calculée par l'IA dit qu'elle vient
  de l'IA ; les nombres d'un menu = le vrai résultat avec les filtres choisis (un seul test des filtres pour la liste et les menus) ;
  accords par téléphone d'Ahmed avec des sites d'annonces (trace écrite à garder). Ici : « La moins chère » et les rapports du mois
  utilisent déjà les vrais prix relevés. Pour reprendre sur le PC : `git pull` dans chaque dépôt (immobilier-tunis, projets-ahmed, ce
  dépôt), tout est envoyé. Rien de changé sur ce site.
- **25/10/2026 — minutes GitHub à 90 % (tous les projets)** : seuls les dépôts PRIVÉS comptent (2 000 min/mois, limite de dépense 0 $ :
  GitHub arrête les robots privés, ne facture rien) ; ce site est public, donc gratuit. Corrigé : ia-interne (immobilier) tous les 3 jours
  dès le 01/11, robot Pipeline de FATMA en pause jusqu'au 01/11. Leçons communes : un robot long (> 15 min) dans un dépôt privé = rare
  ou dans un dépôt public ; un test ne dépend jamais de l'ordre des données du jour ; un identifiant n'est jamais coupé sans empreinte.
  Rien de changé sur ce site.
- **25/10/2026 (soir) — immobilier (à savoir, leçons valables ici)** : affiche publicitaire en fenêtre (une fois par jour, jamais pour un
  robot ni sur un lien partagé), badges « Prix baissé », alertes e-mail Brevo (endormies). Leçons : après une fusion de branches, refaire ET
  enregistrer les fichiers fabriqués (ici : pages des marques, guides, rapports) ; étiquettes côte à côte espacées par `gap`, jamais par
  une marge en plus (le visiteur simulé voit des espaces inégaux). Rien de changé sur ce site.
- **25/10/2026 (nuit) — immobilier (règle valable ici)** : le texte d'une source peut contredire sa rubrique (ventes rangées en location :
  « Av », « Avendre », « 230 md ») ; en cas de doute la donnée n'est pas affichée ni utilisée ; une marchandise n'est jamais un bien.
  Ici : un produit rangé dans « eau » par un magasin doit être vérifié par son nom (§ 23). Rien de changé sur ce site.
- **RÈGLE D'AHMED (25/10/2026, règle commune § 44, TOUS les sites) : la page qui explique le fonctionnement du site est mise à jour à
  CHAQUE modification visible, dans le même envoi, et contrôlée par un test** (modèle : liste `FONCTIONS` de test_site.mjs de
  l'immobilier). Ici : à créer / brancher à la prochaine modification de ce site (pas encore de test).
- **25/10/2026 (fin)** : page « Comment fonctionne le site ? » créée ICI (prix-eau.clicvia.com/a-propos/, `page_a_propos()` de
  build_guides.py, test FONCTIONS dans test_site.mjs, voir plus haut) et sur les 18 autres sites (§ 44). Immobilier : tri par nouveautés /
  baisses de prix ; collecte Facebook mensuelle pour les gouvernorats faibles (objectif 200 puis 300 annonces).

## Mise à jour du 06/11/2026 — GoatCounter manquant sur Mon agent immobilier (leçon pour TOUT nouveau site)
- Constat d'Ahmed : https://monagent.clicvia.com/ absent de GoatCounter. Causes : (1) aucune balise du compteur ; (2) la CSP
  (`script-src 'self'`, `connect-src 'self'`) aurait bloqué `gc.zgo.at` et l'envoi des visites ; (3) son test exigeait « aucun script externe ».
- Corrigé dans le dépôt PRIVÉ `Ah6259/mai-moteur` (modèle de la page + tests) ET le dépôt PUBLIC `Ah6259/mon-agent-immobilier` (site) :
  `assets/stats.js` (préfixe `/mon-agent-immobilier`, chargé SANS defer avant count.js : pas de script en ligne), balise
  `data-goatcounter=…/count` + `gc.zgo.at/count.js`, CSP `script-src 'self' https://gc.zgo.at` et `connect-src 'self'
  https://prix-eaux-tunisie.goatcounter.com`. Test « statistiques : GoatCounter présent » (vérifié par sabotage) ; jsdom ne charge
  jamais count.js (aucune fausse visite). Le robot `maj` de Mon agent ne réécrit que la version des données et la date de la page.
- **Règle pour tout nouveau site** : compteur + préfixe propre + CSP + test dès la 1re publication (voir le guide, étape 13).
  Ne JAMAIS publier `tools/publier.py` de mai-moteur sur le dépôt public sans vérifier les données : il recopie `donnees/`
  (celles du dépôt privé peuvent être plus anciennes que celles du robot).

## Mise à jour du 08-15/11/2026 (à lire en reprenant sur le PC : faire `git pull` d'abord)
- **SEO (08/11, contrôle commun)** : titres et descriptions courts sur l'accueil, les 35 pages marques, guides, rapports et
  `a-propos/` (bornes dans les gabarits de build_guides.py / build_pages.py, test sur toutes les pages) ; plus aucune promesse
  de livraison dans les textes Google (commande fermée).
- **Robots Telegram (13/11)** : `instagram.yml` et `telegram-bienvenue.yml` font 4 essais avant de sonner rouge si Telegram ne
  répond pas (délai dépassé du 13/11).
- **Recherche de sources (15/11)** : outil `tester-source.yml` corrigé (ne réutilise plus la page du site précédent quand un site
  ne répond pas ; le mot « captcha » d'un formulaire de contact n'est plus pris pour un barrage). Pistes notées dans
  `tools/sources_a_explorer.md` : **MG (mg.tn)** lisible mais ~50 produits de ses marques propres seulement et conditions qui
  interdisent la copie ; Ahmed a dit « oui » le 15/11 mais **MG ne vend AUCUNE eau en bouteille en ligne** (recherche « eau » vérifiée) → non ajouté, à retester ; **Mazraa Market** existe mais injoignable depuis GitHub (sans doute réservé
  aux connexions tunisiennes) → pas lisible sans le PC, donc non ; **elsabuy.tn** lisible mais petite place de marché, en
  réserve ; Aziza, Monoprix, Jumia : toujours non. Rien n'a été ajouté au site.
- Branches des sessions en ligne fusionnées dans `main` (PR #7 à #11) : sur le PC, `git checkout main && git pull` suffit.
- **15/11 (nuit)** : MG revérifié pour l'eau : aucune eau en bouteille en ligne -> non ajouté (PR #13). À savoir : le site PRIVÉ
  « Prix des gaufrettes, biscuits et chips » existe déjà (https://clicvia.com/tableau-bord/prix-snacks/, robot dans projets-ahmed,
  fiche `memoire claude/projet-prix-snacks.md`) : ne jamais en créer un autre. MG y a été AJOUTÉ le 15/11 (décision d'Ahmed : 19 produits de ses marques, mention « stock non indiqué par MG » expliquée sur la page).
- **16/11 (nuit) — minutes GitHub privées** (audit d'Ahmed : 1 464 / 2 000 au 15/11) : ce dépôt est PUBLIC, ses robots sont
  gratuits (rien à changer ici). Ailleurs : ia-interne de l'immobilier en pause jusqu'au 30/11 puis tous les 3 jours, bilans des
  abonnés rangés dans pass / alertes, page des snacks publiée seule ; compteur et prévision sur https://clicvia.com/tableau-bord/
  (partie « Minutes GitHub »). Détail : CLAUDE.md de projets-ahmed. Robots Documents/Immobilier rouges du 15/11 : réparés le soir même.
- **Reprendre sur le PC** : `git checkout main` puis `git pull` dans CHAQUE dépôt touché le 15-16/11 : prix-eaux-tunisie, projets-ahmed
  (`_claude code project`), immobilier-abonnes, voiture-pass, outils-pass, code-route-pass, documents-pass, conferences-abonnes,
  appels-offres-abonnes, concours-abonnes (tableau-bord : rien à faire, publié par son robot).
- **16/11 (1h)** : relevé des snacks relancé à la main pour afficher MG tout de suite ; prochains contrôles (matin du 16/11) : ia-interne
  vert en quelques secondes (PAUSE), bilan des abonnés dans pass / alertes, partie « Minutes GitHub » du tableau de bord après 9h45.
- **16/11 (nuit, 1h-2h)** : site des snacks amélioré (tri des produits, blocs du haut avec un nom et le même style, période choisie dans
  le bloc des chiffres, toutes les marques dans les courbes, filtres à PLUSIEURS choix avec cases à cocher et un choix par ligne) ;
  chaque amélioration publiée « page seule » (~1 min 40, sans relire les magasins) ; règles générales § 56 + modèle « suivi de prix »
  (projets-ahmed). Ce site-ci n'a pas changé. Sur le PC : `git checkout main` puis `git pull` dans les mêmes dépôts que ci-dessus.
- **16/11 (journée) — tableau de bord privé : « Dépenses et abonnements »** (https://clicvia.com/tableau-bord/, demande d'Ahmed) : fichier
  `tableau de bord/depenses.json` de projets-ahmed (abonnements, paiements de la carte, JAMAIS de numéro de carte ni de compte) lu par
  `collecte.py` ; total par mois / par an (≈ 101 $/mois : Claude 100 $, domaine clicvia.com 10,46 $/an ; ChatGPT ARRÊTÉ ; Google Cloud
  = paiement UNIQUE de 30 $ le 03/10) ; à côté de la partie « Minutes GitHub ». Ajouter une dépense = une ligne dans depenses.json.
  Ce site-ci n'a pas changé. Ouverts : robot controle-visibilite rouge (SEO de The Message, autre compte GitHub, depuis le PC) ;
  Mazraa Market depuis le PC ; consigne du week-end 14-15/11. Sur le PC : `git checkout main` puis `git pull` dans tous les dépôts.
- **16/11 (soir)** : robot controle-visibilite (projets-ahmed) rouge = 123 défauts SEO de The Message depuis le 09/11 ; la réparation
  est PRÊTE (`Le message/a-publier/2026-11-08-pages-google.bundle`) : sur le PC, dire « publie le bundle de The Message ». Ce site-ci : rien.
- **16/11 (fin)** : tout ce qui attend le PC est dans UNE liste : `memoire claude/a-faire-sur-le-pc.md` de projets-ahmed (montrée par `debut de session.py`) : The Message, Mazraa Market, ANETI, A.13, A.10, Search Console.
- **16/11 (soir) — Mazraa Market : NON** : Mazraa Market n'est PAS sur Prix des Eaux (décision d'Ahmed du 16/11/2026 : « laisse de côté ») : son rayon « EAU MINERALE », lu depuis le PC le 16/11, n'a que 4 eaux (Safia 0,5 L, Melliti 0,5 L, Tijen 1,5 L pack de 6, Cristaline 1,5 L pack de 6), TOUTES « En Rupture » → rien à afficher (règle § 43 : prix seulement en stock) ; prix douteux (pack de 6 Tijen à 0,675 DT = sans doute le prix d'une bouteille) ; et le site n'est lisible que depuis le PC d'Ahmed (fermé à GitHub). Ne pas le reproposer sauf si Ahmed le redemande ; s'il revient : ajouter « EAU MINERALE » à MAZRAA_RAYONS de tools/mazraa_pc.py (prix snacks) et contrôler le prix des packs.
- **16/11 (nuit)** : tableau de bord : rythme des minutes = état ACTUEL des robots automatiques (142 -> ~38 min/jour ; test
  `tableau de bord/test_collecte.py` avant chaque publication). **Règle commune § 57** : un robot (.github/workflows) doit être
  LISIBLE PAR GITHUB avant d'être envoyé : `python3 "../projets-ahmed/outils communs/envoi-robot/controle_robots.py" --local .` ;
  jamais « : » suivi d'une espace dans un nom d'étape (robot illisible = ne tourne plus, sans rouge). Contrôle commun chaque jour
  (robot controle-visibilite), tous les dépôts le lundi. Ce site-ci : robots tous lisibles, rien changé.
- **16/11 (nuit, « fais » d'Ahmed)** : AUDIT DES MINUTES GitHub au début de chaque mois (`tableau de bord/audit_minutes.py` de
  projets-ahmed, robot controle-visibilite : besoin estimé > 1 800 min = défaut au carnet) ; économies PROVISOIRES jusqu'au 30/11
  (alertes immobilier 3 fois par jour, verif-pass un jour sur deux), notées dans `tableau de bord/reglages-provisoires.json` : l'audit
  signale quand les remettre. Ce dépôt est public (gratuit) : rien changé ici.
- **16/11 (fin de nuit)** : robot controle-matin (documents-tunisie-robot) ROUGE : la routine du matin a dit « poussé » mais son compte
  rendu n'est jamais arrivé (2e fois après le 12/11). Correction prête (A.13, `consignes des taches/verification-matin-sites.md`) mais
  SEUL Ahmed peut modifier cette routine (Claude refusé) : geste urgent en tête de `memoire claude/a-faire-sur-le-pc.md`. Ce site : rien.

## 21/11/2026 — mode sombre lisible (signalé par Ahmed, tous les sites)
- En sombre `--accent` devient clair (#4FB6DC) : texte blanc dessus illisible (« Voir », « Envoyer », boutons de filtre, panier, « Être prévenu »).
  Nouvelle variable `--on-accent` (blanc en clair, #0C1B24 en sombre) pour tout texte posé sur `--accent` ; encadré « Ce ne sont pas les grandes
  surfaces… » sur `--gaz-soft` ; prix du vote en rose clair en sombre ; boutons WhatsApp (`.top-partage`, `.bouton-wa`) en vert #1A7F45
  (le vert vif + blanc était illisible aussi en clair) ; fond du bandeau photo foncé (verset blanc lisible même sans photo) ; « Mon Carrefour : »
  en pastille (illisible sur le bandeau bleu en clair). Contrôle (accueil + fenêtres .help-pop + pages fabriquées) : 0 texte sous 3, clair et sombre.
  style.css / `CSS_V` 20261121a, pages refaites par `python tools/build_pages.py`.
- **21/11/2026 (suite) — mode CLAIR plus lisible (contraste ≥ 4,5, « foncer un peu » accepté par Ahmed)** : bloc clair `:root` de style.css :
  `--accent` #0E7FA8 → #0B6E93, `--best` #128A52 → #0F7A48, `--muted` #5A7484 → #506878 ; bouton « Alertes » #229ED9 → #1877AB (survol #13628D) ;
  rouge « PROMO » / « bientôt » #E53935 → #C62828 ; « Stika » choisi (dd-panel) en `--on-accent` (blanc illisible en sombre). Sombre inchangé.
  Contrôle `mode_sombre.mjs --clair --seuil 4.5` : 57 → 0 (accueil + fenêtres .help-pop, 35 marques, guides, magasins, rapports, vidéo) ; sombre : 0. Version 20261121b.

## Update workflow du 21/11/2026 (session en ligne, téléphone)
- Faits aujourd'hui sur les sites d'Ahmed : mode sombre ET clair lisibles sur 13 sites (règle commune § 65, outil `mode_sombre.mjs` avec
  `--clair --seuil 4.5`, point 14 du contrôle complet) ; Prix Hygiène & Maison allégé + turquoise (logo v3, aperçu og-image-v4, partage `?v4`) ;
  outil vidéo réparé (Code de la route, Points d'eau) ; motif du paiement « nom + téléphone » gardé pour les Pass à code donné APRÈS paiement
  (décision d'Ahmed, § 11.10.9).
- Contrôle complet du 21/11 sur ce site : seule anomalie = **pas d'adresse arabe séparée** (`ar/`, § 8 point 9) — proposé à Ahmed (A).
- Sur le PC : `git checkout main` puis `git pull` (ici, projets-ahmed et les 13 dépôts touchés).

## 21/11/2026 — UNE ADRESSE PAR LANGUE (demande d'Ahmed, règle commune § 8 point 9 ; méthode de Code de la route et d'Alerte Concours)
- Chaque page publique existe en FRANÇAIS à son adresse et en ARABE dans `ar/<même chemin>` : accueil (`ar/`), 35 marques, prix-stika,
  quelle-eau, 2 magasins, a-propos, rapports (liste + chaque mois). Chaque page n'a qu'UNE langue (FR : seuls le verset du bandeau et le
  bouton « العربية » sont en arabe ; AR : noms de marques, magasins et lieux en lettres latines, isolés par `<bdi>` ou U+2068/2069).
  hreflang fr / ar / x-default (= fr) sur les deux, canonical / og:url / og:locale propres, `<html lang dir data-langue-fixe data-autre-langue data-racine>`.
  Pas de version arabe : `prix-eau-monoprix/`, `prix-eau-otrity/` (noindex) et `video/` (une seule adresse, `?lang=ar`).
- **`tools/langues.py`** : `ajouter(chemin, fr, ar)` puis `ecrire_tout()` (écrit `<chemin>/` et `ar/<chemin>/` une fois toutes les pages
  connues : un lien vers une page qui existe en arabe reste dans `ar/`, tout le reste — style, scripts, data, images, vidéo — est pris à la
  racine), `finir()` (hreflang, canonical, bouton, police Noto Sans Arabic), `accueil_ar()` (ar/index.html tiré d'index.html par la liste
  `ACCUEIL` : morceau EXACT d'index.html -> traduction ; un morceau manquant est affiché « ATTENTION » par build_pages.py et le test trouve
  le français), `nettoyer()` (retire une page arabe seulement si sa page française a disparu), `page_unique()` (video/).
  Générateurs : `page_marque(b, lang)` (build_pages.py), `page_prix_stika / page_quelle_eau / page_magasin / page_a_propos(…, lang)`,
  `entete / bandeau / pied / _gabarit(…, lang)` (build_guides.py), `page / page_ar / page_liste(…, lang)` (build_rapports.py ; l'image
  d'aperçu du rapport est la même dans les deux langues). Le plan du site liste chaque page FR puis sa page AR.
- **NE JAMAIS MODIFIER `ar/` À LA MAIN** : tout est refait chaque nuit par `python tools/build_pages.py` (maj-prix.yml, qui fait `git add ar/`).
  Une phrase ajoutée à `index.html` = sa traduction dans `ACCUEIL` de tools/langues.py, dans le même envoi.
- **app.js** : `AR`, `T(fr, ar)`, `RACINE` (préfixe des images : « ../ » sur la page arabe), dates `ar-TN` (جانفي، فيفري… chiffres latins),
  prix « 3,540 د.ت ». Notes des marques en arabe : `assets/textes-ar.js` (chargé par ar/index.html, lu aussi par build_pages.py) ; une note
  française sans traduction n'est pas affichée sur la page arabe. Formulaire « Signaler un prix » de la page arabe : texte arabe mais
  VALEURS françaises (`<option value="1,5 L">1,5 لتر</option>`), lues par tools/signalements.py.
- **protection.js** : bouton `a.langue-btn` (vrai lien ; au téléphone « ع » / « Fr ») -> autre adresse avec les mêmes paramètres et l'ancre,
  choix gardé (`localStorage` « langue ») ; ancien `?lang=ar` -> `ar/` ; langue gardée renvoyée SEULEMENT en venant d'une page du site, jamais
  pour un robot (UA, webdriver) ni dans un cadre ; `window.allerVers` = crochet des tests. Textes du partage des rapports et de la copie en arabe.
- style.css : `.langue-btn` + bloc `html[dir="rtl"]` (fin du fichier). Service worker inchangé (pages ar/ = réseau d'abord comme les autres).
- Tests : bloc « UNE ADRESSE PAR LANGUE » de tools/test_site.mjs (pages AR présentes, aucun arabe sur les pages FR, aucun mot français sur les
  pages AR, hreflang réciproques, bouton de langue, liens des pages AR, titres arabes uniques ≤ 70, JSON-LD, plan du site, accueil arabe rendu
  par app.js dans jsdom, renvois ?lang=ar / langue gardée / robot) + ligne « Une adresse par langue » dans FONCTIONS (a-propos FR et AR).
  Contrôles du 21/11 : visiteur simulé ANOMALIES 0 ; mode sombre (seuil 3) et clair (seuil 4,5) : 0 sur /, /ar/, ar/marque/safia/, ar/prix-stika/, ar/rapports/2026-11/.

## Update workflow du 21/11/2026 (soir, session en ligne)
- Autres sites : Documents a l'ARABE à l'adresse principale (français sous `fr/`, décision d'Ahmed) ; **Ahmed : « Arrête de faire en arabe »**
  (aucun nouveau travail en arabe ; Conférences reste sans adresse arabe). Sources mortes retirées de l'alarme (A.10 terminé) : Finances
  (Concours), Douane (Appels d'offres), location-vacance et tunisiapromo (Immobilier). Ce site-ci : rien de plus que l'adresse `ar/` du jour.
- Sur le PC : `git checkout main` puis `git pull` dans chaque dépôt (tout est fusionné dans `main`).

## 21/11/2026 (nuit) — Google + IA (demande d'Ahmed : « que Google et les IA indexent nos sites »)
- État Search Console (21/11) : accueil « Crawled - currently not indexed » (dernière visite de Google le 12/10), prix-stika/ « Discovered » ;
  requêtes vues : « stika eau » (position ~8,6), « prix stika eau ».
- Accueil : titre « Prix de l'eau minérale en Tunisie : stika et bouteille, comparateur » (+ clé de `ACCUEIL` de tools/langues.py),
  description avec « eau minérale » ; JSON-LD WebSite (FR et AR, `_jsonld_accueil_ar`) avec l'éditeur `Organization` Clicvia (sameAs page
  Facebook) ; réponses FAQ du JSON-LD SANS chiffres (avant : « 0,610 DT (Bargou, Marwa et Melliti) » figé depuis octobre, alors que la
  page montre les prix du jour par app.js). Règle : aucun prix écrit en dur dans le JSON-LD de l'accueil.
- `llms.txt` réécrit à la main SANS chiffre périmé (l'ancien, fait le 13/10 par l'outil commun `outils visibilite/llms.py`, citait les prix
  du 23/10 et « Commandez votre eau et faites-vous livrer » alors que la commande est fermée). Si l'outil commun est relancé, relire ce fichier.
- « Comment fonctionne le site ? » (FR + AR) : ligne « Publié par Clicvia… pour nous écrire : Votre avis » (rubrique « Site indépendant »).

## Update workflow du 22/11/2026 (session en ligne)
- Visibilité (Ahmed : « mes sites ne sont pas beaucoup vus ») : 5 aides ont mis éditeur Clicvia + llms.txt sans chiffre sur 12 sites,
  année automatique sur Code de la route, tableau des prix sur Mon agent, « Classement Google » dans le tableau de bord (relevé figé du
  21/11 tant que le secret `GSC_CLE` n'existe pas : à créer par Ahmed sur le PC). VIS.1 jour 1 fait par Ahmed le 22/11.
- Réponse donnée : PAS de robot qui visite nos sites (Google ne classe pas selon les visites, fausses visites = risque + GoatCounter faussé).
- `outils visibilite/llms.py` (projets-ahmed) ne réécrit plus le llms.txt de ce site (liste `ECRITS_A_LA_MAIN`, `--forcer`).

## Update workflow du 24/11/2026 (session en ligne)
- Problème vu par Ahmed : la session (ouverte sur ce seul dépôt) a donné « dernier update workflow : 22/11 » alors qu'il y en avait deux
  le 24/11 dans projets-ahmed. Réparé : rubrique « EN TOUT PREMIER » en tête de ce fichier ET des 41 dépôts Clicvia (CLAUDE.md créé dans
  les 15 qui n'en avaient pas) ; règle commune § 68 et procédure « nouveau site » (projets-ahmed). Rien de changé sur le site.
- Effet de bord réparé le jour même : le déploiement de `prix-eau-tunisie` (redirection) a échoué sur l'envoi du CLAUDE.md (paquet
  « github-pages » introuvable, panne passagère de GitHub) -> relancé.

## Update workflow du 25/11/2026 (session en ligne)
- **25/11/2026** : rien de changé sur ce site (pas de Pass). Ailleurs : e-mail automatique de confirmation aux clients des Pass (Resend, Worker
  api-email.clicvia.com) en service sur les 8 sites à Pass ; leur parcours d'achat est devenu UN module commun (`outils communs/pass-commun/` de
  projets-ahmed, règle commune § 70.8) : si ce site a un jour un Pass, il prend ce module.
  Week-end du 28-29/11 (liste `memoire claude/a-faire-weekend-28-29-novembre.md` de projets-ahmed) : pour ce site, bilan de l'essai silencieux
  de Glovo (robot `essai-glovo.yml`) puis décision d'Ahmed sur l'affichage de Monoprix / Aziza.
  Soir du 25/11 : nouvelle règle commune § 71 (encadrés liés au contenu vers la page d'achat, clics comptés dans GoatCounter, pas de gratuité) et
  procédure « nouveau site » point 7 (projets-ahmed). Ce site n'a pas de Pass : à appliquer s'il en a un un jour. Rien de changé sur le site.

## 25/11/2026 — plan Google (chute d'octobre, fiche `memoire claude/chute-google-octobre-2026.md` de projets-ahmed)
- **B.2 lastmod honnête** : `tools/lastmod.py` (appelé par build_pages.py) : date d'une page = dernier VRAI changement (empreinte du HTML sans
  dates ni ?v=, mémoire `data/lastmod.json`, page inconnue = date retrouvée dans git) ; les rapports du mois gardent la date de leurs chiffres.
- **B.1 pages maigres** : une marque SANS aucun prix NI composition (`maigre()` de build_pages.py ; aujourd'hui : Rayan) = page en ligne mais
  `noindex, follow` et hors du plan du site ; elle revient seule dès qu'un prix ou une composition apparaît. Jamais de noindex sur l'accueil,
  guides, magasins, a-propos, rapports. Plan du site : 91 -> 89 adresses.
- **B.3** : bloc visible « Prix de l'eau en Tunisie : l'essentiel » (3 questions, AUCUN prix écrit) avant « Évolution des prix », traduit dans `ACCUEIL`.
- Tests (test_site.mjs, vérifiés par sabotage) : dates pas toutes du jour, date = data/lastmod.json, aucune page noindex dans le plan, accueil
  jamais noindex, règle des pages maigres, lastmod.py avec données inventées. À savoir : la FAQ repliée garde des prix d'exemple (remplacés par
  app.js) et une réponse « commande sur WhatsApp » alors que la commande est fermée (à corriger avec l'accord d'Ahmed).
- **25/11/2026 (soir, update workflow)** : plan Google B.1-B.3 fait ici (voir ci-dessus) et en cours sur les autres sites publics ; **B.4 ABANDONNÉ par Ahmed : ne jamais proposer de contacter d'autres sites (médias, associations, annuaires) pour des liens** (« ils vont demander de l'argent »).
- **25/11/2026 (fin, update workflow)** : plan Google B.1-B.3 FAIT ici et sur 13 autres sites publics (annuaires après le 01/12). Au week-end du 28-29/11 : audit des Pass (PASS.3, projets-ahmed) — ce site n'a pas de Pass. Rien d'autre de changé ici.
- **25/11/2026 (fin de session)** : tout est envoyé et en ligne (aussi les autres sites). Pour reprendre sur le PC : `git checkout main` puis `git pull` ici et dans projets-ahmed.

## 29/11/2026 — une page = une seule langue, y compris les textes CACHÉS (règle commune § 73, « corrige maintenant » d'Ahmed)
- `video/` (une seule adresse, page française) avait <title> et og:title « Vidéo de présentation · الفيديو التقديمي » : titre français seul dans
  `tools/page_video.json` (la page vidéo n'a pas de changement de langue sur place : son texte caché suit sa langue, le français) ; refaite par build_pages.py.
- Test `§ 73` de tools/test_site.mjs : sur TOUTES les pages construites (accueil, ar/, marques, guides, magasins, rapports, a-propos, video/), <title>,
  alt, aria-label, title, placeholder et meta : page non arabe sans lettre arabe (hors lang="ar" et bouton de langue), page arabe sans phrase française ;
  vérifié par sabotage. Aucun ?v= changé (ni style.css, ni app.js, ni protection.js touchés).

## 05/12/2026 — idées du matin 3, 6, 7, 9, 12 (« fais tout ce que tu peux » d'Ahmed)
- **Prix maximum officiels** (idée 3) : ligne `p.prix-max` sous le classement de l'accueil (0,5 L 0,600 · 1 L 0,800 · 1,5 L 0,850 · 2 L 0,950 DT,
  « fixé par l'État depuis le 19/08/2026 » ; source = presse, aucun texte officiel trouvé), traduite dans `ACCUEIL` de tools/langues.py.
- **Courbe de la stika** (idée 12) : `courbe_stika()` / `points_stika()` de tools/build_pages.py, SVG écrit dans chaque page marque (FR + ar/,
  aucun script : CSP), 30 derniers jours de data/historique.json (`parMarque` × 6), seulement dès 3 jours de prix ; title / aria-label dans la langue.
- **Essai Glovo** (idées 6, 7, 9) : Monoprix Sfax, Monoprix Sousse et Aziza Tunis ajoutés à `MAGASINS` de tools/essai_glovo.py ; `etat_page()` :
  « sans_catalogue » (page sans rayon ni tuile = magasin fermé sur Glovo ce jour) noté à part, jamais rouge ; panne = injoignable ou format changé.
- Tests : test_site.mjs (prix maximum FR + AR, courbe = un point par jour, rien sous 3 jours ; FONCTIONS 40), test_pannes.py (29 : essai Glovo).
  Versions 20261205a (style.css, app.js, protection.js, CSS_V).

## 05/12/2026 — DESIGN.1 (§ 77 : amélioration de voiture.clicvia.com faite sur tous les sites)
- Bloc « DESIGN.1 » de fin de style.css : en-tête au téléphone, le lien du titre ne passe plus sous les boutons « ع » / Partager (marge de 88 px
  au lieu d'un remplissage, aussi en arabe) ; carte « La moins chère » : bouton Partager SOUS le lien de la carte (même carte verte, il était posé
  dessus) ; liens du pied à 44 px ; nom des marques (23 px) et « Signaler un prix vu en magasin » (19 px) à 24 px au moins sans faire bouger la
  page ; texte des sources du pied = `<p class="pied-sources" id="foot">` (liens dans le texte). Test « DESIGN.1 » de tools/test_site.mjs (vérifié
  par sabotage). Contrôle `audit_accueils.mjs` (projets-ahmed) : 0 défaut (accueil FR, ar/, page marque ; 390 et 1280 px). Versions 20261205b.

## 06/12/2026 — messages Telegram MUETS (règle commune § 78, Ahmed : « ne pas déranger les visiteurs avec les alarmes »)
- Tout message d'un robot vers le canal / groupe Telegram part avec `disable_notification` (le message arrive sans sonnerie) ; test qui le vérifie (tools/test_pannes.py).

## 07/12/2026 — Aziza rouge depuis le 05/12 : magasin de Gabès FERMÉ sur Glovo le matin (réparé)
- Le robot des prix passe vers 8h-9h à Tunis (GitHub le lance en retard) : la page Glovo d'Aziza Gabès n'a alors AUCUN produit (magasin fermé) ;
  le soir (essai_glovo, 18h50) elle en a 7-8. Désormais `essai_glovo.py` garde les tuiles d'Aziza Gabès (avec rupture) dans `tools/essai/aziza-soir.json`
  (enregistré par essai-glovo.yml) et `aziza()` de collect_prices.py les reprend si la page du matin est vide ET si elles ont au plus 1 jour
  (`tuiles_aziza_du_soir()`), sinon échec comme avant. Test 17f de test_pannes.py (31 scénarios).

## 10/12/2026 — LANGUES.LIENS (Bing montrait la page d'une langue aux recherches de l'autre, vu sur Documents)
- Manquait : `<meta http-equiv="content-language">`, titre de l'accueil > 60, descriptions > 155 (accueil, marques), plan du site sans `xhtml:link`.
- Réparé dans le générateur : `tools/langues.py` (`finir()` ajoute content-language = `<html lang>`, `titre_court()` ≤ 60 / 70 en arabe sans « … »,
  `desc_courte()` ≤ 155 ; le bouton de langue porte `rel="alternate"`), `build_guides.py` (mêmes fonctions), `build_pages.py` (descriptions des marques
  plus courtes ; plan avec `xmlns:xhtml` et xhtml:link fr / ar / x-default = adresses du `<head>`), `index.html` + `ACCUEIL` (titre et description courts).
- Test qui bloque (vérifié par sabotage) : 2 contrôles « LANGUES.LIENS » de `tools/test_site.mjs` ; contrôle en ligne : `outils visibilite/liens_langues.py prix-eau`.

## 17/12/2026 — design system commun clicvia-ds (règle § 91, lot 4, accord d'Ahmed « continue avec les lots 2 à 5 »)
- Module copié dans `assets/clicvia-ds/` par `python "outils communs/design-system/synchroniser.py" --site eaux` (projets-ahmed ; jamais modifié ici).
  `<html class="ds">` (index.html, gabarits de build_guides.py / build_pages.py, `finir()` et `page_unique()` de tools/langues.py), `<link>` du module
  AVANT style.css (même ?v= = `CSS_V`, 20261217a), Google Fonts retiré partout (pages + CSP `font-src 'self'`) : plus de Bricolage Grotesque
  (titres en Figtree 800), plus de Noto Sans Arabic : la page arabe précharge Noto Kufi Arabic du module (`finir()`, avant `POLICE_AR`).
- style.css : polices = `var(--ds-police)` / `var(--ds-police-ar)`, arrondis et ombre = jetons, `--p` = `--accent` (couleur inchangée) ; verset et
  hadiths en Amiri Quran HÉBERGÉE (`assets/fonts/amiri-quran-arabic.woff2`, OFL ; règle `.ds .verset-ligne…` car `.ds [lang="ar"]` du module
  donnerait sinon la police arabe ordinaire). Pied signé Clicvia (`.ds-signature`, index.html + `pied()` ; version arabe dans `ACCUEIL`).
- En-tête du téléphone moins haut (186 -> ~155 px : ligne « Mis à jour… » sur une ligne, marges) ; 7 émojis de l'accueil -> icônes Lucide en SVG
  (`.ds-ic`, mêmes remplacements dans `ACCUEIL` de tools/langues.py) ; photos des bouteilles trop grandes (PNG 728 px) réduites à 360 px
  (1,6 Mo -> 113 Ko ; elles restent nommées .jpg, format WebP/PNG reconnu par les navigateurs).
- Test « clicvia-ds (§ 91) » de tools/test_site.mjs ; l'ancien test « CSP : Google Fonts autorisées » est inversé.

## 22/12/2026 — MONOPRIX REVENU, 4e enseigne, via Glovo (idée 53, « fais » d'Ahmed)
- `monoprix()` de collect_prices.py : magasin de **Sfax** en direct, sinon relevé du soir de Sfax (`tools/essai/monoprix-sfax-soir.json`, écrit par
  essai_glovo.py, `SOIR`, 1 jour au plus), sinon **Tunis** en direct ; il faut au moins 3 eaux en stock. Le magasin vraiment lu est dans `via.Monoprix.lieu`
  de data/eaux.json : la mention sous le prix (app.js) et la phrase de `prix-eau-monoprix/` (`phrase_glovo()` de build_guides.py) le suivent ; Monoprix en
  panne = anciens prix gardés avec LEUR mention. Jamais « non disponible » (un seul magasin). Sousse non utilisé (3 eaux depuis le 16/12).
- La décision du 23/10 (site autonome) est respectée : GitHub lit seul Glovo ; courses.monoprix.tn reste bloqué, jamais contourné. Otrity reste RETIRÉ.
- Logo officiel (envoyé par Ahmed le 06/10, repris de l'historique git) `assets/logos/monoprix.png`, `mot: true`. Page `prix-eau-monoprix/` (+ ar/) dans
  `MAGASINS` (plus dans `RETIRES`, plus de noindex, de retour dans le plan du site). Versions 20261224a (style.css, app.js, protection.js, CSS_V).
- Tests : bloc Monoprix + FONCTIONS de test_site.mjs, scénarios 18 à 18c de test_pannes.py, test_disponibilite.py.
- **PIÈGE** : `tools/build_history.py` a besoin de TOUT l'historique git : dans une session en ligne (copie partielle), faire `git fetch --unshallow` AVANT,
  sinon `data/historique.json` perd les anciens mois.
- **24/12/2026 — cloche d'alerte (§ 19, Ahmed : « la cloche de l'alerte doit bouger, dans tous les sites »)** : la cloche secoue EN CONTINU (`cloche-secoue`, 2,6 s, sans fin ; immobile seulement avec « réduire les animations ») ; test qui bloque dans tools/test_site.mjs.

## 25/12/2026 — 2 magasins Géant + écart de prix « selon le magasin » (idées 61 et 62, « fais les deux » d'Ahmed)
- **Géant** : `GEANT_MAGASINS` de collect_prices.py = Tunis City (PRINCIPAL : illisible = Géant en panne, comme avant) + Bourgo Mall (Djerba ;
  illisible ou vide = ignoré ce jour-là). Prix = celui de Tunis City, sinon celui de Djerba ; `magasins` [N, 2] -> « dans 1 magasin sur 2 » ;
  `par_mag` = prix de chaque magasin. Ajouter un magasin = son code dans `GEANT_MAGASINS` (Azur City lisible ; Géant Sfax : rayon vide le 25/12)
  + la phrase de la page a-propos.
- **Écart de prix** : « de 0,630 à 0,670 DT selon le magasin » sous le prix quand il change dans la même enseigne (`par_mag`) : `fourchette()`
  d'app.js (accueil, suit Stika / Bouteille, rien si « Mon Carrefour » est choisi) et `fourchette()` de build_guides.py (pages magasins et marques,
  FR + AR) : MÊME calcul, à changer ensemble. Plus du double entre deux magasins = erreur probable, rien d'affiché.
- Tests : test_disponibilite.py (2 magasins, Djerba en panne / vide, Tunis City en panne), test_site.mjs (écart affiché, FONCTIONS). Versions 20261225a
  (index.html, CSS_V).

## 31/12/2026 — page `fournisseurs/` (+ `ar/`) : fournisseurs d'eau les plus proches (accord d'Ahmed)
- Le client donne sa position (GPS ou quartier), voit les 5 plus proches et APPELLE lui-même. Barre sur l'accueil, lien dans les pieds de page.
- La liste est PRIVÉE : servie 5 par 5 (10 au plus, 40 km) par https://proches.clicvia.com, jamais dans ce dépôt public (test_site.mjs le vérifie).
- `assets/plateforme/` est FABRIQUÉ par `synchroniser_formulaire.py` de projets-ahmed (§ 99.26-28) : ne jamais le modifier ici. Page : `page_fournisseurs()` de tools/build_guides.py.

## 31/12/2026 — idées 76 et 77 (« fais » d'Ahmed)
- **Bilan de fin d'année** `rapports/2026/` (+ `ar/`) : stika médiane de chaque mois par marque, tirée de `data/rapports.json` (`bilan()` et `page_bilan()` de
  tools/build_rapports.py ; écrit tout seul dès que décembre a un rapport, donc aussi en 2027). La période annoncée est la VRAIE (relevés depuis le 25/09/2026) ;
  mois de moins de 15 jours signalé « * » ; avertissement : un écart peut venir d'un magasin ajouté ou en rupture (`MAGASINS_ANNEE`, à compléter chaque année).
  `data-rapport-nom` du bouton Partager (protection.js). Tests : test_rapports.py, test_site.mjs. Versions 20261231b.
  Le robot Facebook du portail ne publie que `rapports/AAAA-MM/` : le bilan n'est pas publié tout seul.
- **Aziza Mahdia** : essai silencieux (`aziza-mahdia` de tools/essai_glovo.py). **Bilan le 07/01/2027** : s'il a des eaux chaque jour, le lire en plus de Gabès
  (Aziza n'a pas le même prix partout : Melliti 1,5 L 0,660 à Mahdia, 0,680 à Gabès). La recherche du matin donne le résultat à Ahmed ce jour-là.

## 01/01/2027 — idée 78 (accord d'Ahmed)
- **Medina Market Tunis** (supérette sur Glovo) : essai silencieux (`medina-market-tunis` de tools/essai_glovo.py), rien sur le site. **Bilan le 08/01/2027** :
  ses prix bougent-ils, surtout Aziz et Bargou 1,5 L (aucun prix sur le site) ? La recherche du matin donne le résultat à Ahmed ce jour-là (suite possible : idée 79).

## 01/01/2027 — visites de l'accueil comptées sans le préfixe du site (GoatCounter)
- Depuis les scripts en `defer` de l'accueil, count.js (`async`) pouvait partir AVANT protection.js : « / » au lieu de « /prix-eaux-tunisie/ ». L'adresse comptée est maintenant écrite dans la
  balise du compteur (`data-goatcounter-settings`, posé par `compteur()` de tools/langues.py d'après le canonical de chaque page ; ignoré par l'empreinte de tools/lastmod.py). Ne pas mettre
  count.js en `defer` : un compteur lent retarderait la page. Test « statistiques GoatCounter » de test_site.mjs (adresse de chaque page).

## 02/01/2027 — idées 71, 75, 80, 81 (« fais tout » d'Ahmed)
- **Géant Azur City** (Ben Arous) = 3e magasin de `GEANT_MAGASINS` (collect_prices.py) ; Tunis City reste le PRINCIPAL ; « dans N magasins sur 3 ».
- **« Où Carrefour est moins cher »** (`#moins-cher-ou` de `prix-eau-carrefour/` + ar/) : `moins_cher_ou()` de build_guides.py, 6 eaux au plus, d'après `par_mag` ;
  ville ou quartier = `LIEUX_CARREFOUR` (nouveau magasin : à compléter, sinon son nom) ; « (certains magasins) » si tous ceux de la ville n'ont pas ce prix ;
  rien si aucun écart. Tests : test_disponibilite.py, FONCTIONS de test_site.mjs.
- **MG Maxi : NON ajouté** (1 eau par jour) ; essai silencieux jusqu'au 31/01/2027, n'en reparler le matin que s'il tient 7 jours de suite à 3 eaux ou plus.
- `tester-source.yml` : 404 ou pas de réponse = un seul nouvel essai avec « www. » (jamais après un refus 403 / 429).

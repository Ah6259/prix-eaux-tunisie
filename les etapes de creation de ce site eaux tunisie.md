# Guide : créer et publier un site web (recette réutilisable)

Les étapes exactes suivies pour « Prix des Eaux de Tunisie », généralisées
pour créer n'importe quel autre site.

## Phase 1 — Le contenu

1. **Définir l'idée** : quel problème le site résout-il, pour qui ?
   (ex. : comparer les prix de l'eau pour les Tunisiens)
2. **Collecter les données** : à la main, ou avec des scripts Python qui
   extraient les infos de sites existants (scraping), images comprises
3. **Organiser les données** dans un fichier JSON propre (`data/…`)

## Phase 2 — La page web

4. **Créer `index.html`** : HTML pour la structure, CSS pour le style,
   JavaScript pour l'interactivité (recherche, filtres, tri…).
   Un seul fichier suffit, pas besoin de framework compliqué
5. **Tester en local** : double-clic sur `index.html` → vérifier dans le
   navigateur, sur PC et en largeur téléphone

## Phase 3 — Mise en ligne (gratuite, GitHub Pages)

6. **Créer un dépôt git** dans le dossier : `git init`, `git add -A`, `git commit`
7. **Compte GitHub** (github.com, gratuit) + installer GitHub CLI (`gh`)
   et se connecter : `gh auth login`
8. **Publier** : `gh repo create mon-site --public --source . --push`
9. **Activer GitHub Pages** (Settings → Pages → branche main, ou
   `gh api repos/USER/REPO/pages -X POST -f "source[branch]=main" -f "source[path]=/"`)
   → le site est public sur `https://USER.github.io/mon-site/`

## Phase 4 — Automatisation (si les données changent)

10. **Workflow GitHub Actions** (`.github/workflows/…yml`) : un robot qui
    tourne chaque jour sur les serveurs GitHub, relance les scripts de
    données et re-publie — même PC éteint. Gratuit

## Phase 5 — Finitions professionnelles

11. **Logo / favicon** : icônes 512/192/180/32 px + `manifest.webmanifest`
    → belle icône dans l'onglet et à l'installation sur téléphone
12. **Partage social** : balises Open Graph + image 1200×630 px
    → le lien partagé sur Facebook/WhatsApp affiche une belle carte

## Phase 6 — Visibilité et mesure

13. **Statistiques privées** : compte GoatCounter (gratuit) + une ligne de
    script invisible → voir ses visiteurs (pays, appareils, provenance)
    **Pour un nouveau site (leçon du 06/11/2026, Mon agent immobilier oublié)** : le même compteur pour tous les sites,
    mais un PRÉFIXE par site (`window.goatcounter.path`, dans un petit fichier .js chargé avant count.js), autoriser
    `gc.zgo.at` (scripts) et `<compte>.goatcounter.com` (envois) dans la CSP, et un test qui bloque la publication si
    le compteur manque. Vérifier dans le tableau de bord GoatCounter dès le premier jour que les visites arrivent.
14. **SEO sur la page** : titre riche en mots-clés, meta description,
    vrai texte visible (intro + section FAQ avec les questions que les gens
    tapent dans Google), données structurées JSON-LD (WebSite, FAQPage),
    balise canonical, attributs alt sur les images
15. **Google Search Console** : déclarer le site (balise de vérification),
    soumettre `sitemap.xml`, « Demander une indexation »
    → apparaît dans Google sous quelques jours
16. **Faire connaître (liens externes)** : partager dans les groupes Facebook
    ciblés, WhatsApp, Reddit… Chaque lien vers le site depuis un autre site
    (backlink) et chaque visite font monter le site dans Google
17. **Recueillir les avis des visiteurs** : un site statique n'a pas de serveur
    pour recevoir des messages — passer par un service de formulaire comme
    **Formspree** (gratuit jusqu'à 50 messages/mois) : créer un compte, créer
    un formulaire, mettre son adresse (`https://formspree.io/f/…`) dans
    l'attribut `action` d'un `<form>` sur le site. Les messages arrivent par
    email, l'adresse email reste invisible pour les visiteurs. Envoi en
    JavaScript (fetch + `Accept: application/json`) pour rester sur la page,
    et un champ caché « honeypot » (`_gotcha`) contre le spam

## Phase 7 — Faire revenir les visiteurs (alertes automatiques)

18. **Créer un canal Telegram public** (5 min, sur téléphone) : Discussions →
    bouton nouveau message (crayon ✏️, au-dessus de la barre du bas ou en haut
    à droite) → « Nouveau canal » → nom + description (avec le lien du site) →
    type **Public** + un lien `t.me/mon_canal` → ✔, puis encore ✔.
    **Vérifier** en ouvrant `https://t.me/mon_canal` dans un navigateur : on doit
    voir le nom du canal et « 1 subscriber ». Si on voit « If you have Telegram,
    you can contact @… », le canal n'est pas vraiment public (il est resté privé,
    ou le lien n'a pas été enregistré) → Modifier → Type de canal → Public
19. **Créer un robot Telegram** : ouvrir `https://t.me/BotFather` (badge bleu ✔)
    → Démarrer → `/newbot` → un nom → un identifiant finissant par `bot`
    → BotFather donne un **code secret (token)**. Ce code = mot de passe du
    canal : ne jamais le publier ni l'envoyer dans une discussion
20. **Faire du robot un administrateur du canal** avec le droit « Publier des
    messages ». Si la recherche « Ajouter un administrateur » ne trouve rien :
    ouvrir la fiche du robot → ⋮ → « Ajouter à un groupe ou un canal »
21. **Ranger le token dans le coffre-fort de GitHub** : dépôt → Settings →
    Secrets and variables → Actions → New repository secret
    (ex. `TELEGRAM_BOT_TOKEN`). Le workflow le lit avec
    `${{ secrets.TELEGRAM_BOT_TOKEN }}`, personne ne peut le voir
22. **Publier automatiquement** : dans le workflow quotidien, un script compare
    les données du jour à celles de la veille (`git show HEAD:data/…`) et, s'il
    y a du nouveau (ici : baisse de prix ≥ 1 %), envoie un message via
    `https://api.telegram.org/bot<TOKEN>/sendMessage` (chat_id = `@mon_canal`).
    Rien de nouveau → rien n'est publié (pas de messages inutiles). Le même
    résultat sert à un bandeau sur le site. Un petit workflow manuel « message
    de bienvenue » sert à tester le robot
23. **Mettre le lien du canal sur le site** et le partager avec le site
    (WhatsApp : la publication automatique n'y est pas gratuite — une « chaîne
    WhatsApp » ne peut être alimentée qu'à la main)

24. **Prix signalés par les visiteurs** : un bouton « Signaler un prix » sur chaque fiche ouvre
    un petit formulaire (marque, format, prix, magasin, ville, date) envoyé par email via
    un **Google Forms** (gratuit ; ses réponses vont dans un Google Sheets « publié sur le Web »
    en CSV, que le robot peut lire). Formspree ne convient pas : lire ses réponses par
    programme est payant. Trois fois par jour, un robot GitHub lit le tableau, **décide seul**
    (prix au litre plausible, écart aux prix connus, doublons = « confirmé »), publie le prix
    sur la fiche avec sa date pendant 30 jours — hors classement, contre les faux prix — et
    l'annonce sur le canal Telegram. Google Forms : questions « Réponse courte » (le contrôle
    se fait côté robot), ne pas collecter les e-mails, « Publier » avec accès « toute personne
    disposant du lien ». Couvre les magasins sans site internet ou qui bloquent les robots

25. **Rendre le site autonome pour des années** : limiter la durée de vie des prix d'une
    source en panne (7 jours), détecter les données incohérentes, avertir le visiteur en
    comparant la date des prix à SA date du jour (fonctionne même si les robots s'arrêtent),
    un robot « battement de cœur » mensuel (GitHub met en pause les tâches d'un dépôt inactif
    60 jours), un simulateur de pannes qui rejoue tous les scénarios, un script de
    réinstallation pour un nouveau PC, et un successeur désigné (GitHub, Telegram, Google)

26. **Trouver des fournisseurs dans le registre officiel** : le Registre National des Entreprises
    (registre-entreprises.tn) permet de chercher par **activité** (ex. « المياه المعدنية بالجملة »,
    « commerce de gros de boissons ») : nom, adresse, forme juridique, état (actif/radié), dépôt des
    états financiers. Pas de téléphone ni de chiffre d'affaires (e-bilan payant). Classer ensuite par
    gouvernorat et noter la fiabilité (société > commerçant, états financiers déposés…)
27. **Garder secrète sa liste de fournisseurs** : un **dépôt GitHub privé** (gratuit) séparé du site
    public, pour la sauvegarder en ligne et y faire tourner ses robots sans que personne ne la voie
28. **Téléphones automatiques avec Google Maps (API « Places (New) »)** : projet Google Cloud, facturation
    (en Tunisie : **prépaiement de 30 $** crédité sous 24 h), activer « Places API (New) », créer une
    clé **restreinte à cette seule API**, la ranger dans les **secrets GitHub** (ne jamais la coller
    ailleurs — sinon la supprimer et en créer une nouvelle), mettre un **plafond de requêtes/jour** et
    un budget d'alerte. Le robot limite le nombre de recherches et garde un cache

29. **Vote des visiteurs** (« mon eau préférée ») sans serveur : le vote part dans le même Google Forms
    avec un marqueur (format = VOTE) et un jeton anonyme gardé dans le navigateur ; le robot compte un
    vote par jeton (le plus récent) et publie le classement. Vote indicatif (non infalsifiable)
30. **Fenêtres (pop-up)** plutôt que sections dépliables pour les contenus secondaires (gagnant, hadith,
    signalement) : la page reste courte et les prix arrivent plus vite
31. **Protéger son travail** : fichier LICENSE « tous droits réservés » + mention © en bas du site ;
    l'historique git prouve l'antériorité. Pour cacher aussi le code : dépôt privé (GitHub Pro payant)
    ou hébergement Cloudflare Pages (gratuit) — le contenu affiché reste toujours téléchargeable

32. **Visibilité** : savoir d'où viennent les visiteurs (GoatCounter : ici 50 % Google, 50 % Instagram) ;
    bouton « Partager sur WhatsApp » avec un message tout prêt ; pages « guides » qui répondent aux
    questions tapées dans Google (prix de la stika aujourd'hui, quelle eau choisir), régénérées chaque nuit ;
    le prix dans le titre des pages (donne envie de cliquer) ; quelques phrases en arabe pour les
    recherches en arabe ; une image Instagram fabriquée automatiquement chaque semaine (Chrome
    « headless » photographie une page HTML) et envoyée sur Telegram pour être repostée
33. **Dire clairement ce qu'est le site dès le premier écran** (retour des visiteurs) : ce qu'on fait,
    d'où viennent les prix, qu'ils sont indicatifs, et ce qui arrive bientôt (commande)
34. **Un menu du haut le plus mince possible sur téléphone** : la barre qui reste fixée en haut
    prend de la place à chaque écran. Les filtres (Stika/Bouteille, type d'eau, format) sont devenus
    **3 boutons sur une seule ligne** ; chacun ouvre un petit panneau, et le bouton affiche le choix
    en cours (« Bouteille », « Minérale », « 1,5 L »). Le tri, moins utilisé, est descendu au-dessus
    de la liste. Même idée pour la carte « la moins chère » : un **petit bouton « Partager »** (flèche)
    sous le prix plutôt qu'un gros bouton, et un texte court (« Stika (6 × 1,5 L) – Géant »)

## 05/10/2026 — Installation complète sur le téléphone (service worker)
- `sw.js` à la racine (portée `/prix-eaux-tunisie/`), enregistré par `protection.js` (chargé par toutes les pages ; https seulement).
- Stratégie prudente : **réseau d'abord** pour les pages et les prix (jamais de vieux prix quand Internet marche ; cache seulement
  hors connexion, sinon page « Hors connexion » FR + AR) ; fichiers `?v=` : cache puis mise à jour en arrière-plan.
- Jamais en cache : envois (non-GET), autres sites (Google Forms, GoatCounter…), autres sites d'Ahmed sur la même adresse.
- Manifeste, icône iPhone et meta `apple-mobile-web-app-capable` / `-title` sur toutes les pages (gabarits compris).
- Test `node tools/test_sw.mjs` (faux navigateur) + nouveau robot `tests.yml` à chaque push ; sabotage vérifié.
- Vieille version bloquée sur un téléphone : changer `CACHE_VERSION` dans `sw.js`.

## 07-08/10/2026 — Travailler depuis le téléphone ET l'ordinateur sans conflit
- Tout le travail hors sites est maintenant sur GitHub, dans un dépôt PRIVÉ (`projets-ahmed`) : rien n'est perdu si le PC tombe
  en panne, et une session sur le téléphone voit les mêmes fichiers.
- Règle : **récupérer (git pull) → modifier → renvoyer (git push)**, sur le PC comme sur le téléphone.
- Les routines Claude dans le cloud doivent avoir leurs dépôts dans leurs SOURCES, être testées une fois tout de suite, et
  être surveillées sur ce qu'elles ENREGISTRENT (la vérification du matin le contrôle).

## Pièges rencontrés et leçons (à réutiliser)

- **Une routine « réussie » peut n'avoir rien enregistré** (04-08/10) : vérifier ses commits, pas seulement son statut.
- **Recopier un fichier depuis le PC peut effacer un travail fait depuis le téléphone** (07/10, moteur des annuaires) :
  toujours `git pull` avant ; le script de synchronisation refuse maintenant d'écraser.
- **Cache des téléphones** : après une mise à jour, un téléphone peut garder
  l'ancien `style.css` avec la nouvelle page → affichage cassé (ex. icône géante).
  Solution : charger `style.css?v=NUMERO` et `app.js?v=NUMERO` et **changer le
  numéro à chaque modification** ; donner `width`/`height` aux icônes SVG
- **Horaires des robots GitHub** : les heures rondes (0h00, 9h30) sont retardées
  de plusieurs heures → choisir une minute décalée (ex. 1h07). Toujours faire
  `git pull --rebase` avant `git push` dans le workflow (collision possible)
- **Sites .tn** : certificats SSL incomplets → prévoir un repli dans les scripts
- **Vérifier que chaque source est vivante** : un comparateur (barka.tn) donnait pour Aziza
  les prix de son ancienne boutique en ligne, fermée → prix périmés (stika affichée 3,540 DT,
  4,900 DT en magasin, signalé par un client). Contrôler que les liens des produits mènent à
  une boutique actuelle, et faire des vérifications en magasin de temps en temps ;
  au moindre doute, retirer l'enseigne plutôt qu'afficher un faux prix
- **Lire les journaux du robot** : quand une source échoue, le robot réaffiche les prix
  d'avant sans rien dire. Géant a ainsi échoué 3 jours (certificat) sans qu'on le voie
- **Sites qui bloquent les robots** : certains (Otrity) bloquent seulement les serveurs
  (GitHub) mais laissent passer un PC de particulier → relevé depuis son PC par une
  tâche planifiée Windows, qui envoie un fichier au robot (ignoré s'il a plus de 3 jours).
  D'autres (Monoprix, Jumia) exigent une vérification « humain » : on ne force pas,
  on demande l'autorisation ou on utilise des prix signalés
- **Un seul site** : ne pas créer deux dépôts pour le même projet. Si c'est
  arrivé, transformer le doublon en **redirection** (sans `noindex`) pour que
  Google transfère le référencement vers le bon site
- **Sessions Claude sur téléphone** : elles travaillent sur des branches
  `claude/…` → fusionner dans `main`, sinon rien n'apparaît en ligne
- **Nom de domaine** : inutile au début (GitHub Pages est gratuit) ; l'acheter
  seulement quand il rapporte (premier annonceur). Migration possible plus tard
  sans perte, avec des redirections page par page
- **Premier canal de trafic qui marche** : un partage Instagram (10 → 100 visites
  par jour). Google prend plus de temps
- **Toujours vérifier sur son propre téléphone** et envoyer une capture d'écran
  en cas de doute : c'est comme ça qu'on repère les problèmes réels
- **Toujours demander avant d'installer un logiciel** sur le PC
- **Les Tunisiens écrivent souvent les prix en millimes** (« 3900 » = 3,900 DT) : le robot doit le
  comprendre, sinon il rejette de vrais signalements
- **Facebook** bloque toute lecture automatique, même des pages publiques : trouver les pages par
  la recherche web, puis copier soi-même la partie « À propos ». Ne jamais utiliser sa session
- **Excel ouvert = fichier verrouillé** : fermer Excel avant qu'un programme le modifie
- **Pénurie d'eau (été 2026)** : ne pas stocker pour revendre (saisies pour spéculation)

## Les outils utilisés (tous gratuits)

| Outil | Rôle |
|---|---|
| Python | scripts de collecte de données |
| HTML/CSS/JavaScript | la page elle-même |
| git + GitHub | historique du code et hébergement |
| GitHub Pages | serveur public gratuit |
| GitHub Actions | automatisation quotidienne |
| GoatCounter | statistiques de visite privées |
| Google Search Console | référencement Google |
| Formspree | formulaire d'avis / contact (messages reçus par email) |
| Telegram (canal + robot BotFather) | alertes automatiques aux abonnés |
| GitHub Secrets | coffre-fort pour les codes secrets (tokens) |

- **Coran et hadith sur l'eau (04/10/2026)** : la barre du hadith devient « الماء في القرآن الكريم والحديث النبوي » ;
  le bouton « اقرأ » ouvre une fenêtre avec d'abord des versets du Coran sur l'eau (sourate et numéro du verset),
  puis des paroles du Prophète ﷺ (avec leur source). Toujours vérifier le texte arabe et la référence avant d'en ajouter.
- **Vraie photo dans le bandeau (05/10/2026)** : photo libre de droits trouvée sur Wikimedia Commons (API publique),
  licence vérifiée sur sa page (CC0), preuve sauvegardée (HTML, métadonnées, empreintes sha256, copie Internet Archive)
  dans `preuves conditions d'utilisation/` (jamais publié). Recadrage + compression + léger flou avec Python Pillow
  (≤ 150 Ko), placée derrière le texte avec un dégradé bleu pour rester lisible ; crédit affiché. Nouvelle image d'aperçu
  `og-image-v3.png` faite avec Chrome sans écran à partir d'une page HTML temporaire.
- **Protection contre les robots d'IA et la copie (05/10/2026)** : robots.txt (robots d'IA interdits, Google permis),
  meta noai, Content-Security-Policy, `protection.js` (anti clic droit sur les photos, source ajoutée au texte copié,
  anti-iframe). Le test `tools/test_site.mjs` vérifie tout, et un sabotage volontaire d'une copie le fait bien sonner.
- **Photo du bandeau rendue nette (05/10/2026)** : retour d'Ahmed « l'image n'est pas claire ». Une photo floue sous un
  dégradé ne sert à rien : on prend une vraie photo prise en Tunisie (bouteilles de marques tunisiennes, domaine public),
  on découpe les étiquettes avec Pillow pour en faire une bande fine, posée AU-DESSUS du texte (rien par-dessus).
  Vérifier sur captures 340/390 px que la réponse principale ne descend pas (resserrer un peu le texte si besoin).
  Nouvelle image d'aperçu `og-image-v4.png`.
- **Empêcher Chrome de traduire le site (05/10/2026)** : une page FR + AR trompe Chrome, qui proposait l'anglais.
  `translate="no"` sur `<html>` et `<meta name="google" content="notranslate">` sur toutes les pages ; vérifié par le test.
- **Photo du bandeau NEUTRE, sans marque (05/10/2026)** : retour d'Ahmed « on voit 5 marques, les visiteurs vont croire
  que c'est de la publicité ». Règle : la photo d'un comparateur ne montre **aucune marque ni logo lisible**, ni visage.
  Recherche sur Wikimedia Commons (API, mots « water poured into glass »…), choix d'une photo nette d'eau versée d'une
  bouteille sans étiquette dans un verre (CC BY 2.0 : crédit obligatoire, « recadrée »), preuve de licence sauvegardée
  (HTML, PDF, métadonnées, SHA-256, Internet Archive). Bande 1440×173 + 720 px recadrée avec Pillow (fichiers `photo-neutre-*`,
  ~25 Ko), crédit déplacé en haut à droite pour ne pas cacher le verre. Captures 340/390 px avant/après : la carte
  « La moins chère » reste au même endroit. Nouvelle image d'aperçu `og-image-v6.jpg` (texte + photo neutre, 84 Ko),
  ajoutée aussi aux 35 pages marques (qui n'en avaient pas). Le test vérifie le nom `photo-neutre-*` et le crédit.
- **Gestionnaire « onerror » bloqué par la CSP (05/10/2026)** : depuis l'ajout de la Content-Security-Policy, un attribut
  `onerror="…"` écrit dans le HTML est refusé (erreur dans la console). Remplacé par un écouteur global
  `document.addEventListener("error", …, true)` ; le test refuse tout attribut `on…=` dans les pages et dans app.js.
- **Mise à jour générale (05/10/2026)** : voir la section « Mise à jour du 05/10/2026 » de CLAUDE.md. Pour un NOUVEAU
  site, suivre `_claude code project
ouveau site - procedure.md` (toutes les leçons du site de l'eau y sont).

- **05/10/2026 (soir)** : nouvelle icône goutte (même famille que les autres sites, logo d'en-tête compris) ; « comparateur gratuit » dans les titres Google. Envoyer les liens WhatsApp depuis le téléphone pour avoir la grande image.

## Pages par magasin pour Google (08/10/2026)
- Une page par recherche : « prix eau Carrefour », « prix eau Géant »… → `build_guides.py` (`page_magasin`) fabrique chaque nuit `prix-eau-<magasin>/` avec les prix du jour, comparés aux autres magasins, et les ajoute au sitemap et aux pieds de page.

## Économiser les minutes des robots GitHub (10/10/2026)
- Mesurer d'abord : liste des lancements de chaque robot sur 7 jours (durée arrondie à la minute supérieure), × 30/7.
  Les dépôts publics ne comptent pas ; les dépôts privés ont 2 000 min/mois gratuites.
- Un robot ne doit commiter que si le contenu change vraiment : comparer l'ancien fichier au nouveau en ignorant la date « maj »
  (`ecrire_si_change` dans `tools/signalements.py`, testé dans `tools/test_signalements.py`).
- `tests.yml` : `paths-ignore: ["**.md"]` (pas de tests pour une simple note) + `concurrency … cancel-in-progress: true`
  (un nouvel envoi annule l'ancien). Un changement commun à plusieurs sites = un seul commit par dépôt.
- Rapport complet : `audit des robots 2026-10-10.md` dans le dépôt privé projets-ahmed.

## Passer un site sur son propre nom de domaine (10-11/10/2026)
1. Acheter le domaine chez Cloudflare (clicvia.com, environ 10 $/an, renouvellement automatique, nom caché du public).
2. Cloudflare → DNS → Add record : `CNAME`, Name = sous-domaine (ex. `prix-eau`), Target = `ah6259.github.io`, nuage GRIS (« DNS only »).
3. Dans le dépôt : fichier `CNAME` (une ligne : `prix-eau.clicvia.com`), remplacer partout l'ancienne adresse github.io
   (pages, plan du site, robots.txt, partages, robots, tests), `"id": "/"` dans le manifeste, service worker enregistré sur le
   dossier du site (`BASE_SITE`), GoatCounter qui garde l'ancien préfixe (`window.goatcounter.path`) ; tests verts, puis envoi.
4. Attendre le cadenas (quelques minutes à 1 h), puis cocher « Enforce HTTPS » dans Settings → Pages du dépôt.
5. L'ancienne adresse redirige seule (GitHub). Le site racine (portail) en DERNIER, sinon il entraîne les autres.
6. Google Search Console : propriété « Domaine » (Cloudflare ajoute la ligne TXT d'un clic), puis envoyer les plans du site.

## Leçons du 11/10/2026 (site immobilier, valables pour tous les sites)
- **Image de partage WhatsApp** : à chaque changement, NOUVEAU nom de fichier (`og-image-v2.jpg`…) ; modèle HTML 1200 × 630,
  capture Chromium sans écran DANS UN CADRE (iframe) puis `convert -crop 1200x630` (la capture directe coupe le bas), JPEG < 250 Ko.
- **Photos libres** : Wikimedia Commons refuse les requêtes directes des sessions Claude en ligne (« 429 ») → chercher avec WebFetch
  de l'API Commons, télécharger par `Special:FilePath/<fichier>?width=900`, citer auteur + licence sous l'image et au pied de page.
- **Vidéo de présentation** depuis une session en ligne : l'outil du PC (`videos (outil)/fabriquer.py`) marche avec
  `FFMPEG=/usr/bin/ffmpeg NAVIGATEUR=/opt/pw-browsers/chromium` et le site servi en local (`python -m http.server`), car Chromium
  refuse le certificat du proxy ; Pillow s'installe avec l'accord d'Ahmed.
- **Tests = garde-fou** : un test du site qui échoue bloque la publication du robot (vu le 11/10 avec un nouveau type d'annonce) :
  corriger le test ou le code, jamais forcer la publication.
- **Règle d'Ahmed : ne contacter personne** (brouillons seulement, c'est lui qui envoie).

## Leçons du 11/10/2026 (soir) — partage, photos qui bougent, en-tête
- **Petite vignette WhatsApp** alors que l'image est bonne (1200 × 630, < 250 Ko) : il manquait `og:url`. Chaque page porte
  `og:type`, `og:url` (= adresse canonique), `og:site_name`, `og:locale` ; puis nouveau nom d'image. Les anciens messages
  WhatsApp ne changent pas : renvoyer le lien pour vérifier.
- **Photos qui défilent** : rangée de photos → 2 visibles, défilement seul de droite à gauche ≈ 3 s/photo (copie `li.copie`
  + animation CSS, `direction:ltr` même en arabe) ; photo unique → diaporama en fondu toutes les 3 s, crédit sous chaque photo.
  Toujours : pause au toucher, arrêt si « réduire les animations », rien qui bouge sur ordinateur si tout tient à l'écran.
- **En-tête** : nom du site en 17 px sur téléphone (comme Points d'eau) ; texte d'accueil de 3 lignes au plus.
- **Donnée manquante un jour** (Hayet absente du relevé Otrity) : la marque garde sa dernière photo (`garder_anciennes_photos`).
- Toutes ces règles sont aussi dans `regles communes a tous les sites.md` § 14 (dépôt privé projets-ahmed) pour les prochains sites.

## Leçons du 13-14/10/2026 — une partie payante à partir des données d'un site
- **Idée d'Ahmed** : les 10 000 annonces de l'immobilier servent à calculer le rendement locatif → page gratuite (pour Google)
  + contenu payant (tableau complet, alertes « bonne affaire ») livré par le robot Telegram d'un dépôt PRIVÉ.
- **Comparer à pièces égales** (S+1, S+2…) quand la surface manque ; **au m²** sinon ; écarter les chiffres invraisemblables
  (un local à 23 % de rendement = fonds de commerce, pas les murs) et les zones de vacances (loyers meublés).
- **Toujours dire « prix demandés, chiffres indicatifs, pas un conseil financier »**.
- **Paiement sans PC** : code client (motif du transfert D17 / IZI) + bouton GitHub « activer-… » depuis le téléphone.
- **Plus de données sans nouvelle source** : lire la surface écrite dans les titres, lire d'abord les fiches des biens rares,
  inviter les professionnels à publier gratuitement.
- Un test qui vérifie « aucune promesse non tenue » doit savoir quelle partie est tenue par un AUTRE dépôt (le rappel du Pass).

## Leçons du 15/10/2026 — des chiffres sûrs avant tout (erreur « 120 DT la nuit »)
- **Comment l'erreur est arrivée** : une location à 120 DT la nuit (écrit seulement dans le texte) ; le robot ne lisait que le titre ;
  une règle de correction a supposé « 120 = 120 000 DT » ; ce faux prix est devenu une « bonne affaire » sur Telegram.
- **Règle** : on ne devine JAMAIS une valeur ni son unité. Contrôler chaque information (devise, loyer au mois, total ou au m², m²,
  pièces, étage, date) ; valeur pas sûre = mise de côté (« voir la source »), jamais utilisée dans un calcul ni une alerte.
- **Une seule porte d'entrée** des données sûres pour TOUTES les IA et tous les calculs, et un test qui bloque un nouveau module
  qui ne l'utilise pas ; des annonces « pièges » dans les tests vérifient que rien ne change.
- **Vieux prix** : plus de 6 mois depuis la 1re apparition = jamais utilisé (annonce republiée : garder la date de 1re apparition).
- **Mesurer avant de garder une règle** : un contrôle trop sévère (prix 4 fois loin du quartier) retirait de vrais prix et l'IA se
  trompait plus ; à 6 fois elle se trompe moins qu'avant (ventes 27,9 -> 26,0 %).
- Chaque erreur vue par Ahmed devient un test de régression.

## Leçons du 15/10/2026 (nuit) — une offre payante qui vaut son prix, et qui marche vraiment
- **Pourquoi payer si l'estimation est gratuite ?** (question d'Ahmed) : la partie payante doit donner ce que le gratuit ne donne pas
  et qui fait gagner du temps ou de l'argent : la valeur de chaque atout, un texte d'annonce prêt (FR + AR), une mise en avant,
  un suivi chaque semaine. Le gratuit reste gratuit.
- **Test croisé obligatoire** : un code payé était « empreinté » d'une façon par le robot (Python) et d'une autre par la page (JS) :
  le client aurait payé sans jamais rien voir. Tout calcul fait à deux endroits a maintenant un test avec la même valeur attendue
  des deux côtés.
- **Un jeton plutôt qu'un code** : ce qui part dans une feuille publique (mise en avant) est un jeton qui ne révèle pas le code payé.
- **Deux robots en même temps** : si l'enregistrement d'un robot échoue (« conflict »), ses données sont perdues pour ce passage :
  le relancer (vu avec Century 21).

## Étape : une image d'aperçu par article (18/10/2026)
- **Problème** : en partageant un « rapport du mois » sur Facebook, l'aperçu montrait l'image générale du site, pas l'article.
- **Solution** : le robot dessine une image 1200 × 630 pour chaque rapport (Pillow : `tools/apercus.py`, polices dans `tools/polices/`),
  avec le mois, le titre et le chiffre clé ; son nom change quand les chiffres changent (Facebook prend alors la nouvelle image).
- **Facebook garde les aperçus en mémoire** : un robot du portail (`facebook-rafraichir`) lui demande chaque matin de relire les pages.
  Un partage déjà fait garde l'ancienne image. À la main : outil « Débogueur de partage » de Facebook → « Récupérer à nouveau ».

## Étape : le visiteur simulé (18/10/2026)
- Un robot fait le visiteur avant les vrais visiteurs : il ouvre chaque page comme un téléphone (390 px), vérifie que rien ne dépasse
  de l'écran, qu'aucune image n'est cassée, qu'aucun lien interne n'est mort, qu'aucun « NaN » ne s'affiche, et lit les prix affichés.
- Lancer : `python3 tools/visiteur_simule.py` (aussi à chaque envoi sur GitHub). Scénarios propres au site : `tools/scenarios-visiteur.json`.
- Il a trouvé dès le 1er passage le tableau du rapport du mois trop large sur téléphone (corrigé).

## Étape : revérifier toutes les pages après une amélioration (18/10/2026)
- Quand un calcul change (prix le moins cher, rapport du mois…), relire TOUTES les pages qui l'affichent : elles doivent dire la même
  chose. Leçon de l'immobilier : une page « bonnes affaires » contredisait l'avis affiché sur l'annonce elle-même.

## Étape : ne jamais deviner un lieu (18/10/2026)
- Leçon de l'immobilier : « Tunis » seul rangeait 981 annonces au centre-ville. Un lieu vague n'est jamais précis ; une seule fonction
  vérifie les lieux de toutes les sources, et un robot de garde signale chaque jour une concentration anormale.

## Étape : une seule règle pour tous les filtres (18/10/2026)
- Leçon de l'immobilier : la recherche proposait « Pièces » pour un local commercial alors que la page Estimer les cachait. Une règle
  écrite une seule fois, appliquée par tous les formulaires ; un champ caché est vidé ; un test vérifie chaque formulaire.

## Étape : une ligne par élément au téléphone (18/10/2026)
- Chaque ligne d'une liste de résultats tient sur une ligne à 390 px (le texte secondaire se coupe par « … ») ; les messages sont
  courts et en pleine largeur. Mesurer dans un vrai navigateur (Chromium sans écran) avant de publier.

## Étape : une partie payante avec un code (règle du 18/10/2026)
- Si ce site a un jour un Pass : la case du code toujours visible, le code tapé remplace l'ancien, aucun texte faux (« essai gratuit »),
  encart court avec un bouton « Copier mon lien », et une ligne ajoutée dans `pass.json` du robot commun des Pass (projets-ahmed).
  Le robot vérifie aussi (P8) que la case du code est dans le HAUT de la page, ou qu'un lien en haut (« 🔑 J'ai déjà un code ») y mène.

## Étape : des listes de lieux justes (règle du 18/10/2026)
- Si ce site classe un jour par lieu (magasins par ville) : chaque « délégation » affichée vient de la liste officielle de La Poste ;
  un lieu est rattaché par un fait (même nom écrit autrement, ou position sur OpenStreetMap), jamais deviné ; un nom qui couvre
  plusieurs délégations (Djerba, Kairouan…) devient un groupe « toute l'île / toute la ville ».
- Test dans les deux sens (toutes les officielles présentes ET rien d'autre), dans TOUS les gouvernorats ; si une carte existe,
  elle va sur le lieu choisi et donne le même nombre que la liste.
- Un test qui compare nos données à elles-mêmes ne trouve rien : comparer aussi à une AUTRE source (ex. le rangement donné par le site
  d'origine). Paiement d'un Pass (si un jour) : motif = le code personnel, jamais le nom.

## Étape : une recherche qui comprend toutes les écritures (règle du 18/10/2026)
- Copier l'outil commun `son.js` (dépôt projets-ahmed, `outils communs/recherche-au-son/`) dans `assets/`, le charger avant le script
  de la page, et chercher avec `sonRecherche.cle()` (la liste) et `sonRecherche.trouve()` (ce que tape le visiteur) : « Maroua » trouve
  « Marwa ». Ne jamais modifier la copie : corriger l'outil commun puis recopier partout. Test : 3 paires d'écritures + « zzzzqqq » = 0.
- Carte (si un jour) : `.leaflet-container{isolation:isolate;z-index:0}` et menus au z-index 1000 ; la carte suit le lieu choisi.
- Carte avec plusieurs niveaux de zoom (si un jour) : à chaque niveau, les bulles comptent TOUT (ce qui n'a pas de position plus
  précise garde une bulle « reste ») ; test : le total est le même à chaque niveau.

## Étape : vérifier les espaces comme un œil (règle du 19/10/2026)
- Le visiteur simulé (`python3 tools/visiteur_simule.py`, copie identique de l'outil commun) signale deux éléments qui se touchent,
  un petit élément aux espaces inégaux, un bouton pris entre deux autres qui n'est pas centré. Rouge = corriger le CSS avant d'envoyer.
- Avant d'envoyer un changement d'en-tête, de recherche ou de boutons : capture agrandie (×2) de la zone, regardée.
- Chaque dépôt a son `CLAUDE.md` (mémoire lue automatiquement au début d'une session) : sans lui, une session démarre sans connaître
  les règles (cas du portail, corrigé le 19/10/2026).
- Le visiteur simulé regarde aussi les pages sur un écran d'ordinateur (1280 px) et signale deux blocs posés l'un sur l'autre (l'un est
  caché) : une page peut être parfaite sur téléphone et cassée sur PC (cas de l'immobilier, 19/10/2026).
- Pas de faux boutons : une case qui ressemble à un bouton (fond, bordure, chiffre) doit mener quelque part, sinon le visiteur clique pour rien.
- Après chaque envoi, regarder le résultat du robot « Tests » sur GitHub : un robot rouge non regardé peut le rester des jours
  (cas du site Mosquées, 18-19/10/2026 : une page fabriquée n'avait pas été enregistrée).
- Messages Telegram : une seule langue par message (celle choisie par la personne), écrits clairement ; un canal (message pour tous)
  a une langue choisie à l'avance.
- Un site qui reprend des informations d'autres sites revérifie régulièrement ses liens, n'affiche jamais une fiche vide, et passe
  au rouge (e-mail) si une source change sa présentation.
- Recherche par texte : le nom exact tapé passe avant les noms qui le contiennent, eux-mêmes avant les ressemblances « au son » ;
  un test tape le nom de CHAQUE élément de la liste (ici les 35 marques) et vérifie qu'il est proposé en premier.
- Phrases : un nombre ne se sépare jamais de son unité (DT, %, L, cl…) ni le « × » de « 6 × 1,5 L » : une seule fonction
  (`protection.js`, espace insécable dans tout le texte affiché) et un test ; seulement les phrases, pas les boutons ni les titres.
- Un robot compare ce que la source montre (produit, prix, photo) à ce que le site affiche, et passe au rouge (e-mail) si l'écart dépasse
  20 % : le problème est vu avant qu'un visiteur ne le trouve.
- Quand une limite empêche de faire une demande, la dire tout de suite avec les solutions possibles, et laisser le propriétaire choisir.
- Un robot en échec est le travail de l'assistant, pas du propriétaire : une tâche planifiée trouve les robots rouges, répare
  (3 essais au plus) et ne prévient le propriétaire que si elle n'y arrive pas ou si une décision humaine est nécessaire.
- Un test qui tire un cas au hasard dans les vraies données doit écarter les cas pièges connus, sinon il bloque un jour la publication à tort.
- Couper les e-mails d'échec de GitHub (Settings → Notifications → Actions → décocher « Email ») une fois que la tâche de réparation
  existe : sinon le propriétaire reçoit un e-mail pour chaque robot rouge, même ceux qui seront réparés seuls.
- Avant d'envoyer, rejouer les tests dans une copie neuve du dernier commit, sans les dossiers voisins (comme le fait GitHub) :
  un test qui passe chez soi peut planter sur GitHub s'il lit un fichier d'un autre dossier.
- Un lien vers une application ou un site officiel se vérifie avant d'être ajouté (existe-t-il ? qui l'édite ? le lien répond-il ?) ; pas de lien mort.
- Une règle qui écarte des données douteuses s'écrit une seule fois et s'applique partout : à chaque chemin de lecture, et aussi à ce
  que le robot garde des jours précédents.
- Avant d'envoyer, décider sur le code de sortie des tests (jamais sur un affichage raccourci par « | tail »).
- Ne jamais publier des pages qui ne vont pas avec les données : noter une empreinte des données dans les pages, et la vérifier avant de publier.
- Un mot absent d'un texte (« meublé », « gazeuse »…) ne vaut « non » que si le texte complet a été lu ; sinon c'est « inconnu ».
- Chaque source se lit en entier : titre et description complète de chaque fiche, pas seulement la ligne de la liste ; une nouvelle
  source n'est branchée qu'avec cette lecture et un test.
- Une donnée dont un fait important est encore inconnu reste affichée, mais n'entre pas dans un calcul ou un apprentissage tant que le fait n'est pas connu.
- Ne jamais fatiguer un site que l'on lit : au moins 3 s entre deux pages pour un petit site, une pause plus longue s'il répond
  lentement, arrêt jusqu'au lendemain après 3 coupures, et chaque page lue une seule fois.
- Ne jamais associer deux listes par leur position quand l'une a été filtrée : rattacher chaque information à son identifiant, et
  le vérifier par un test (sinon une ligne reçoit les données d'une autre).
- Quand un type a plusieurs sortes (local seul, murs + fonds, fonds de commerce), les lire dans le texte, les afficher et les
  proposer dans le filtre, plutôt que de retirer les annonces.
- Un outil écrit sur un serveur Linux doit aussi marcher sur le PC Windows du propriétaire (chemins, bash, liens de dossiers) ;
  le vérifier ou le prévoir avant de dire « tout est prêt sur le PC ».
- (22/10/2026, leçon de l'immobilier) Après avoir branché une nouvelle source de données, regarder la publication du lendemain :
  une donnée inhabituelle (lien de photo avec une apostrophe, lieu en double, prix très dispersés) peut bloquer les contrôles. Chaque
  cas trouvé devient un test, et un même lieu écrit de deux façons (français / arabe) est fusionné.

## Étape : retirer une enseigne qui ne se lit pas toute seule (23/10/2026)
- Règle : le site doit être **autonome** (rien sur le PC, rien à la main). Une enseigne que GitHub ne peut pas lire seul
  (Otrity : Cloudflare ; Monoprix : relevé à la main) est **retirée** du comparateur, sans contournement.
- Retirer PARTOUT : collecte, statut des sources, affichage (noms, logos), pages construites (pieds de page, FAQ, JSON-LD,
  textes), plan du site, llms.txt, manifeste, Telegram, tests ; un test vérifie qu'elle n'apparaît plus dans AUCUNE page.
- Son ancienne page n'est pas supprimée (pas de 404 pour Google) : page courte « … n'est plus suivi » en `noindex`, avec des
  liens vers l'accueil et les magasins suivis, hors du plan du site et sans lien vers elle. L'historique des prix passés est gardé.

## Page « Comment fonctionne le site ? » (25/10/2026, règle commune § 44)
- Chaque site a une page qui explique son fonctionnement : à quoi il sert, d'où viennent les données, chaque fonction visible
  (une ligne chacune), gratuit ou payant, vos données, mises à jour automatiques, site indépendant. Rien d'inventé.
- Ici : `a-propos/`, fabriquée chaque nuit par `page_a_propos()` de `tools/build_guides.py` (mêmes en-tête, pied, CSP), dans le
  plan du site, liée depuis l'accueil et tous les pieds de page.
- Un test (`FONCTIONS` de `tools/test_site.mjs`) bloque la publication si une fonction du site n'y est pas expliquée :
  nouvelle fonction = une ligne dans la liste + son explication dans la page, dans le même envoi.

## Reprendre le travail sur le PC après des sessions en ligne (15/11/2026)
- Les sessions Claude en ligne (téléphone) travaillent sur une branche puis la fusionnent dans `main`.
- Sur le PC, avant tout : `git checkout main` puis `git pull` (ici ET dans le dossier parent projets-ahmed).
- Ne jamais recopier d'anciens fichiers du PC par-dessus : les robots enregistrent aussi chaque nuit.
- Un robot qui parle à un service extérieur (Telegram…) fait plusieurs essais avant de sonner rouge (leçon du 13/11).
- Avant de créer une page ou un site : vérifier qu'il n'existe pas déjà (mémoire de projets-ahmed, portail clicvia.com).
  Leçon du 15/11 : un tableau de bord des snacks a failli être refait alors qu'il était déjà sur clicvia.com/tableau-bord/prix-snacks/.

## Minutes GitHub (16/11/2026)
- Les robots d'un dépôt PUBLIC sont gratuits ; ceux d'un dépôt PRIVÉ comptent dans 2 000 minutes par mois (au-delà, GitHub les arrête).
- Un robot lourd va dans un dépôt public si ses données peuvent l'être ; un petit travail quotidien se range dans un robot existant
  (chaque robot lancé coûte au moins 1 minute) ; on ne relance jamais un relevé complet pour publier une simple retouche de page.
- Le compteur et la date d'épuisement prévue sont sur le tableau de bord privé (clicvia.com/tableau-bord/).

## Listes et filtres d'un site de prix (16/11/2026, règles générales § 56)
- Toute liste de prix a un menu « Trier » (moins cher / plus cher, prix à l'unité, remises, baisses / hausses, nouveautés) ; sans la donnée = à la fin.
- Chaque filtre permet plusieurs choix : cases à cocher, un choix par ligne, recherche, « Tout cocher » ; jamais le menu natif à choix multiple.
- Un chiffre se lit après le choix dont il dépend (la période dans le titre du bloc des chiffres) ; chaque bloc a un nom et le même style.
- Tableau de bord privé : les dépenses (abonnements, paiements) sont écrites dans UN fichier (depenses.json) et totalisées par mois et par an ; jamais de numéro de carte ni de compte.
- Avant d'envoyer un robot modifié : vérifier qu'il est lisible par GitHub (`controle_robots.py --local`) ; jamais « : » suivi d'une espace dans un nom d'étape.

## Mode sombre et mode clair lisibles (21/11/2026, capture d'Ahmed : « on ne peut pas lire les mots en mode black »)
- En mode sombre, la couleur principale d'un site devient claire : un texte BLANC posé dessus devient illisible. Toujours une variable
  « texte sur la couleur » (blanc en clair, foncé en sombre) ; jamais un fond ou un texte écrit en dur dans un bloc qui a un mode sombre ;
  jamais `var(--x)` d'une variable que le site ne définit pas (le rond numéroté du paiement était invisible).
- Contrôle avant chaque mise en ligne : `node "outils visibilite/mode_sombre.mjs" <adresse>` (sombre, seuil 3) et
  `node "outils visibilite/mode_sombre.mjs" --clair --seuil 4.5 <adresse>` (clair) ; il ouvre les `<details>` et suit les pages payantes.
  Il fait partie du contrôle complet (point 14). Une couleur trop pâle se fonce d'un cran (même teinte), jamais un nouveau design.
- Un site trop chargé au téléphone se lit mal : une phrase de moins vaut mieux qu'un paragraphe (Hygiène & Maison, 20/11).

## Une adresse par langue (21/11/2026, règle commune § 8 point 9)
- Chaque page publique existe en français à son adresse et en arabe dans `ar/<même chemin>` (Google lit une page arabe à part entière).
- Pages fabriquées : chaque générateur (`build_pages.py`, `build_guides.py`, `build_rapports.py`) écrit la page dans les deux langues ;
  `tools/langues.py` les range (`ajouter()` puis `ecrire_tout()`), ajoute hreflang fr / ar / x-default, canonical, og:locale,
  bouton de langue, et corrige les liens de la page arabe (fichiers pris à la racine).
- Accueil (écrit à la main) : `ar/index.html` est fabriqué à partir d'`index.html` par la liste `ACCUEIL` de `tools/langues.py`
  (une phrase française ajoutée à l'accueil = sa traduction dans cette liste, sinon le test la trouve sur la page arabe).
- `app.js` écrit ses textes dans la langue de la page (`T(fr, ar)`), `protection.js` gère le bouton de langue et l'ancien `?lang=ar`.
- Test : bloc « UNE ADRESSE PAR LANGUE » de `tools/test_site.mjs`.

## Leçons du 21/11/2026 (soir)
- **Demander avant de traduire ou d'agrandir une tâche** : séparer les langues d'un site ne veut pas dire traduire tout le site ;
  si une page n'a presque pas d'arabe, proposer d'abord (Ahmed : « Arrête de faire en arabe », aucun nouveau travail en arabe).
- **Source morte depuis longtemps** (son site refuse ou ne répond plus, rien à réparer chez nous) : Ahmed décide de la retirer ;
  méthode : la sortir de l'alarme (liste `RETIREES` de `tools/sources_en_panne.py`, ou `False` dans les réglages des sources),
  garder son lecteur et ses tests, la remettre si le site revient. Fait le 21/11 : Finances (Concours), Douane (Appels d'offres),
  location-vacance et tunisiapromo (Immobilier).
- **Être vu sur Google et par les IA (22/11/2026)** : un robot qui « visite » nos sites ne sert à rien (Google ne classe pas selon les
  visites et repère les fausses : risque de pénalité, statistiques faussées). Ce qui marche : (1) texte propre au site (chiffres à nous,
  jamais copiés), (2) liens depuis les pages que Google connaît déjà (portail, Outils), (3) données Google : éditeur `Organization`
  Clicvia dans le JSON-LD, (4) `llms.txt` SANS chiffre ni date (ils vieillissent), (5) robots.txt : assistants IA de recherche permis,
  robots d'entraînement refusés, (6) titres avec l'année qui change seule (Code de la route : « 2026-2027 » en novembre-décembre),
  (7) le geste d'Ahmed : Search Console → « Demander l'indexation », ~10 adresses par jour, (8) partages par Ahmed lui-même.
- **Une session sur le téléphone voit seulement les dépôts choisis (24/11/2026)** : la mémoire de TOUS les sites (update workflow,
  journal, tâches) est dans le dépôt général `projets-ahmed`. Chaque `CLAUDE.md` commence donc par la rubrique « EN TOUT PREMIER » :
  brancher projets-ahmed, lancer `debut de session.py <projet>`, regarder les deux dépôts pour « la dernière mise à jour ».
  Le plus simple : cocher aussi `projets-ahmed` à l'ouverture de la session. Tout nouveau site reçoit cette rubrique dès sa création.
- **25/11/2026** : rien de changé sur ce site (pas de Pass). Ailleurs : e-mail automatique de confirmation aux clients des Pass (Resend, Worker
  api-email.clicvia.com) en service sur les 8 sites à Pass ; leur parcours d'achat est devenu UN module commun (`outils communs/pass-commun/` de
  projets-ahmed, règle commune § 70.8) : si ce site a un jour un Pass, il prend ce module.
  Week-end du 28-29/11 (liste `memoire claude/a-faire-weekend-28-29-novembre.md` de projets-ahmed) : pour ce site, bilan de l'essai silencieux
  de Glovo (robot `essai-glovo.yml`) puis décision d'Ahmed sur l'affichage de Monoprix / Aziza.
  Soir du 25/11 : nouvelle règle commune § 71 (encadrés liés au contenu vers la page d'achat, clics comptés dans GoatCounter, pas de gratuité) et
  procédure « nouveau site » point 7 (projets-ahmed). Ce site n'a pas de Pass : à appliquer s'il en a un un jour. Rien de changé sur le site.
- **25/11/2026 (soir)** : plan Google — lastmod honnête (`tools/lastmod.py`), marques sans prix ni composition en noindex hors du plan du site, bloc « l'essentiel » sur l'accueil (FR + AR). Demandes de liens à d'autres sites : abandonnées (décision d'Ahmed).
- **25/11/2026 (fin, update workflow)** : plan Google B.1-B.3 FAIT ici et sur 13 autres sites publics (annuaires après le 01/12). Au week-end du 28-29/11 : audit des Pass (PASS.3, projets-ahmed) — ce site n'a pas de Pass. Rien d'autre de changé ici.
- **25/11/2026 (fin de session)** : tout est envoyé et en ligne (aussi les autres sites). Pour reprendre sur le PC : `git checkout main` puis `git pull` ici et dans projets-ahmed.
- **Ajouter une enseigne vue sur une application de livraison (28/11/2026, Aziza via Glovo)** — méthode réutilisable :
  1. essai SILENCIEUX quelques jours (robot à part, rien sur le site) ; comparer une enseigne déjà suivie (Carrefour Glovo = carrefour.tn) ;
  2. bilan à Ahmed, sa décision, et l'accord écrit du site (conditions d'utilisation lues ; si elles sont cachées derrière un barrage
     anti-robot, ne pas le contourner : demander à Ahmed) ;
  3. lire les données JSON de la page (stock `isOutOfStock`, prix promo) plutôt que le texte affiché ; ne pas reprendre des photos trompeuses
     (lots de bouteilles pour un prix à l'unité) ;
  4. un seul magasin lu = jamais « non disponible » pour cette enseigne, et une mention écrite sous chaque prix (« prix vu sur …, magasin de … ») ;
  5. logo officiel dans ses couleurs, page magasin, textes (accueil + traduction arabe, llms.txt, pied de page), page « Comment fonctionne le site ? » ;
  6. tests : scénarios de panne de la nouvelle source (le vrai site jamais appelé pendant les tests), lecture d'une page inventée, sabotage.
  7. (22/12/2026, Monoprix) prévoir un magasin de secours, et écrire sous le prix le nom du magasin VRAIMENT lu, jamais un nom fixe.
- **Lire plusieurs magasins d'une même enseigne (25/12/2026, Géant)** : un magasin PRINCIPAL (sa panne = panne de l'enseigne) et des magasins qui
  complètent (leur panne est ignorée ce jour-là) ; écrire « dans N magasins sur M » et, si le prix change, « de … à … selon le magasin ».
- **Bilan de fin d'année (31/12/2026)** : le tirer des rapports du mois déjà calculés, annoncer la vraie période des relevés (jamais « l'année » si elle est
  incomplète), et dire qu'un écart peut venir d'un changement de magasins suivis.

## 02/01/2027 — un magasin de plus et « où c'est moins cher »
- Avant d'ajouter un magasin d'une enseigne déjà suivie : le comparer plusieurs jours avec le magasin principal (Géant Azur City : 8 jours, mêmes prix),
  puis ajouter son code dans la liste du robot, avec un test « injoignable = ignoré ce jour-là ».
- Quand une enseigne n'a pas le même prix partout, dire au visiteur OÙ c'est moins cher (ville), d'après les prix déjà relevés magasin par magasin.

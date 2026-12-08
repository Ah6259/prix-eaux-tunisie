# Idées d'amélioration du matin — carnet

Demande d'Ahmed (22/11/2026) : chaque matin, la routine « Nouvelles sources de prix » termine son message par
**2 ou 3 idées d'amélioration** (numérotées), pour ce site ou pour ses autres sites de suivi de prix
(liste « Sites de suivi de prix d'Ahmed » de CLAUDE.md).

Règles :
- Une idée = une phrase simple + ce que ça apporte au visiteur + le temps de travail estimé (petit / moyen / gros).
- Idées CONCRÈTES, tirées de ce qu'on a vu (sources, prix relevés, robots, pages, essais en cours), jamais au hasard.
- Ne jamais reproposer une idée déjà dans ce carnet (sauf si quelque chose a changé : le dire).
- Respecter les décisions d'Ahmed de CLAUDE.md (ex. pas de nouveau travail en arabe, pas de Monoprix sans source automatique,
  Mazraa Market laissé de côté, commande fermée).
- RIEN n'est fait sans son accord : Ahmed répond « fais 2 » (ou « non 2 ») ; la réponse est notée ici.
- Une idée pour un site du dépôt privé projets-ahmed : la proposer, mais elle se fait dans une session sur ce dépôt.

| Date | N° | Idée | Pour quel site | Taille | Réponse d'Ahmed |
|---|---|---|---|---|---|
| 22/11/2026 | 1 | Ajouter Glovo en essai silencieux | Eau | moyen | « fais » (essai lancé, `essai-glovo.yml`) |
| 22/11/2026 | 2 | Glovo pour les snacks et l'hygiène | Snacks, Hygiène & Maison | moyen | en attente (à faire dans projets-ahmed) |
| 22/11/2026 | 3 | Afficher les prix maximum officiels (0,5 L 0,600 · 1 L 0,800 · 1,5 L 0,850 · 2 L 0,950 DT) sous les prix | Eau | petit | « fais tout » (05/12) : **fait le 05/12** — ligne discrète sous le classement (FR + AR), source = presse du 19/08 (aucun texte officiel dans le dépôt) ; a-propos + FONCTIONS |
| 22/11/2026 | 4 | Bilan automatique de l'essai Glovo le 29/11 (jours réussis, écart avec carrefour.tn) envoyé à Ahmed | Eau | petit | en attente |
| 22/11/2026 | 5 | Signaler (Telegram interne) un magasin qui vend une eau AU-DESSUS du prix maximum officiel | Eau | moyen | en attente |
| 23/11/2026 | 6 | Ajouter Monoprix Sfax et Monoprix Sousse à l'essai Glovo (2 lignes dans `tools/essai_glovo.py`) : Monoprix suivi dans 3 grandes villes au lieu d'une | Eau | petit | « fais tout » (05/12) : **fait le 05/12** — adresses publiques du carnet des sources (23/11), lisibles par GitHub sans barrage |
| 23/11/2026 | 7 | Dans l'essai Glovo, noter « magasin sans catalogue ce jour » (page vide comme Gabès le 23/11) à part d'une vraie panne, pour que le bilan du 29/11 soit juste | Eau | petit | « fais tout » (05/12) : **fait le 05/12** — `etat` = ok / sans_catalogue / panne ; sans catalogue = noté, jamais rouge ; test dans test_pannes.py |
| 23/11/2026 | 8 | Idée de nouveau site : « Prix des boissons et du lait » (sodas, jus, lait), lisible sur les mêmes pages Glovo et sur carrefour.tn — aucun site d'Ahmed ne suit ces rayons | nouveau site | gros | « non » d'Ahmed (23/11/2026 : pas demandé) — ne plus le reproposer |
| 24/11/2026 | 9 | Ajouter Aziza Tunis à l'essai Glovo (1 ligne dans `MAGASINS` de `tools/essai_glovo.py`) : Aziza suivie dans la capitale, pas seulement à Gabès (4 eaux lues le 24/11) | Eau | petit | « fais tout » (05/12) : **fait le 05/12** — adresse publique du 24/11, lisible par GitHub sans barrage |
| 24/11/2026 | 10 | Dans l'essai Glovo, chercher tout seul chaque lundi les adresses des magasins Monoprix / Carrefour / Aziza des villes Glovo (Tunis, Sousse, Sfax, Gabès, Monastir) et noter ceux qui ont un rayon « eaux » : plus besoin de deviner les adresses à la main | Eau | moyen | en attente |
| 24/11/2026 | 11 | Comparer chaque jour, dans l'essai, le prix d'une même eau dans 2 villes (ex. Tiba 1,5 L Aziza Tunis / Sfax, Delice 1,5 L Monoprix Tunis / Sousse) : le bilan dira si une enseigne a le même prix partout (alors 1 seul magasin suffit sur le site) | Eau | petit | en attente |
| 27/11/2026 | 12 | Sur chaque page marque, une petite courbe du prix de la stika sur les 30 derniers jours (tirée de `data/historique.json`, déjà relevée chaque nuit) : le visiteur voit si le prix monte ou baisse | Eau | moyen | « fais tout » (05/12) : **fait le 05/12** — courbe SVG écrite dans la page (sans script), dès 3 jours de prix, FR + AR ; a-propos + FONCTIONS |
| 27/11/2026 | 13 | Prévenir Ahmed (Telegram interne, pas le canal public) quand une eau n'est plus en stock dans AUCUN magasin Carrefour ni Géant pendant 3 jours (rupture totale, utile en cas de pénurie comme cet été) | Eau | petit | en attente |
| 30/11/2026 | 14 | Aziza n'est lue qu'au magasin de Gabès : lire AUSSI Aziza Sousse sur Glovo (adresse déjà notée le 28/11, 8 eaux, mêmes prix qu'Aziza Tunis) et garder le prix le plus courant ; si la page de Gabès est vide un jour, Aziza reste affichée au lieu de passer en « ancien prix » | Eau | petit | en attente |
| 30/11/2026 | 15 | La recherche du matin ne trouve presque plus rien de neuf (hors Glovo) depuis 3 semaines : la passer à 2 fois par semaine (lundi et jeudi) pour moins de messages, et garder le temps pour un vrai suivi des magasins Glovo | Eau | petit | en attente |
| 01/12/2026 | 16 | Le 1er de chaque mois, un message sur le canal Telegram « Le rapport de novembre est prêt » (stika la moins chère du mois + lien vers `rapports/AAAA-MM/`, déjà fabriqué chaque nuit) : les abonnés reçoivent le bilan sans chercher | Eau | petit | en attente |
| 01/12/2026 | 17 | Ajouter au robot `tester-source.yml` une lecture du plan du site (sitemap) qui liste toute seule les fiches dont le nom contient « eau », Safia, Marwa… et repère « Connectez-vous pour voir les prix » : la recherche du matin va plus loin que la page d'accueil (fait à la main aujourd'hui pour Maximarket) | Eau (+ snacks, hygiène) | petit | en attente |
| 02/12/2026 | 18 | Le 1er de chaque mois, faire relire tout seul par le robot `tester-source.yml` les sites notés « fermé / introuvable » dans le carnet (happymarket, souketwensa, toutici, savanna, intishop…) : s'il en revient un, il est signalé dans le message du matin, sans recherche à la main | Eau (+ snacks, hygiène) | petit | en attente |
| 02/12/2026 | 19 | Ranger ce carnet d'idées : les idées 3 à 13 y sont écrites deux fois ; garder une seule ligne par idée pour que les réponses « fais N » / « non N » soient notées au bon endroit | Eau (carnet) | petit | en attente |
| 03/12/2026 | 20 | Rendre le journal du robot `tester-source.yml` plus clair quand un site n'existe pas : une seule ligne « SITE INTROUVABLE » ou « PAS DE RÉPONSE » au lieu de 10 lignes d'erreurs `page.html: No such file` (vu ce matin sur chari.tn et qwiiq) — la lecture du matin est plus sûre | Eau (outil) | petit | en attente |
| 03/12/2026 | 21 | Biwaï Shops (Sousse, sur Glovo) a des rayons biscuits, chips, crackers, cookies et chocolats lisibles par GitHub : l'ajouter au site « Prix des gaufrettes, biscuits et chips » pour avoir Sousse en plus de Tunis | Snacks | moyen | en attente (à faire dans projets-ahmed) |
| 05/12/2026 | 22 | Pour une adresse Glovo, faire écrire par le robot `tester-source.yml` la liste des eaux et de leurs prix (avec `produits()` de `tools/essai_glovo.py`, déjà prêt) au lieu de simples comptes de mots : la vérification d'un nouveau magasin (Carrefour Djerba ce matin) se fait entièrement sur GitHub | Eau (outil) | petit | en attente |
| 05/12/2026 | 23 | D'Clean (droguerie de Tunis sur Glovo, 152 rayons lisibles par GitHub : liquides vaisselle, lessives, javel, papier toilette, prix promo + prix barré, noté le 04/12) : l'ajouter au site « Prix Hygiène & Maison » | Hygiène & Maison | moyen | en attente (à faire dans projets-ahmed) |
| 08/12/2026 | 24 | Dans le robot `tester-source.yml`, essayer tout seul pour chaque site l'adresse `/wp-json/wc/store/v1/products?search=eau` (API publique des boutiques WooCommerce) et écrire la liste des eaux avec prix et « en stock / rupture » : c'est ainsi qu'izy.tn a été trouvé ce matin, à la main | Eau (outil, + snacks, hygiène) | petit | en attente |
| 08/12/2026 | 25 | izy.tn (Sfax) donne par son API publique les prix ET le stock de 810 produits d'hygiène (papier toilette Lilas / Kotis, javel, gels douche) : l'ajouter au site « Prix Hygiène & Maison » pour avoir une épicerie de Sfax | Hygiène & Maison | moyen | en attente (à faire dans projets-ahmed) |

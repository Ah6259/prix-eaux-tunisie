/* UNE ADRESSE PAR LANGUE (21/11/2026, règle commune § 8 point 9 ; méthode de Code de la route et d'Alerte Concours) : chaque page existe
   en français (son adresse) et en arabe (ar/…), écrites par tools/langues.py. Sur ces pages (<html data-langue-fixe>), la langue est
   celle de l'ADRESSE ; le bouton de langue (a.langue-btn, vrai lien) ouvre l'autre adresse en gardant les paramètres et l'ancre, et
   retient le choix. Un ancien lien « ?lang=ar » mène à la page arabe ; un visiteur VENU D'UNE PAGE DU SITE qui avait choisi l'autre
   langue est renvoyé vers elle. Jamais d'après la langue du téléphone seule, jamais pour un robot (Google, aperçus de partage,
   navigateur piloté) ni dans un cadre. window.allerVers = crochet des tests. */
(function () {
  var h = document.documentElement, FIXE = h.getAttribute("data-langue-fixe"), autre = h.getAttribute("data-autre-langue");
  function lire() { try { var l = localStorage.getItem("langue"); return l === "fr" || l === "ar" ? l : ""; } catch (e) { return ""; } }
  function garder(l) { try { localStorage.setItem("langue", l); } catch (e) {} }
  function adresse() {
    var q = "";
    try { var p = new URLSearchParams(location.search); p["delete"]("lang"); q = p.toString(); } catch (e) {}
    return autre + (q ? "?" + q : "") + location.hash;
  }
  function aller(u) { if (window.allerVers) return window.allerVers(u); try { location.replace(u); } catch (e) {} }
  var demande = "";
  try { demande = new URLSearchParams(location.search).get("lang") || ""; } catch (e) {}
  if (!FIXE) {                                   // page à une seule adresse (video/) : ?lang=ar met ses textes en arabe
    if (demande === "ar") h.setAttribute("lang", "ar");
    return;
  }
  var robot = false;
  try { robot = navigator.webdriver === true || window.top !== window.self
    || /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|lighthouse|headless/i.test(navigator.userAgent || ""); } catch (e) { robot = true; }
  var duSite = (document.referrer || "").indexOf(location.origin + "/") === 0;
  var voulue = (demande === "fr" || demande === "ar") ? demande : (duSite ? lire() : "");
  if (autre && voulue && voulue !== FIXE && !robot) { aller(adresse()); return; }
  document.addEventListener("click", function (e) {
    var el = e.target && (e.target.nodeType === 1 ? e.target : e.target.parentElement);
    var a = el && el.closest && el.closest("a.langue-btn");
    if (!a || !autre) return;
    e.preventDefault();
    garder(FIXE === "ar" ? "fr" : "ar");
    aller(adresse());
  });
})();

/* Protection légère contre la copie — commune à toutes les pages (consigne d'Ahmed, 05/10/2026)
   - photos : pas de clic droit ni de glisser-déposer ;
   - contenus de valeur (prix, classements, compositions) : non sélectionnables (style.css) et, si on les copie
     quand même, « Source : <adresse> — © tous droits réservés » est ajouté au texte copié ;
   - restent utilisables : recherche, filtres, formulaires (signaler, vote, avis), liens et boutons WhatsApp/Telegram ;
   - pas d'affichage dans le cadre (iframe) d'un autre site.
   Limite : ce qu'un visiteur voit peut toujours être capturé ; la vraie protection = licence + © + preuves. */
(function () {
  var COPIABLE = "input, select, textarea, form, a, button";
  var PROTEGE = ".hero, #top-reponse, #compare, #grid, #histo-section, .card, .compo, table, .faq, .baisses";

  function element(n) { return n && (n.nodeType === 1 ? n : n.parentElement); }

  document.addEventListener("contextmenu", function (e) {
    var el = element(e.target);
    if (el && el.closest("img, picture, .ic-photo")) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    var el = element(e.target);
    if (el && el.closest("img")) e.preventDefault();
  });
  document.addEventListener("copy", function (e) {
    var sel = window.getSelection && window.getSelection();
    if (!sel || sel.isCollapsed || !e.clipboardData) return;
    var n = element(sel.anchorNode);
    if (!n || n.closest(COPIABLE) || !n.closest(PROTEGE)) return;
    e.clipboardData.setData("text/plain", sel.toString() + (document.documentElement.lang === "ar" ? "\n\nالمصدر: " : "\n\nSource : ") + location.href.split("?")[0].split("#")[0] +
      (document.documentElement.lang === "ar" ? " — © جميع الحقوق محفوظة" : " — © tous droits réservés"));
    e.preventDefault();
  });

  // anti-iframe : seulement depuis le même site (les tests locaux en fichier sont permis)
  if (window.top !== window.self && location.protocol !== "file:") {
    var memeSite = false;
    try { memeSite = window.top.location.hostname === location.hostname; } catch (err) { memeSite = false; }
    if (!memeSite) {
      try { window.top.location.href = location.href; }
      catch (err) { document.documentElement.style.display = "none"; }
    }
  }
})();

/* Boutons « Partager » existants (petit bouton de l'accueil, gros boutons des pages marques et guides), harmonisés
   avec les autres sites d'Ahmed (06/10/2026) : clic compté anonymement « partage/<page> » ; menu de partage du téléphone
   (navigator.share) s'il existe, sinon le lien WhatsApp (wa.me) s'ouvre normalement. Annulation = rien. */
document.addEventListener("click", function (e) {
  var el = e.target && (e.target.nodeType === 1 ? e.target : e.target.parentElement);
  var a = el && el.closest('a[href^="https://wa.me/?text="]');
  if (!a) return;
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "partage" + location.pathname.replace(/^\/prix-eaux-tunisie\//, "/"), title: "Partage", event: true }); } catch (err) {}
  // lien vers la page vidéo + adresse du site (window.partagerLien, plus bas) ; le texte du bouton sert de titre
  var texte = "";
  try { texte = new URL(a.href).searchParams.get("text") || ""; } catch (err) { return; }
  var m = texte.match(/https?:\/\/\S+/);
  e.preventDefault();
  window.partagerLien(texte.replace(/https?:\/\/\S+/g, "").replace(/\s+[—:-]?\s*$/, "").trim() || null, m ? m[0] : null);
});

/* UN bouton « Partager ce rapport » (rapports du mois, 18/10/2026, Ahmed : « un seul bouton : sur mon téléphone j'ai le choix
   Facebook, WhatsApp, LinkedIn… ») : partage la page du RAPPORT (pas la page vidéo) avec le nom et l'adresse du site ;
   menu de partage du téléphone, sinon lien copié. */
document.addEventListener("click", function (e) {
  var el = e.target && (e.target.nodeType === 1 ? e.target : e.target.parentElement);
  var b = el && el.closest("button[data-partage-rapport]");
  if (!b) return;
  var lien = b.getAttribute("data-partage-rapport"), titre = b.getAttribute("data-titre") || document.title;
  var ar = document.documentElement.lang === "ar";
  var nom = b.getAttribute("data-rapport-nom") || (ar ? "تقرير الشهر من أسعار الماء في تونس: " : "Rapport du mois de Prix des Eaux de Tunisie : ");   // bilan de fin d'année : son propre nom
  var texte = titre + "\n" + nom;   // AUCUNE adresse ici : Facebook montrerait l'accueil
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "partage" + location.pathname, title: "Partage", event: true }); } catch (err) {}
  if (navigator.share) { navigator.share({ title: titre, text: texte, url: lien })["catch"](function () {}); return; }
  var fini = function () { b.classList.add("copie-ok"); setTimeout(function () { b.classList.remove("copie-ok"); }, 4000); };
  var copiez = ar ? "انسخ الرابط:" : "Copiez le lien :";
  try { navigator.clipboard.writeText(texte + lien).then(fini, function () { window.prompt(copiez, lien); }); }
  catch (err) { window.prompt(copiez, lien); }
});

/* Bouton « Partager » de l'en-tête, sur TOUTES les pages (règle commune à tous les sites, oubli corrigé le 09/10/2026) :
   même icône que les autres sites ; le clic passe par [data-partager-video] (plus bas) → page vidéo + adresse du site. */
(function () {
  function ajouter() {
    var h = document.querySelector("header.site .site-inner");
    if (!h || h.querySelector(".partager")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "partager"; b.setAttribute("data-partager-video", "");
    var ar = document.documentElement.lang === "ar";
    b.setAttribute("aria-label", ar ? "شارك هذا الموقع" : "Partager ce site"); b.title = ar ? "شارك" : "Partager";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
    h.appendChild(b);
  }
  ajouter(); // en-tête déjà là (script en bas de page) ; sinon à la fin du chargement — jamais de doublon
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ajouter);
})();

/* Installation sur le téléphone : service worker PRUDENT (sw.js : réseau d'abord pour les pages et les données).
   Seulement en https (jamais en file: pendant les tests locaux). */
/* Adresse du site (11/10/2026) : prix-eau.clicvia.com (racine « / ») ; l'ancienne adresse ah6259.github.io/prix-eaux-tunisie/
   redirige vers elle. BASE_SITE = dossier du site selon l'adresse ; GoatCounter garde le préfixe /prix-eaux-tunisie
   (même compteur pour tous les sites d'Ahmed, séparés par chemin). */
var BASE_SITE = /\.github\.io$/.test(location.hostname) ? "/prix-eaux-tunisie/" : "/";
window.goatcounter = window.goatcounter || {};
window.goatcounter.path = function (p) { return BASE_SITE === "/" ? "/prix-eaux-tunisie" + p : p; };
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", function () {
    try { navigator.serviceWorker.register(BASE_SITE + "sw.js", { scope: BASE_SITE })["catch"](function () {}); }
    catch (e) { /* rien : le site marche sans */ }
  });
}

/* Phrases sans coupure illogique (règle commune § 30, 19/10/2026, Ahmed : « un pourcentage à la fin de la ligne qui revient sur la
   deuxième ligne ») : dans TOUT le texte affiché (pages écrites par les robots ET texte fabriqué par app.js), un nombre reste collé à
   son unité (0,850 DT, 10 %, 1,5 L, 33 cl, 12 mg) et « 6 × 1,5 L » ne se coupe pas autour du « × ». Espace insécable seulement :
   aucun mot n'est changé ; jamais dans les champs à remplir, les scripts ni les styles. */
(function () {
  var UNITE = /(\d) (?=(?:DT|%|L|ml|cl|mg|km|[Ll]itres?|د\.ت|دينار|لتر|مل)(?![A-Za-zÀ-ÿ]))/g, FOIS = /(\d) × (?=\d)/g;
  function coller(racine) {
    if (!racine || !document.createTreeWalker) return;
    var w = document.createTreeWalker(racine, 4, { acceptNode: function (n) {
      var p = n.parentNode && n.parentNode.nodeName;
      return /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p || "") || !/\d /.test(n.nodeValue) ? 2 : 1; } });
    var n, l = [];
    while ((n = w.nextNode())) l.push(n);
    for (var i = 0; i < l.length; i++) {
      var t = l[i].nodeValue.replace(UNITE, "$1\u00a0").replace(FOIS, "$1\u00a0×\u00a0");
      if (t !== l[i].nodeValue) l[i].nodeValue = t;
    }
  }
  window.collerUnites = coller;
  function tout() { coller(document.body); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tout); else tout();
  try {
    new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) {
        if (m[i].type === "characterData") { if (/\d /.test(m[i].target.nodeValue || "")) coller(m[i].target.parentNode); }
        else for (var j = 0; j < m[i].addedNodes.length; j++) coller(m[i].addedNodes[j].nodeType === 3 ? m[i].addedNodes[j].parentNode : m[i].addedNodes[j]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  } catch (x) {}
})();

/* Liens vers nos autres sites (cercle Clicvia, règle commune § 67, CE.1 / CE.8 du 23/11/2026) : un lien a[data-lien-site="eau-hygiene"]
   compte UN clic anonyme « lien-site/eau-hygiene » dans GoatCounter, sans bloquer la navigation et sans transmettre aucune donnée. */
document.addEventListener("click", function (e) {
  var a = e.target && e.target.closest && e.target.closest("a[data-lien-site]");
  if (!a) return;
  var nom = a.getAttribute("data-lien-site");
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "lien-site/" + nom, title: "Lien vers " + nom, event: true }); } catch (x) {}
});

/* >>> vidéo de présentation : page video/ partagée par le bouton « Partager » (outil vidéos d'Ahmed) */
window.VIDEO_SITE = {"base": BASE_SITE, "defaut": "fr", "nom": {"fr": "Prix des Eaux de Tunisie", "ar": "أسعار الماء المعدني في تونس"}};
/* Bouton « Partager » (demande d'Ahmed, octobre 2026) : partage un LIEN vers la page vidéo du site (qui montre la vidéo
   de présentation, avec un gros bouton « Ouvrir le site ») + l'adresse du site dans le texte. WhatsApp et Facebook
   affichent l'aperçu de la page vidéo (grande image, vidéo lisible sur Facebook). Menu de partage du téléphone, sinon WhatsApp.
   Espace professionnels des annuaires : page « video-pro/ ». Réglages : window.VIDEO_SITE (juste au-dessus). */
(function () {
  var S = window.VIDEO_SITE, ORIGINE = S.base === "/" ? "https://prix-eau.clicvia.com" : "https://ah6259.github.io";
  function langue() { return document.documentElement.lang || S.defaut; }
  function M(o) { return o[langue()] || o[S.defaut] || o.fr; }
  // page vidéo à partager (et page du site correspondante) selon la page où l'on est
  window.pageVideo = function () {
    var chemin = location.pathname, pro = false;
    for (var i = 0; i < (S.pro || []).length; i++) if (chemin.indexOf(S.base + S.pro[i]) === 0) pro = true;
    var l = langue(), q = l !== S.defaut ? "?lang=" + l : "";
    return { page: ORIGINE + S.base + (pro ? "video-pro/" : "video/") + q, site: ORIGINE + S.base + (pro ? S.site_pro : "") + q + (pro ? (S.ancre_pro || "") : ""),
             titre: M(pro ? S.titre_pro : S.nom) };
  };
  window.partagerLien = function (titre, site) {
    var v = window.pageVideo(), t = titre || v.titre;
    if (site) v.site = site;
    var texte = t + "\n" + M({ fr: "Le site : ", ar: "الموقع: ", en: "The website: " }) + v.site + "\n" + M({ fr: "Regardez la vidéo :", ar: "شاهد الفيديو:", en: "Watch the video:" });
    function whatsapp() { window.open("https://wa.me/?text=" + encodeURIComponent(texte + " " + v.page), "_blank", "noopener"); return "whatsapp"; }
    if (navigator.share) {
      return navigator.share({ title: t, text: texte, url: v.page }).then(function () { return "lien"; }, function (e) {
        return e && e.name === "AbortError" ? "annule" : whatsapp();
      });
    }
    return Promise.resolve(whatsapp());
  };
  // page vidéo : textes dans la langue de la page (data-vfr / data-var / data-ven), vidéo de la langue (data-src-fr…)
  function traduire() {
    var l = langue();
    var el = document.querySelectorAll("[data-vfr]");
    for (var i = 0; i < el.length; i++) { var t = el[i].getAttribute("data-v" + l) || el[i].getAttribute("data-v" + S.defaut); if (t && el[i].textContent !== t) el[i].textContent = t; }
    var v = document.querySelector(".video-lecteur");
    if (v) {
      var s = v.getAttribute("data-src-" + l) || v.getAttribute("data-src-defaut") || v.getAttribute("src");
      if (!v.getAttribute("data-src-defaut")) v.setAttribute("data-src-defaut", v.getAttribute("src"));
      if (v.getAttribute("src") !== s) v.setAttribute("src", s);
      if (!v.getAttribute("data-poster-defaut")) v.setAttribute("data-poster-defaut", v.getAttribute("poster"));
      var po = v.getAttribute("data-poster-" + l) || v.getAttribute("data-poster-defaut");
      if (v.getAttribute("poster") !== po) v.setAttribute("poster", po);
    }
    // lien discret « Vidéo de présentation » en bas de l'accueil et de À propos -> la page vidéo
    var p = location.pathname.replace(/index\.html$/, "");
    if ((p === S.base || p === S.base + "a-propos/" || p === S.base + "ar/" || p === S.base + "ar/a-propos/") && document.body) {   // body absent (langue posée dans <head>) : fait au DOMContentLoaded
      var b = document.getElementById("lien-video");
      if (!b) {
        b = document.createElement("p"); b.id = "lien-video"; b.className = "lien-video"; b.appendChild(document.createElement("a"));
        var m = document.querySelector("main"); if (m) m.insertAdjacentElement("afterend", b); else document.body.appendChild(b);
      }
      b.firstChild.href = S.base + "video/" + (l !== S.defaut ? "?lang=" + l : "");
      b.firstChild.textContent = M({ fr: "Vidéo de présentation", ar: "الفيديو التقديمي", en: "Presentation video" });
    }
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-partager-video]");
    if (!b) return;
    e.preventDefault();
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "partage" + location.pathname.replace(S.base, "/"), title: "Partage", event: true }); } catch (x) {}
    window.partagerLien();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(traduire, 0); }); else setTimeout(traduire, 0);
  document.addEventListener("langue", function () { setTimeout(traduire, 0); });
  try { new MutationObserver(function () { setTimeout(traduire, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (x) {}
})();
/* <<< vidéo de présentation */

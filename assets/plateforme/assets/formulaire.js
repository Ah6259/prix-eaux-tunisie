/* SOURCE UNIQUE : projets-ahmed « plateforme mise en relation/moteur/formulaire.js », copiée dans chaque plateforme par
   synchroniser_formulaire.py : ne jamais modifier une copie. */
/* FORMULAIRE CLIENT COMMUN de la plateforme de mise en relation (règle § 99.6, 21/12/2026) — page d'accueil.
   Le même pour chaque service (tahlil, médecin, soins…) : seuls les TEXTES (window.SERVICE_TEXTES) et les champs de l'étape 2 changent.
   3 étapes : 1. nom + téléphone ; 2. infos du service ; 3. où (carte + GPS au même appui, ou gouvernorat -> quartier -> adresse exacte).
   Bouton en haut ET en bas qui se remplit et dit ce qui manque ; un appui avant la fin mène à l'étape à remplir ; étape oubliée qui clignote.
   Envoi : pour l'instant PAR WHATSAPP (window.REGLAGES.WHATSAPP) ; le site n'enregistre rien. FR / AR : textes T ci-dessous. */
(function () {
  "use strict";
  var f = document.getElementById("demande");
  if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  var R = window.REGLAGES || {}, Q = window.QUARTIERS || {}, ar = document.documentElement.lang === "ar";
  var BASE = f.dataset.base || "";   // chemin vers assets/ (« ../ » sur la page arabe)
  // MODE DIRECT (31/12/2026, Ahmed) : le client donne seulement sa position, puis voit les pros proches (proches-client.js) et appelle lui-même.
  // L'ancien parcours (nom, infos, WhatsApp) reste entier : MODE: "whatsapp" dans reglages.js.
  var DIRECT = R.MODE === "direct" && !!window.PROCHES;
  var T = ar ? {
    etapes: ["1. الاسم والهاتف", "2. معلومات التحليل", "3. المكان (خريطة أو عنوان)"], manque: "ينقص: ", pret: "كل شيء جاهز: اضغط على الزر.",
    b0: "املأ الخطوات لأخذ موعد", bN: function (r, n) { return "بقيت " + r + " " + (r > 1 ? "خطوات" : "خطوة") + " (" + n + "/3)"; }, bOk: "✓ اطلب تحليل في المنزل",
    dAbord: "املأ أولا: ", charge: "جاري تحميل الخريطة…", touche: "اضغط على الخريطة في مكان أخذ العينة.", cherche: "جاري البحث عن موقعك…",
    reseau: "جاري البحث عن موقعك (واي فاي، شبكة)…", ok: "✓ تم تأكيد المكان. يمكنك تحريك الدبوس.", aConfirmer: "هل الدبوس على عمارتك بالضبط؟ إن لم يكن، حركه أو اضغط على المكان الصحيح.", approx: function (m) { return "⚠ الموقع تقريبي (± " + m + " م). حرك الدبوس إلى عمارتك أو اضغط على المكان الصحيح."; }, confirmer: "✓ نعم، الدبوس على عمارتي", affine: "جاري تحسين الدقة…", confirme: "أكدها المريض", hors: "هذا المكان خارج تونس: اضغط على الخريطة في مكان أخذ العينة.",
    refuse: "لم نجد موقعك (الموقع مرفوض لهذا الموقع). الأسهل: اكتب عنوانك بالزر الأزرق، أو اضغط على الخريطة.",
    eteint: "لم نجد موقعك (تحديد الموقع في الهاتف مطفأ؟). الأسهل: اكتب عنوانك بالزر الأزرق، أو اضغط على الخريطة.",
    commentAutoriser: "كيف أسمح بموقعي؟", reessayer: "أعد المحاولة", jeNeTrouvePas: "لم أجد: أكتب عنواني", aLaPlace: "أكتب عنواني بدلا من ذلك",
    erreurCarte: "تعذر فتح الخريطة (الاتصال؟): اختر «عنواني».",
    titre: "طلب تحليل في المنزل", nom: "الاسم", tel: "الهاتف", freq: "التحليل يتكرر", jour: "اليوم", moment: "الوقت", ordo: "وصفة طبية",
    labo: "المخبر", proche: "الأقرب", adresse: "العنوان", position: "الموقع (GPS)", precision: "العمارة، الطابق", rappel: "تذكير قبل التحليل القادم",
    oui: "نعم (أرسل صورتها هنا)", non: "لا", merci: function (n) { return "شكرا " + n + "! طلبك جاهز في واتساب: اضغط «إرسال». ممرض يتصل بك في غضون 15 دقيقة لتأكيد موعد زيارته."; },
    pasOuvert: "الخدمة لم تفتح بعد. عد قريبا.", waLien: "لم يفتح واتساب؟ اضغط هنا",
    eTitre: function (n) { return "شكرا " + n + "! بقيت خطوة واحدة"; }, eSous: "أرسل رسالة واتساب الجاهزة لكي يصلنا طلبك.",
    eEtapes: ["واتساب يفتح وحده بعد ثوان، والرسالة مكتوبة مسبقا.", "اضغط على السهم الأخضر «إرسال» أسفل الشاشة.", "ممرض يتصل بك في غضون 15 دقيقة لتأكيد موعد زيارته. إذا لم يكن أحد متاحا، نعلمك على واتساب."],
    eBouton: "فتح واتساب الآن", eCompte: function (s) { return "يفتح واتساب بعد " + s + " ث…"; }, eOuvert: "إذا لم يفتح واتساب، اضغط على الزر الأخضر.",
    eRetour: "تعديل طلبي", eNote: "بدون إرسال الرسالة لا يصلنا شيء: الموقع لا يحفظ طلبك.",
    gpsLent: "لم نجد موقعك بعد. فعّل تحديد الموقع في الهاتف، أو اضغط على عمارتك في الخريطة، أو اكتب عنوانك.",
    qTitre: "هل أرسلت الرسالة؟", qSous: "في واتساب، يجب الضغط على السهم الأخضر «إرسال».", qOui: "✓ نعم، أرسلتها", qNon: "لا، افتح واتساب من جديد",
    mTitre: function (n) { return "شكرا " + n + "!"; }, mSous: "تم إرسال رسالتك.", mTel: "اترك هاتفك بالقرب منك.", mUrg: "في الحالات المستعجلة، اتصل بالرقم 190.",
    aTitre: "كيف وجدت خدمتنا؟", aNote: function (k) { return k + " من 5"; }, aPlus: "أضف كلمة (اختياري، بدون معلومات صحية)", aEnvoi: "إرسال رأيي", aEnCours: "جاري الإرسال…", aMerci: "شكرا على رأيك!", aRate: "لم يتم الإرسال. أعد المحاولة.", accueil: "العودة إلى الصفحة الرئيسية"
  } : {
    etapes: ["1. nom et téléphone (8 chiffres)", "2. votre analyse", "3. où (carte ou adresse)"], manque: "Il manque : ", pret: "Tout est rempli : appuyez sur le bouton.",
    b0: "Remplissez les étapes pour prendre rendez-vous", bN: function (r, n) { return "Encore " + r + " étape" + (r > 1 ? "s" : "") + " à remplir (" + n + "/3)"; }, bOk: "✓ Demander tahlil à domicile",
    dAbord: "Remplissez d'abord : ", charge: "Chargement de la carte…", touche: "Touchez la carte à l'endroit de la prise de sang.", cherche: "Recherche de votre position GPS…",
    reseau: "Recherche de votre position (Wi-Fi, réseau)…", ok: "✓ Position confirmée. Vous pouvez encore déplacer l'épingle.", aConfirmer: "L'épingle est-elle exactement sur votre immeuble ? Sinon, déplacez-la ou touchez le bon endroit.", approx: function (m) { return "⚠ Position approximative (± " + m + " m). Déplacez l'épingle sur votre immeuble ou touchez le bon endroit."; }, confirmer: "✓ Oui, l'épingle est sur mon immeuble", affine: "Précision en cours d'amélioration…", confirme: "confirmée par le patient", hors: "Cet endroit est hors de Tunisie : touchez la carte à l'endroit de la prise de sang.",
    refuse: "Position non trouvée (localisation refusée pour ce site). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte.",
    eteint: "Position non trouvée (localisation du téléphone éteinte ?). Le plus simple : écrivez votre adresse avec le bouton bleu, ou touchez la carte.",
    commentAutoriser: "Comment autoriser ma position ?", reessayer: "Réessayer le GPS", jeNeTrouvePas: "Je ne trouve pas : écrire mon adresse", aLaPlace: "Écrire mon adresse à la place",
    erreurCarte: "La carte n'a pas pu s'ouvrir (connexion ?) : choisissez « Mon adresse ».",
    titre: "Demande de prise de sang à domicile (tahlil)", nom: "Nom", tel: "Téléphone", freq: "Analyse", jour: "Jour", moment: "Moment", ordo: "Ordonnance",
    labo: "Laboratoire", proche: "le plus proche", adresse: "Adresse", position: "Position GPS", precision: "Immeuble, étage", rappel: "rappel avant la prochaine",
    oui: "oui (je l'envoie en photo ici)", non: "non", merci: function (n) { return "Merci, " + n + " ! Votre demande est prête dans WhatsApp : appuyez sur « Envoyer ». Un infirmier vous appelle dans les 15 minutes pour confirmer son passage."; },
    pasOuvert: "Le service n'est pas encore ouvert. Revenez bientôt.", waLien: "WhatsApp ne s'est pas ouvert ? Appuyez ici",
    eTitre: function (n) { return "Merci, " + n + " ! Plus qu'une étape"; }, eSous: "Envoyez le message WhatsApp déjà prêt pour que votre demande nous arrive.",
    eEtapes: ["WhatsApp s'ouvre tout seul dans quelques secondes, avec le message déjà écrit.", "Appuyez sur la flèche verte « Envoyer », en bas à droite.", "Un infirmier vous appelle dans les 15 minutes pour confirmer son passage. Si personne n'est disponible, nous vous prévenons sur WhatsApp."],
    eBouton: "Ouvrir WhatsApp maintenant", eCompte: function (s) { return "WhatsApp s'ouvre dans " + s + " s…"; }, eOuvert: "WhatsApp ne s'est pas ouvert ? Appuyez sur le bouton vert.",
    eRetour: "Modifier ma demande", eNote: "Sans l'envoi du message, nous ne recevons rien : le site n'enregistre pas votre demande.",
    gpsLent: "Position pas encore trouvée. Allumez la localisation du téléphone, ou touchez votre immeuble sur la carte, ou écrivez votre adresse.",
    qTitre: "Avez-vous envoyé le message ?", qSous: "Dans WhatsApp, il faut appuyer sur la flèche verte « Envoyer ».", qOui: "✓ Oui, message envoyé", qNon: "Non, rouvrir WhatsApp",
    mTitre: function (n) { return "Merci, " + n + " !"; }, mSous: "Votre message est envoyé.", mTel: "Gardez votre téléphone près de vous.", mUrg: "En cas d'urgence, appelez le 190 (SAMU).",
    aTitre: "Comment trouvez-vous notre service ?", aNote: function (k) { return k + " sur 5"; }, aPlus: "Ajouter un mot (facultatif, sans détail de santé)", aEnvoi: "Envoyer mon avis", aEnCours: "Envoi…", aMerci: "Merci pour votre avis !", aRate: "Envoi impossible. Réessayez.", accueil: "Retour à l'accueil"
  };
  // 21/12/2026 (moteur § 99, médecin) : chaque service remplace ses mots (titre, bouton, étapes…) par window.SERVICE_TEXTES = {fr:{…}, ar:{…}}
  var ST = (window.SERVICE_TEXTES || {})[ar ? "ar" : "fr"]; if (ST) for (var k0 in ST) T[k0] = ST[k0];
  if (DIRECT) {
    T.d0 = ar ? "حدد مكانك" : "Indiquez où vous êtes"; T.dOk = ar ? "اعرض الأقرب إليّ" : "Voir les plus proches";
    T.dManque = ar ? "الخريطة أو العنوان: خطوة واحدة فقط." : "Carte ou adresse : une seule étape."; T.touche = ar ? "اضغط على مكانك في الخريطة." : "Touchez la carte à l'endroit où vous êtes.";
    T.hors = ar ? "هذا المكان خارج تونس: اضغط على مكانك في الخريطة." : "Cet endroit est hors de Tunisie : touchez la carte à l'endroit où vous êtes.";
  }
  ["e1", "e2"].forEach(function (id) { $(id).hidden = DIRECT; });
  $("e3").querySelector(".num").textContent = DIRECT ? "1" : "3";
  [$("adresse"), $("precision")].forEach(function (c) { c.closest(".ds-champ").hidden = DIRECT; });
  window.CHARGER_CARTE = function () { return chargerLeaflet().then(function (L) { return L; }); };
  // Étape 2 COMMUNE : les champs de #e2 marqués data-requis doivent être remplis ; ceux marqués data-libelle vont dans le message.
  function champsE2() { return Array.prototype.slice.call(document.querySelectorAll("#e2 [data-libelle], #e2 [data-requis]")).filter(function (c) { return !c.closest("[hidden]") && !c.hidden; }); }
  function valeurChamp(c) { if (c.matches("select")) return c.value ? c.options[c.selectedIndex].text : ""; if (c.matches("input,textarea")) return c.value.trim();
    var r = c.querySelector("input:checked"); return r ? (r.dataset.texte || (r.parentNode.textContent || "").trim()) : ""; }
  var GENERIQUE = !document.getElementById("freq");

  // ---------- quartiers ----------
  var GOUVS = Object.keys(Q);
  function nomG(k) { return k.split("|")[ar ? 1 : 0]; }
  function remplirQuartiers() {
    var q = $("quartier"); q.innerHTML = "";
    (Q[$("gouv").value] || []).forEach(function (x, i) { var o = document.createElement("option"); o.value = i; o.textContent = ar ? x[1] : x[0]; q.appendChild(o); });
  }
  GOUVS.forEach(function (g) { var o = document.createElement("option"); o.value = g; o.textContent = nomG(g); $("gouv").appendChild(o); });
  $("gouv").addEventListener("change", remplirQuartiers); remplirQuartiers();
  var jr = $("jour"); if (jr) { var d = new Date(); d.setDate(d.getDate() + 1); jr.min = new Date().toISOString().slice(0, 10); jr.value = d.toISOString().slice(0, 10); }

  // ---------- étape 3 : carte ou adresse ----------
  var mode = "", posCarte = null, carte = null, epingle = null, chargement = null, gpsRefuse = false;
  // § 99.12 (Ahmed 22/12/2026, GPS faux au test) : position GPS = PROPOSITION ; l'étape 3 n'est faite qu'après « Oui, c'est mon immeuble »
  // ou une épingle posée/déplacée par le patient. Précision affichée (cercle) et envoyée au pro ; jamais une vieille position en cache.
  var confirme = false, precisionM = null, cercle = null, veille = null;
  function chargerLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (!chargement) chargement = new Promise(function (ok, ko) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "assets/leaflet/leaflet.css?v=1.9.4"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = BASE + "assets/leaflet/leaflet.js?v=1.9.4";
      s.onload = function () { ok(window.L); }; s.onerror = function () { chargement = null; ko(); }; document.head.appendChild(s);
    });
    return chargement;
  }
  function etat(t) { $("carte-etat").textContent = t; }
  function choisir(m) {
    mode = m;
    $("c-carte").setAttribute("aria-pressed", String(m === "carte")); $("c-adresse").setAttribute("aria-pressed", String(m === "adresse"));
    $("bloc-carte").hidden = m !== "carte"; $("bloc-adresse").hidden = m !== "adresse";
    $("deux-choix").hidden = true; f.querySelector(".credit-plan").hidden = true;
    $("vers-adresse").classList.remove("en-avant"); $("vers-adresse").textContent = T.aLaPlace;
    if (m === "carte") ouvrirCarte().then(function () { gps(); }); else { arreterVeille(); setTimeout(function () { $("gouv").focus(); }, 50); }
    progres();
  }
  $("c-carte").addEventListener("click", function () { choisir("carte"); });
  $("c-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-adresse").addEventListener("click", function () { choisir("adresse"); });
  $("vers-carte").addEventListener("click", function () { choisir("carte"); });
  function boutonConfirmer() {
    var b = $("b-confirmer");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "b-confirmer"; b.className = "ds-btn b-confirmer";
      b.textContent = T.confirmer; $("carte-etat").insertAdjacentElement("afterend", b);
      b.addEventListener("click", function () { confirme = true; arreterVeille(); b.hidden = true; etat(T.ok); progres(); }); }
    return b;
  }
  function arreterVeille() { if (veille !== null && navigator.geolocation) navigator.geolocation.clearWatch(veille); veille = null; }
  // acc (mètres) = position venue du GPS, à confirmer ; sans acc = épingle posée ou déplacée par le patient = confirmée
  function poser(la, lo, centrer, acc) {
    if (!(la > 30 && la < 37.6 && lo > 7.4 && lo < 11.7)) { etat(T.hors); return; }
    posCarte = { lat: +la.toFixed(5), lon: +lo.toFixed(5) };
    if (!epingle) { epingle = L.marker([la, lo], { draggable: true }).addTo(carte); epingle.on("dragend", function () { var x = epingle.getLatLng(); poser(x.lat, x.lng); }); }
    else epingle.setLatLng([la, lo]);
    if (acc) {
      confirme = false; precisionM = Math.max(5, Math.round(acc));
      if (cercle) cercle.setLatLng([la, lo]).setRadius(precisionM); else cercle = L.circle([la, lo], { radius: precisionM, weight: 1, fillOpacity: .12 }).addTo(carte);
      if (centrer) { if (precisionM > 60) carte.fitBounds(cercle.getBounds(), { maxZoom: 18 }); else carte.setView([la, lo], 18); }
      etat(precisionM > 50 ? T.approx(precisionM) : T.aConfirmer); boutonConfirmer().hidden = false;
    } else {
      confirme = true; precisionM = null; arreterVeille();
      if (cercle) { carte.removeLayer(cercle); cercle = null; }
      if (centrer) carte.setView([la, lo], 18);
      if ($("b-confirmer")) $("b-confirmer").hidden = true;
      $("b-gps").hidden = true;
      etat(T.ok);
    }
    progres();
  }
  function ouvrirCarte() {
    if (carte) { carte.invalidateSize(); return Promise.resolve(); }
    etat(T.charge);
    return chargerLeaflet().then(function (L) {
      L.Icon.Default.imagePath = BASE + "assets/leaflet/images/";
      carte = L.map("carte", { maxZoom: 19 }).setView([36.81, 10.18], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(carte);
      carte.on("click", function (e) { poser(e.latlng.lat, e.latlng.lng); });
      etat(T.touche);
    }, function () { etat(T.erreurCarte); });
  }
  // 27/12/2026 (Ahmed : « la position GPS n'est pas détectée », écran bloqué sur « Recherche… ») : le minuteur de 20 s d'un ANCIEN essai arrêtait
  // l'essai suivant sans rien dire. Maintenant : un numéro par essai ; réseau (rapide) ET satellite (précis) demandés EN MÊME TEMPS, la meilleure
  // lecture gagne ; au bout de 20 s sans rien, on dit quoi faire et on continue d'écouter jusqu'à 60 s (une réponse tardive est encore prise).
  var essaiGps = 0;
  function gps(encore) {
    if (!carte || (posCarte && !encore) || !window.isSecureContext || !navigator.geolocation) return;
    var no = ++essaiGps, meilleure = null, echecs = 0, dernier = null, dit = false, debut = Date.now();
    var actuel = function () { return no === essaiGps && !confirme && mode === "carte"; };
    arreterVeille(); confirme = false; if ($("b-confirmer")) $("b-confirmer").hidden = true;
    etat(T.cherche); $("b-gps").hidden = true; progres();
    var ok = function (p) {
      if (!actuel()) return;
      var a = p.coords.accuracy || 999;
      if (meilleure !== null && a >= meilleure) return;
      var premiere = meilleure === null; meilleure = a;
      poser(p.coords.latitude, p.coords.longitude, true, a);
      $("b-gps").hidden = true;
      if (a <= 20) arreterVeille(); else if (posCarte && Date.now() - debut < 20000 && (!premiere || a > 50)) $("carte-etat").textContent += " " + T.affine;
    };
    var rate = function (e) {
      if (!actuel() || meilleure !== null) return;
      if (e.code === 1) { arreterVeille(); dit = true; return refus(e); }
      echecs++; dernier = e;
      if (echecs >= 2 && !dit) { dit = true; refus(e); }
    };
    navigator.geolocation.getCurrentPosition(ok, rate, { enableHighAccuracy: false, timeout: 15000, maximumAge: 30000 });
    veille = navigator.geolocation.watchPosition(ok, rate, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    setTimeout(function () { if (actuel() && meilleure === null && !dit) { dit = true; refus(dernier || { code: 0 }); } }, 20000);
    setTimeout(function () { if (no === essaiGps) arreterVeille(); }, 60000);
  }
  function refus(e) {
    etat(e.code === 1 ? T.refuse : T.gpsLent);
    gpsRefuse = e.code === 1;
    $("b-gps").textContent = gpsRefuse ? T.commentAutoriser : T.reessayer; $("b-gps").hidden = false;
    $("vers-adresse").textContent = T.jeNeTrouvePas; $("vers-adresse").classList.add("en-avant");
  }
  $("b-gps").addEventListener("click", function () { if (gpsRefuse) { $("aide-gps").hidden = !$("aide-gps").hidden; return; } gps(true); });
  function verifierAutorisation() {
    if (!gpsRefuse || mode !== "carte" || posCarte || !navigator.permissions) return;
    navigator.permissions.query({ name: "geolocation" }).then(function (st) { if (st.state !== "denied") { gpsRefuse = false; $("aide-gps").hidden = true; gps(); } }, function () {});
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) verifierAutorisation(); });
  addEventListener("focus", verifierAutorisation);

  // ---------- étapes et boutons ----------
  function choixRadio(nom) { var c = f.querySelector('input[name="' + nom + '"]:checked'); return c ? c.value : ""; }
  function etapes() {
    if (DIRECT) return [true, true, mode === "carte" ? !!posCarte && confirme : mode === "adresse"];
    var e1 = $("nom").value.trim().length >= 2 && $("tel").value.replace(/\D/g, "").length === 8;
    var e2 = GENERIQUE ? champsE2().every(function (c) { return !c.hasAttribute("data-requis") || !!valeurChamp(c); }) : !!$("freq").value && !!($("jour") ? $("jour").value : 1) && !!choixRadio("ordo") && (choixRadio("labo") !== "mien" || $("labo-nom").value.trim().length >= 2);
    var e3 = mode === "carte" ? !!posCarte && confirme : mode === "adresse" && $("adresse").value.trim().length >= 4;
    return [e1, e2, e3];
  }
  var ORDRE = ["e1", "e2", "e3"];
  function progres() {
    var e = etapes(), n = e.filter(Boolean).length;
    ORDRE.forEach(function (id, k) {
      $(id).classList.toggle("faite", e[k]); if (e[k]) $(id).classList.remove("a-remplir");
      $(id).classList.toggle("clignote", !e[k] && (n === 2 || e.slice(k + 1).some(Boolean)));
    });
    ["envoyer", "envoyer-bas"].forEach(function (id) {
      var b = $(id); b.style.setProperty("--pc", (DIRECT ? (n === 3 ? 100 : 0) : Math.round(n / 3 * 100)) + "%");
      b.setAttribute("aria-disabled", String(n < 3)); b.classList.toggle("pret", n === 3);
      b.querySelector(".envoyer-txt").textContent = DIRECT ? (n === 3 ? T.dOk : T.d0) : n === 3 ? T.bOk : n === 0 ? T.b0 : T.bN(3 - n, n);
    });
    $("avance-etat").textContent = n === 3 ? T.pret : DIRECT ? (mode === "carte" && posCarte && !confirme ? T.confirmer.replace(/^✓\s*/, "") : T.dManque) : T.manque + T.etapes.map(function (x, k) { return k === 2 && mode === "carte" && posCarte && !confirme ? "3. " + T.confirmer.replace(/^✓\s*/, "") : x; }).filter(function (x, k) { return !e[k]; }).join(ar ? "، " : ", ") + ".";
    if (!GENERIQUE) { $("rappel-info").hidden = !$("freq").value || $("freq").value === "une-fois";
    $("labo-nom").hidden = choixRadio("labo") !== "mien"; }
  }
  f.addEventListener("input", progres); f.addEventListener("change", progres);
  // 21/12/2026 : le choix du moment dit quoi faire (à jeun ou non) — un choix qui ne montre rien trouble le visiteur
  function aideMoment() {
    var m = $("moment"), a = $("moment-aide"); if (!m || !a) return;
    a.textContent = m.selectedIndex === 0
      ? (ar ? "على الريق: لا تأكل شيئا 8 إلى 12 ساعة قبل الموعد (الماء مسموح)." : "À jeun : ne mangez rien 8 à 12 h avant (l'eau est permise).")
      : (ar ? "إذا كان تحليلك على الريق، اختر صباحا باكرا." : "Si votre analyse se fait à jeun, choisissez tôt le matin.");
  }
  if ($("moment")) { $("moment").addEventListener("change", aideMoment); aideMoment(); }
  function allerAuManque() {
    var e = etapes(), k = e.indexOf(false); if (k < 0) return;
    var fs = $(ORDRE[k]); fs.classList.add("a-remplir"); fs.scrollIntoView({ behavior: "smooth", block: "center" });
    var champ = k === 0 ? ($("nom").value.trim().length < 2 ? $("nom") : $("tel")) : k === 1 ? (GENERIQUE ? (function (c) { return c && (c.matches("input,select,textarea") ? c : c.querySelector("input")); })(champsE2().filter(function (c) { return c.hasAttribute("data-requis") && !valeurChamp(c); })[0]) : !$("freq").value ? $("freq") : f.querySelector('input[name="ordo"]')) :
      (mode === "adresse" ? $("adresse") : mode === "carte" ? null : $("c-carte"));
    if (champ) setTimeout(function () { champ.focus({ preventScroll: true }); }, 400);
    $("avance-etat").textContent = DIRECT ? T.dManque : T.dAbord + T.etapes[k] + ".";
  }
  progres();

  // ---------- envoi par WhatsApp ----------
  function texteSel(id) { var s = $(id); return s && s.selectedIndex >= 0 ? s.options[s.selectedIndex].text : ""; }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (etapes().indexOf(false) >= 0) return allerAuManque();
    var g = $("gouv").value, q = (Q[g] || [])[+$("quartier").value];
    if (DIRECT) { window.PROCHES.afficher(mode === "carte" ? { lat: +posCarte.lat, lon: +posCarte.lon } : { lat: q[2], lon: q[3], approx: true }); return; }
    var lignes = [
      "*" + T.titre + "*",
      T.nom + " : " + $("nom").value.trim(),
      T.tel + " : " + $("tel").value.trim(),
    ].concat(GENERIQUE ? champsE2().filter(function (c) { return c.hasAttribute("data-libelle") && valeurChamp(c); }).map(function (c) { return c.getAttribute("data-libelle") + " : " + valeurChamp(c); }) : [
      T.freq + " : " + texteSel("freq") + ($("freq").value !== "une-fois" ? " (" + T.rappel + ")" : ""),
      $("jour") ? T.jour + " : " + $("jour").value + " — " + texteSel("moment") : "",
      T.ordo + " : " + (choixRadio("ordo") === "oui" ? T.oui : T.non),
      T.labo + " : " + (choixRadio("labo") === "mien" ? $("labo-nom").value.trim() : T.proche)]).concat([
      mode === "carte" ? T.position + " : https://maps.google.com/?q=" + posCarte.lat + "," + posCarte.lon + " (" + (precisionM ? "± " + precisionM + " m, " : "") + T.confirme + ")" : T.adresse + " : " + $("adresse").value.trim() + ", " + (q ? (ar ? q[1] : q[0]) : "") + ", " + nomG(g),
      mode === "carte" && $("precision").value.trim() ? T.precision + " : " + $("precision").value.trim() : ""
    ]).filter(Boolean).join("\n");
    // 26/12/2026 (Ahmed : « comment automatiser ça ? ») : lien de fin de message -> « Trouver le plus proche » du tableau de bord (page à code).
    // Seulement la position ou le quartier, déjà dans le message ; ce qui suit « # » n'est jamais envoyé à un serveur.
    if (R.SUIVI) lignes += "\n\n" + (ar ? "خاص بـ Clicvia (الأقرب)" : "Pour Clicvia (le plus proche)") + " : https://clicvia.com/tableau-bord/#" + R.SUIVI + "=" +
      (mode === "carte" ? (+posCarte.lat).toFixed(5) + "," + (+posCarte.lon).toFixed(5) : encodeURIComponent((q ? q[0] : nomG(g)).replace(/\s+/g, "-")));
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "bouton/demande-whatsapp", title: "Demande WhatsApp", event: true });
    var msg = $("demande-msg");
    if (!R.WHATSAPP) { msg.textContent = T.pasOuvert; return; }
    var url = "https://wa.me/" + R.WHATSAPP + "?text=" + encodeURIComponent(lignes);
    ecranEnvoi(url, $("nom").value.trim());
  });

  // § 99.11 (Ahmed 22/12/2026) : après « Demander », un ÉCRAN À PART avec seulement la suite : WhatsApp expliqué en 3 étapes
  // et ouvert tout seul (compte à rebours), gros bouton vert de secours, retour possible au formulaire (rien n'est effacé).
  var ICO_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  // 27/12/2026 (Ahmed : « on ne voit pas le remerciement ») : au RETOUR de WhatsApp -> « Avez-vous envoyé le message ? » (le site ne peut pas le savoir :
  // jamais « envoyé » sans la réponse du client) -> « Merci, votre message est envoyé » + avis (5 étoiles, mot facultatif).
  // Nom et message gardés dans l'onglet seulement (sessionStorage), effacés après la réponse : page rechargée = même question.
  var minuteur = null, lance = false, enCours = null, CLE = "demande-en-cours";
  function garder(x) { enCours = x; try { if (x) sessionStorage.setItem(CLE, JSON.stringify(x)); else sessionStorage.removeItem(CLE); } catch (z) {} }
  function el(t, c, texte) { var x = document.createElement(t); if (c) x.className = c; if (texte) x.textContent = texte; if (t === "button") x.type = "button"; return x; }
  function compter(n, t) { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "bouton/" + n, title: t, event: true }); }
  function boite(rond, titre, sous) {
    var e = $("ecran-envoi");
    if (!e) { e = el("section", "ecran-envoi"); e.id = "ecran-envoi"; e.setAttribute("aria-live", "polite"); document.body.appendChild(e); }
    e.innerHTML = '<div class="ee-boite"><div class="ee-ok" aria-hidden="true">' + rond + '</div><h1 tabindex="-1"></h1><p class="ee-sous"></p></div>';
    e.querySelector("h1").textContent = titre; e.querySelector(".ee-sous").textContent = sous;
    if (!document.documentElement.classList.contains("envoi-ouvert")) { document.documentElement.classList.add("envoi-ouvert"); try { history.pushState({ envoi: 1 }, ""); } catch (x) {} }
    window.scrollTo(0, 0); e.querySelector("h1").focus({ preventScroll: true });
    return e.firstChild;
  }
  function boutonWa(url, texte) {
    var a = el("a", "ee-wa"); a.rel = "noopener"; a.href = url; a.innerHTML = ICO_WA + "<span></span>"; a.querySelector("span").textContent = texte;
    a.setAttribute("data-goatcounter-click", "bouton/whatsapp-ecran");
    a.addEventListener("click", function () { clearInterval(minuteur); lance = true; });
    return a;
  }
  function ecranEnvoi(url, nom) {
    var b = boite("✓", T.eTitre(nom), T.eSous), ol = el("ol", "ee-etapes");
    garder({ url: url, nom: nom, t: Date.now() }); lance = false;
    T.eEtapes.forEach(function (t, i) { var li = el("li"); li.appendChild(el("span", "ee-n", String(i + 1))); li.appendChild(document.createTextNode(t)); ol.appendChild(li); });
    b.appendChild(ol); b.appendChild(boutonWa(url, T.eBouton));
    var compte = el("p", "ee-compte"), oui = el("button", "ee-oui", T.qOui); oui.hidden = true; oui.onclick = ecranMerci;
    var retour = el("button", "ee-retour", T.eRetour);
    [compte, oui, el("p", "ee-note", T.eNote), retour].forEach(function (x) { b.appendChild(x); });
    var s = 4; clearInterval(minuteur); compte.textContent = T.eCompte(s);
    minuteur = setInterval(function () { s--; if (s > 0) { compte.textContent = T.eCompte(s); return; }
      clearInterval(minuteur); compte.textContent = T.eOuvert; lance = true; oui.hidden = false; location.href = url; }, 1000);
    retour.onclick = quitter;
  }
  function quitter() { garder(null); fermerEnvoi(); try { history.back(); } catch (x) {} }
  function ecranQuestion() {
    if (!enCours) return;
    lance = false; clearInterval(minuteur);
    var b = boite("?", T.qTitre, T.qSous), oui = el("button", "ee-oui ee-plein", T.qOui), retour = el("button", "ee-retour", T.eRetour);
    oui.onclick = ecranMerci; retour.onclick = quitter;
    [oui, boutonWa(enCours.url, T.qNon), retour].forEach(function (x) { b.appendChild(x); });
  }
  function ecranMerci() {
    var nom = enCours ? enCours.nom : ""; clearInterval(minuteur); lance = false; garder(null); compter("demande-envoyee", "Demande envoyée (dit par le client)");
    var b = boite("✓", T.mTitre(nom), T.mSous), note = 0;
    b.appendChild(el("p", "ee-suite", T.eEtapes[2] + " " + T.mTel)); b.appendChild(el("p", "ee-note", T.mUrg));
    var a = el("form", "ee-avis"); a.noValidate = true; a.appendChild(el("h2", "", T.aTitre));
    var et = el("div", "ee-etoiles"); et.setAttribute("role", "group"); et.setAttribute("aria-label", T.aTitre);
    [1, 2, 3, 4, 5].forEach(function (k) {
      var x = el("button", "", "★"); x.setAttribute("aria-label", T.aNote(k)); x.setAttribute("aria-pressed", "false");
      x.onclick = function () { note = k; [].forEach.call(et.children, function (y, i) { y.classList.toggle("on", i < k); y.setAttribute("aria-pressed", String(i === k - 1)); }); suite.hidden = false; };
      et.appendChild(x);
    });
    var suite = el("div", "ee-avis-suite"), mot = el("textarea", "ds-entree"), env = el("button", "ee-oui ee-plein", T.aEnvoi), dit = el("p", "ee-dit"); suite.hidden = true;
    mot.rows = 2; mot.maxLength = 500; mot.placeholder = T.aPlus; mot.setAttribute("aria-label", T.aPlus); dit.setAttribute("role", "status");
    env.type = "submit"; suite.appendChild(mot); suite.appendChild(env); a.appendChild(et); a.appendChild(suite); a.appendChild(dit);
    a.addEventListener("submit", function (ev) {
      ev.preventDefault(); if (!note) return; env.disabled = true; dit.textContent = T.aEnCours;
      var d = new FormData(), site = document.title.split(/\s[–|-]\s/)[0];
      d.append("site", site); d.append("note", note + " / 5"); d.append("message", mot.value.trim() || "(sans texte)"); d.append("page", location.origin + location.pathname);
      d.append("_subject", "Avis après une demande — " + site + " — " + note + "/5");
      fetch("https://formspree.io/f/mwlpakqj", { method: "POST", body: d, headers: { Accept: "application/json" } }).then(function (x) { return x.ok; }, function () { return false; }).then(function (bon) {
        if (bon) { et.remove(); suite.remove(); dit.textContent = T.aMerci; compter("avis-demande", "Avis après une demande"); } else { env.disabled = false; dit.textContent = T.aRate; }
      });
    });
    b.appendChild(a);
    var ret = el("button", "ee-retour", T.accueil); ret.onclick = function () { location.href = location.pathname; }; b.appendChild(ret);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && lance) ecranQuestion(); });
  window.addEventListener("pageshow", function (ev) { if (ev.persisted && lance) ecranQuestion(); });
  try { var g0 = JSON.parse(sessionStorage.getItem(CLE) || "null"); if (g0 && g0.url && Date.now() - g0.t < 7200000) { enCours = g0; ecranQuestion(); } } catch (x) {}
  function fermerEnvoi() { clearInterval(minuteur); lance = false; document.documentElement.classList.remove("envoi-ouvert"); var b = $("envoyer"); if (b) b.scrollIntoView({ block: "center" }); }
  window.addEventListener("popstate", function () { if (document.documentElement.classList.contains("envoi-ouvert")) { garder(null); fermerEnvoi(); } });
})();

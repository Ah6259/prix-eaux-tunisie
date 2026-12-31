/* SOURCE UNIQUE : projets-ahmed « plateforme mise en relation/moteur/proches-client.js », copiée par synchroniser_formulaire.py : ne jamais modifier une copie. */
/* MODE DIRECT (31/12/2026, Ahmed : « dès que le client met son adresse, il a la liste des fournisseurs les plus proches ; c'est à lui de les
   appeler, sans WhatsApp ») : carte + liste triée par distance, bouton « Appeler ». La position du client reste dans son téléphone.
   Listes en cases de 0,25° (listes_proches.py) : seules les cases proches sont téléchargées, jamais toute la base.
   Fiche = [id, nom, lat, lon, téléphone 8 chiffres, lieu, à domicile dit par la fiche 0|1, vérifié par nous 0|1, position = zone 0|1].
   REGLAGES.SERVEUR (liste PRIVÉE, ex. eau) : la page demande les plus proches à https://proches.clicvia.com avec une position arrondie (~1 km) ; aucune
   liste n'est dans le site (Ahmed, 31/12/2026 : « on ne donne pas notre base de données »). */
(function () {
  "use strict";
  var ar = document.documentElement.lang === "ar", R = window.REGLAGES || {}, S = R.SUIVI || "";
  var f = document.getElementById("demande"), BASE = (f && f.dataset.base) || "", PAS = 5, LOIN = 30, CASE = 0.25;
  var MOTS = { tahlil: ["infirmiers", "infirmier", "الممرضون", "الممرض"], tbib: ["médecins généralistes", "médecin", "الأطباء العامون", "الطبيب"], eau: ["fournisseurs d'eau", "fournisseur", "مزودو الماء", "المزود"] };
  var M = MOTS[S] || ["fournisseurs", "fournisseur", "المزودون", "المزود"];
  var T = ar ? {
    titre: M[2] + " الأقرب إليك", suivant: "إذا لم يجب، جرّب التالي.", confirme: "عند الاتصال، تأكد أنه يتنقل إلى منزلك واسأل عن السعر.",
    appeler: "اتصل", plus: "عرض الأبعد", vous: "موقعك", domicile: "يذكر التنقل إلى المنزل", verifie: "✓ تم التحقق", km: function (x) { return x + " كلم"; }, m: function (x) { return x + " م"; },
    loin: "لا يوجد أحد على أقل من 30 كلم. هؤلاء هم الأقرب:", charge: "جاري البحث…", rate: "تعذر تحميل القائمة. تحقق من الاتصال ثم أعد المحاولة.",
    note: "أرقام مهنية منشورة للعموم. لم نتحقق من المهنيين الذين لا يحملون علامة «تم التحقق».", carte: "عند الوصول، اطلب الاسم والبطاقة المهنية.", urgence: "حالة طارئة؟ اتصل بالرقم", probleme: "الإبلاغ عن مشكلة", approx: "المسافة محسوبة من وسط الحي."
  } : {
    titre: "Les " + M[0] + " les plus proches", suivant: "S'il ne répond pas, essayez le suivant.", confirme: "Au téléphone, vérifiez qu'il se déplace chez vous et demandez son prix.",
    appeler: "Appeler", plus: "Voir plus loin", vous: "Votre position", domicile: "Indique se déplacer", verifie: "✓ Vérifié", km: function (x) { return x + " km"; }, m: function (x) { return x + " m"; },
    loin: "Personne à moins de 30 km. Voici les plus proches :", charge: "Recherche…", rate: "La liste n'a pas pu se charger. Vérifiez votre connexion, puis réessayez.",
    note: "Numéros professionnels publics. Les personnes sans la marque « Vérifié » n'ont pas été contrôlées par nous.", carte: "À l'arrivée, demandez le nom et la carte professionnelle.", urgence: "Urgence ? Appelez le", probleme: "Signaler un problème", approx: "Distance calculée depuis le centre du quartier."
  };
  if (S === "eau") {
    T.confirme = ar ? "عند الاتصال، اسأل عن الماء المتوفر والسعر والتوصيل." : "Au téléphone, demandez l'eau disponible, le prix et la livraison.";
    T.domicile = ar ? "يوصل إلى المنزل" : "Livre à domicile";
  }
  T.vide = ar ? "لا يوجد بعد مزود في هذه المنطقة. جرّب حيا آخر." : "Pas encore de fournisseur dans cette zone. Essayez un autre endroit.";
  T.trop = ar ? "عمليات بحث كثيرة. أعد المحاولة بعد دقيقة." : "Trop de recherches. Réessayez dans une minute.";
  T.environ = ar ? "حوالي " : "environ ";
  function demander(pos, n) {
    var a = function (x) { return Math.round(x * 100) / 100; };
    return fetch(R.SERVEUR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service: S, la: a(pos.lat), lo: a(pos.lon), n: n }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status === 429 ? "trop" : "reseau"); return r.json(); });
  }
  function dire(x) { return x && x.message === "trop" ? T.trop : T.rate; }
  function compter(p, t) { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "bouton/" + p, title: t, event: true }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; if (t === "button") e.type = "button"; return e; }
  function km(a, b) { return window.Relation.distanceKm(a, b); }
  function dist(x) { return x < 1 ? T.m(Math.max(50, Math.round(x * 20) * 50)) : T.km((x < 10 ? x.toFixed(1) : String(Math.round(x))).replace(".", ",")); }
  function lire(n) { return fetch(BASE + "assets/proches/" + n + ".json?v=" + (R.PROCHES || "1")).then(function (r) { if (!r.ok) throw new Error(n); return r.json(); }); }
  /** Distance la plus courte entre la position et une case (0 si dedans). */
  function kmCase(pos, k) {
    var p = k.split("_"), la = +p[0] * CASE, lo = +p[1] * CASE;
    return km(pos, { lat: Math.min(Math.max(pos.lat, la), la + CASE), lon: Math.min(Math.max(pos.lon, lo), lo + CASE) });
  }
  var index = null, etat = null, numero = 0;
  /** Charge les cases dans l'ordre jusqu'à être sûr d'avoir les n plus proches. */
  function chercher(e, n) {
    if (R.SERVEUR) return demander(e.pos, n).then(function (d) {
      e.suite = d.suite;
      d.pros.forEach(function (x) { if (!e.trouves.some(function (t) { return t.x[0] === x[0]; })) e.trouves.push({ x: x, km: km(e.pos, { lat: x[2], lon: x[3] }) }); });
      if (n <= PAS) e.trouves.sort(function (a, b) { return a.km - b.km; });   // la suite s'ajoute à la fin : l'ordre déjà lu ne bouge pas
      return e;
    });
    function suite() {
      e.trouves.sort(function (a, b) { return a.km - b.km; });
      if (!e.cases.length || (e.trouves.length >= n && e.trouves[n - 1].km <= e.cases[0].km)) return Promise.resolve(e);
      var c = e.cases[0];
      return lire(c.k).then(function (L) {
        e.cases.shift();
        L.forEach(function (x) { e.trouves.push({ x: x, km: km(e.pos, { lat: x[2], lon: x[3] }) }); }); return suite();
      });
    }
    return suite();
  }
  function zone() {
    var z = document.getElementById("resultats-proches");
    if (!z) { z = el("section", "proches"); z.id = "resultats-proches"; z.setAttribute("aria-live", "polite"); f.parentNode.insertBefore(z, f.nextSibling); }
    return z;
  }
  function ligne(r, i) {
    var x = r.x, li = el("li", "pr-fiche"), t = el("div", "pr-texte");
    li.appendChild(el("span", "pr-num", String(i + 1)));
    var nom = el("strong"); nom.appendChild(el("bdi", "", x[1])); t.appendChild(nom);
    var lieu = el("span", "pr-lieu"), d = el("b", "", (x[8] ? T.environ : "") + dist(r.km)), l = el("bdi", "", x[5]); lieu.appendChild(d); lieu.appendChild(document.createTextNode(" · ")); lieu.appendChild(l); t.appendChild(lieu);
    if (x[7]) t.appendChild(el("span", "pr-marque pr-ok", T.verifie));
    if (x[6]) t.appendChild(el("span", "pr-marque", T.domicile));
    li.appendChild(t);
    var a = el("a", "pr-appel"), n = el("span", "pr-tel", x[4].replace(/(\d\d)(\d{3})(\d{3})/, "$1 $2 $3")); n.dir = "ltr";
    a.href = "tel:+216" + x[4]; a.appendChild(el("span", "", T.appeler)); a.appendChild(n); a.setAttribute("aria-label", T.appeler + " " + x[1]);
    a.addEventListener("click", function () { compter("appel-" + S + "-" + x[0], "Appel " + S + " : " + x[1]); });
    li.appendChild(a); return li;
  }
  function dessiner(e, premier) {
    var z = zone(), L = e.trouves.slice(0, e.n);
    if (premier) {
      z.innerHTML = ""; var h = el("h2", "", T.titre); h.tabIndex = -1; z.appendChild(h);
      if (S !== "eau") { var u = z.appendChild(el("p", "pr-urgence", T.urgence + " ")), ua = u.appendChild(el("a", "", "190 (SAMU)")); ua.href = "tel:190"; ua.dir = "ltr"; }
      z.appendChild(el("p", "pr-conseil", T.confirme + " " + T.suivant));
      if (!L.length) { z.appendChild(el("p", "pr-loin", T.vide)); z.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); return; }
      if (L[0].km > LOIN) z.appendChild(el("p", "pr-loin", T.loin));
      e.boite = z.appendChild(el("div", "carte-position pr-carte")); e.boite.dir = "ltr"; e.boite.setAttribute("role", "application"); e.boite.setAttribute("aria-label", T.titre);
      e.liste = z.appendChild(el("ol", "pr-liste"));
      e.plus = z.appendChild(el("button", "ds-btn ds-btn--2 pr-plus", T.plus));
      e.plus.onclick = function () { e.plus.disabled = true; chercher(e, e.n + PAS).then(function () { e.n += PAS; dessiner(e); }, function (x) { e.info.textContent = dire(x); }).then(function () { e.plus.disabled = false; }); };
      e.info = z.appendChild(el("p", "pr-info")); e.info.setAttribute("role", "status");
      if (S !== "eau") z.appendChild(el("p", "pr-note", T.carte));
      z.appendChild(el("p", "pr-note", T.note + (e.pos.approx ? " " + T.approx : "")));
      var p = z.appendChild(el("a", "pr-probleme", T.probleme)); p.href = R.PROBLEME || "#t-avis";
      p.addEventListener("click", function () { compter("probleme-" + S, "Signaler un problème"); });
      z.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true });
    }
    for (var i = e.liste.children.length; i < L.length; i++) e.liste.appendChild(ligne(L[i], i));
    e.info.textContent = ""; e.plus.hidden = R.SERVEUR ? !e.suite : !e.cases.length && e.trouves.length <= e.n;
    window.CHARGER_CARTE().then(function (C) {
      if (e.no !== numero) return;
      if (!e.carte) {
        e.carte = C.map(e.boite, { maxZoom: 18, scrollWheelZoom: false });
        C.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(e.carte);
        C.circleMarker([e.pos.lat, e.pos.lon], { radius: 9, weight: 3, color: "#fff", fillColor: "#E8710A", fillOpacity: 1 }).addTo(e.carte).bindTooltip(T.vous, { permanent: true, direction: "top", offset: [0, -8] });
        e.reperes = 0;
      }
      for (; e.reperes < L.length; e.reperes++) {
        var r = L[e.reperes], b = el("div"); b.appendChild(el("strong", "", r.x[1])); b.appendChild(el("br")); var a = el("a", "", T.appeler); a.href = "tel:+216" + r.x[4]; b.appendChild(a);
        (function (x) { a.addEventListener("click", function () { compter("appel-" + S + "-" + x[0], "Appel " + S + " : " + x[1]); }); })(r.x);
        C.marker([r.x[2], r.x[3]], { icon: C.divIcon({ className: "pr-repere", html: String(e.reperes + 1), iconSize: [30, 30] }), title: r.x[1] }).addTo(e.carte).bindPopup(b);
      }
      e.carte.fitBounds(L.map(function (r) { return [r.x[2], r.x[3]]; }).concat([[e.pos.lat, e.pos.lon]]), { padding: [34, 34], maxZoom: 16 });
    }, function () { e.boite.hidden = true; });
  }
  /** pos = {lat, lon, approx} : approx = centre du quartier choisi. */
  function afficher(pos) {
    var no = ++numero, msg = document.getElementById("demande-msg"); msg.textContent = T.charge;
    if (etat && etat.carte) etat.carte.remove();
    etat = null;
    return (index || R.SERVEUR ? Promise.resolve(index || []) : lire("index")).then(function (x) {
      index = x;
      return chercher({ no: no, pos: pos, n: PAS, trouves: [], cases: x.map(function (k) { return { k: k, km: kmCase(pos, k) }; }).sort(function (a, b) { return a.km - b.km; }) }, PAS);
    }).then(function (e) { if (no !== numero) return; etat = e; msg.textContent = ""; dessiner(e, true); compter("recherche-" + S, "Recherche des plus proches"); },
      function (x) { if (no === numero) msg.textContent = dire(x); });
  }
  window.PROCHES = { afficher: afficher };
})();

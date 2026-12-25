const DATA = window.EAUX_DATA;
/* UNE ADRESSE PAR LANGUE (21/11/2026) : cette page existe en français (/) et en arabe (/ar/, fabriquée par tools/langues.py).
   La langue est celle de la page (<html lang>) ; T(fr, ar) choisit le texte ; RACINE = dossier des fichiers (« ../ » sur la page arabe). */
const AR = document.documentElement.lang === "ar";
const T = (fr, ar) => AR ? ar : fr;
const RACINE = document.documentElement.getAttribute("data-racine") || "";
const LOC = AR ? "ar-TN-u-nu-latn" : "fr-FR";               // dates en arabe de Tunisie (جانفي، فيفري…), chiffres latins
const TXT_AR = window.TEXTES_AR || { notes: {}, cats: {} };   // assets/textes-ar.js (page arabe seulement)
const isoAr = s => AR ? "\u2068" + s + "\u2069" : s;          // nom latin isolé dans une phrase arabe
/* MON CARREFOUR (07/11/2026, choix d'Ahmed) : le stock change d'un magasin Carrefour à l'autre (Aqualine 1,5 L vendue dans 21 magasins
   sur 39, pas dans celui d'Ahmed). Le visiteur choisit SON magasin une fois (gardé dans le téléphone, clé « mon-carrefour ») : les prix
   Carrefour deviennent ceux de ce magasin ; une eau qu'il n'a pas en stock = « non disponible » chez Carrefour. Données : par_mag du robot
   (tools/collect_prices.py). Sans choix : comme avant (prix le plus courant + « dans N magasins sur M »). */
const MON_CARREFOUR = (() => {
  let c = "";
  try { c = localStorage.getItem("mon-carrefour") || ""; } catch (e) {}
  return c && DATA && DATA.magasins_carrefour && DATA.magasins_carrefour[c] ? c : "";
})();
if (MON_CARREFOUR) (DATA.brands || []).forEach(b => (b.products || []).forEach(p => {
  const pm = p.par_mag && p.par_mag.Carrefour;
  if (!pm || !p.prices || p.prices.Carrefour == null) return;      // ancien relevé sans le détail par magasin : inchangé
  if (pm[MON_CARREFOUR] != null) p.prices.Carrefour = pm[MON_CARREFOUR];
  else { delete p.prices.Carrefour; p.non_dispo = (p.non_dispo || []).concat("Carrefour"); }
  if (p.magasins) delete p.magasins.Carrefour;
}));
function monCarrefourChoix() {
  const ligne = document.getElementById("mon-carrefour-ligne"), sel = document.getElementById("mon-carrefour"), noms = DATA && DATA.magasins_carrefour;
  if (!ligne || !sel || !noms || !Object.keys(noms).length) return;
  Object.entries(noms).forEach(([c, n]) => { const o = document.createElement("option"); o.value = c; o.textContent = n; sel.appendChild(o); });
  sel.value = MON_CARREFOUR;
  ligne.hidden = false;
  sel.addEventListener("change", () => {
    try { if (sel.value) localStorage.setItem("mon-carrefour", sel.value); else localStorage.removeItem("mon-carrefour"); } catch (e) {}
    location.reload();                                               // tout le classement est refait avec les prix de ce magasin
  });
}
monCarrefourChoix();             // app.js est chargé en bas de la page : la liste existe déjà
// Commande en ligne : false tant qu'il n'y a pas de fournisseur partenaire (formulaire grisé
// + tampon « En cours de développement » ; les boutons « + » et « Commander » restent visibles,
// choix d'Ahmed du 03/10/2026).
const COMMANDE_OUVERTE = false;
if (!COMMANDE_OUVERTE) document.documentElement.classList.add("commande-fermee");
const fmtDT = v => v.toLocaleString("fr-FR",{minimumFractionDigits:3, maximumFractionDigits:3}) + T(" DT", " د.ت");
const litresTxt = l => String(l).replace(".", ",") + T(" L", " لتر");

/* helpers ---------------------------------------------------------------- */
const plain = p => !p.flavor;
// nombre de bouteilles par stika (fardeau) : 12 pour les petites, 6 sinon
const tailleStika = liters => (liters <= 0.75 ? 12 : 6);
const GRAND_FORMAT = 2.5;   // au-delà : bidons et bonbonnes, pas de stika
const FORMATS = [
  { id: "petit",    nom: T("≤ 0,75 L", "≤ 0,75 لتر"), test: p => p.liters <= 0.75 },
  { id: "1",        nom: T("1 L", "1 لتر"),      test: p => p.liters > 0.75 && p.liters < 1.25 },
  { id: "1.5",      nom: T("1,5 L", "1,5 لتر"),    test: p => p.liters >= 1.25 && p.liters < 1.6 },
  { id: "2",        nom: T("2 L", "2 لتر"),      test: p => p.liters >= 1.6 && p.liters <= GRAND_FORMAT },
  { id: "bonbonne", nom: T("≥ 5 L", "≥ 5 لتر"),    test: p => p.liters > GRAND_FORMAT },
];
function minPrice(prod){ return Math.min(...Object.values(prod.prices)); }
function bestStores(prod){
  const m = minPrice(prod);
  return Object.entries(prod.prices).filter(([,v]) => v === m).map(([s]) => s);
}
function brand15(b){ // meilleur prix 1.5L eau plate
  const c = b.products.filter(p => plain(p) && p.category === "plate" && Math.abs(p.liters - 1.5) < .01);
  return c.length ? Math.min(...c.map(minPrice)) : null;
}
function brandPerL(b){ // meilleur prix au litre (eaux nature uniquement)
  const c = b.products.filter(p => plain(p) && p.liters >= 0.4);
  return c.length ? Math.min(...c.map(p => minPrice(p) / p.liters)) : null;
}

/* composition minéralogique (data/composition.js) ------------------------- */
const COMPO = window.EAUX_COMPO || { waters: {}, guide: {}, cats: {} };
const brandCompo = b => COMPO.waters[b.id] || null;
const brandTds = b => { const c = brandCompo(b); return c ? Math.min(...c.map(x => x.tds)) : null; };

function compoBlock(b){
  const entries = brandCompo(b);
  if (!entries) return "";
  const g = COMPO.guide;
  const ROWS = [
    ["tds", T("Résidu sec (TDS)", "البقايا الجافة (TDS)")], ["ca", T("Calcium", "الكالسيوم")], ["mg", T("Magnésium", "المغنيزيوم")],
    ["na", T("Sodium", "الصوديوم")], ["k", T("Potassium", "البوتاسيوم")], ["hco3", T("Bicarbonates", "البيكربونات")],
    ["so4", T("Sulfates", "الكبريتات")], ["cl", T("Chlorures", "الكلوريد")], ["no3", T("Nitrates", "النترات")],
    ["f", T("Fluorures", "الفلوريد")], ["ph", T("pH", "درجة الحموضة pH"), ""],
  ];
  const over = (k, v) => k === "ph"
    ? (v < g.ph[0] || v > g.ph[1])
    : (g[k] != null && v > g[k]);
  const fmtv = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
  const head = entries.length > 1
    ? `<tr><th></th>${entries.map(e => `<th><bdi>${e.src}</bdi></th>`).join("")}</tr>`
    : "";
  const rows = ROWS.map(([k, label, unit = T("mg/L", "مغ/لتر")]) =>
    `<tr><td>${label}${unit ? ` <small>${unit}</small>` : ""}</td>` +
    entries.map(e => `<td class="cv${over(k, e[k]) ? " over" : ""}">${fmtv(e[k])}</td>`).join("") +
    `</tr>`).join("");
  const cats = [...new Set(entries.map(e => (AR ? TXT_AR.cats : COMPO.cats)[e.cat] || COMPO.cats[e.cat]))].join(" · ");
  const srcs = entries.length === 1 ? ` — <bdi>${entries[0].src}</bdi>` : "";
  return `<details class="compo">
    <summary>${T("Composition", "التركيبة")} <small>· ${T("résidu sec", "البقايا الجافة")} ${entries.map(e => fmtv(e.tds)).join(" / ")} ${T("mg/L", "مغ/لتر")}</small></summary>
    <table class="compo-table">${head}${rows}</table>
    <p class="compo-src">${cats}${srcs} · ${T(`valeurs <span class="over-demo">surlignées</span> au-dessus du
    repère OMS/UE · source : <a href="${COMPO.credit.url}" target="_blank" rel="noopener">${COMPO.credit.name}</a>`,
    `القيم <span class="over-demo">الملوّنة</span> أعلى من مرجع منظمة الصحة العالمية / الاتحاد الأوروبي · المصدر: <a href="${COMPO.credit.url}" target="_blank" rel="noopener">ديوان المياه المعدنية (ماي 2024)</a>`)}</p>
  </details>`;
}

/* stats ------------------------------------------------------------------ */
// fraîcheur des prix : date du dernier relevé RÉUSSI de chaque enseigne (statut_sources,
// écrit par collect_prices.py). Comparée à la date du jour du visiteur : même si tous les
// robots s'arrêtaient, le site préviendrait que les prix sont anciens.
// Enseignes suivies : seulement celles que GitHub lit seul chaque nuit (Otrity retiré le 23/10/2026 ; Monoprix revenu le 22/12/2026, lu sur Glovo,
// décision d'Ahmed : le site doit être autonome, sans relevé à la main ni depuis le PC).
const NOMS_SRC = { carrefour: "Carrefour", geant: "Géant", aziza: "Aziza", monoprix: "Monoprix" };
// enseignes dont les prix sont VUS SUR GLOVO, dans un seul magasin (Aziza de Gabès, 28/11/2026, « fais B » d'Ahmed) :
// mention écrite sous leur prix, pour ne pas les confondre avec les prix lus sur le site du magasin lui-même
const VIA = DATA.via || {};   // Monoprix (22/12/2026) : magasin de Sfax, sinon Tunis -> « lieu » = celui vraiment lu
const LIEUX_AR = { "Gabès": "قابس", "Sfax": "صفاقس", "Tunis": "تونس" };
const viaTxt = s => VIA[s] ? `<small class="offer-mag offer-via">${T(`prix vu sur ${VIA[s].site}, magasin de ${VIA[s].lieu}`, `سعر على ${isoAr(VIA[s].site)}، مغازة ${LIEUX_AR[VIA[s].lieu] || isoAr(VIA[s].lieu)}`)}</small>` : "";
// (statut_sources.<x>.manuel = source relevée à la main : jamais d'alerte de retard ; aucune aujourd'hui)
// logos officiels des enseignes (assets/logos/), affichés devant le nom du magasin.
// Géant : le logo est le mot « Géant » lui-même, il remplace le texte.
const LOGOS = {
  "Carrefour": { src: RACINE + "assets/logos/carrefour.png" },
  "Géant":     { src: RACINE + "assets/logos/geant.png", mot: true },
  "Aziza":     { src: RACINE + "assets/logos/aziza.png" },   // panier-cœur jaune du logo officiel (aziza.tn)
  // logo officiel (envoyé par Ahmed le 06/10/2026), le mot « MONOPRIX » blanc sur rouge
  "Monoprix":  { src: RACINE + "assets/logos/monoprix.png", mot: true },
};
function enseigne(nom){
  const l = LOGOS[nom];
  if (!l) return nom;
  if (l.mot) return `<img class="logo-ens logo-mot" src="${l.src}" alt="${nom}" title="${nom}">`;
  return `<span class="ens"><img class="logo-ens" src="${l.src}" alt="">${nom}</span>`;
}
// logo introuvable : on retire l'image (le nom reste écrit). Écouteur global en phase de capture
// (l'événement « error » d'une image ne remonte pas) : aucun gestionnaire écrit dans le HTML (attribut « on… »), interdit par la CSP.
document.addEventListener("error", e => {
  const t = e.target;
  if (t && t.matches && t.matches("img.logo-ens")) {
    if (t.classList.contains("logo-mot")) t.replaceWith(document.createTextNode(t.alt || ""));
    else t.remove();
  }
}, true);
const enseignes = liste => liste.map(enseigne).join(T(", ", "، "));
const STATUT = DATA.statut_sources || {};
const dateCourte = d => new Date(d + "T12:00:00").toLocaleDateString(LOC, { day: "numeric", month: AR ? "long" : "short" });
const joursDepuis = d => Math.floor((Date.now() - new Date(d + "T12:00:00")) / 864e5);
const enseignesAvecPrix = new Set(DATA.brands.flatMap(b => b.products.flatMap(p => Object.keys(p.prices))));
const derniersOk = Object.entries(STATUT)
  .filter(([k, s]) => s && s.dernier_ok && !s.manuel && enseignesAvecPrix.has(NOMS_SRC[k]))
  .map(([, s]) => s.dernier_ok).sort();
const derniereMaj = derniersOk.length ? derniersOk[derniersOk.length - 1] : DATA.updated;
const majCourte = dateCourte(derniereMaj);
(function alerteFraicheur(){
  const el = document.getElementById("alerte-maj");
  if (!el) return;
  let msg = "";
  if (!enseignesAvecPrix.size) {
    msg = T("⚠️ Les prix sont momentanément indisponibles : les sites des magasins n'ont pas pu être lus. Réessayez plus tard.",
            "⚠️ الأسعار غير متوفرة مؤقتًا: لم نتمكّن من قراءة مواقع المغازات. أعد المحاولة لاحقًا.");
  } else if (joursDepuis(derniereMaj) >= 3) {
    msg = T(`⚠️ Les prix n'ont pas pu être mis à jour depuis le ${majCourte} : ils sont peut-être dépassés.`,
            `⚠️ لم نتمكّن من تحديث الأسعار منذ ${majCourte}: قد تكون قديمة.`);
  } else {
    const enRetard = Object.entries(STATUT)
      // en retard = dernier relevé réussi il y a 2 jours ou plus (1 jour est normal : relevé la nuit)
      .filter(([k, s]) => s && s.dernier_ok && !s.manuel && joursDepuis(s.dernier_ok) >= 2 && enseignesAvecPrix.has(NOMS_SRC[k]))
      .map(([k, s]) => T(`${NOMS_SRC[k]} du ${dateCourte(s.dernier_ok)}`, `${isoAr(NOMS_SRC[k])} بتاريخ ${dateCourte(s.dernier_ok)}`));
    if (enRetard.length)
      msg = T(`ℹ️ Prix ${enRetard.join(", ")} (site momentanément indisponible).`, `ℹ️ أسعار ${enRetard.join("، ")} (الموقع غير متاح مؤقتًا).`);
  }
  el.textContent = msg;
  el.hidden = !msg;
})();
// petite ligne sous le titre : « Mis à jour le 29 sept. · 35 marques · 2 enseignes »
const nEnseignes = new Set(DATA.brands.flatMap(b => b.products.flatMap(p => Object.keys(p.prices)))).size;
document.getElementById("stats").textContent =
  T(`Mis à jour le ${majCourte} · ${DATA.brands.length} marques · ${nEnseignes} enseignes`,
    `تحديث ${majCourte} · ${DATA.brands.length} علامة · ${nEnseignes} مغازات`);

/* état global — au chargement : stikas de 1,5 L, les moins chères d'abord -- */
// filtres multi-sélection : listes vides = aucun filtre, tout est affiché
const state = { q:"", types:[], formats:["1.5"], sort:"prix15", mode:"stika", compareOpen:false };

// prix affiché selon l'unité choisie (stika = n × bouteille ; grands formats à l'unité)
const dispPrice = (v, liters) =>
  (state.mode === "stika" && liters <= GRAND_FORMAT) ? v * tailleStika(liters) : v;

/* comparateur 1.5L : seules les gagnantes (prix le moins cher) sont affichées,
   le classement complet se déroule à la demande ---------------------------- */
function renderCompare(){
  const rows = DATA.brands
    .map(b => ({name:b.name, p:brand15(b)}))
    .filter(r => r.p !== null)
    .sort((a,z) => a.p - z.p);
  const min = rows[0].p;
  const rankRow = (r, i) => `
    <div class="rank${r.p === min ? " cheapest" : ""}">
      <span class="rn">${i + 1}</span>
      <span class="rname">${r.name}</span>
      <span class="rprice">${fmtDT(dispPrice(r.p, 1.5))}</span>
    </div>`;
  const winners = rows.filter(r => r.p === min);
  const others = rows.filter(r => r.p !== min);
  const stika = state.mode === "stika";
  const winnerCard = r => `
    <div class="winner">
      <svg class="cup" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3h12v2h3v3c0 2.5-2 4.5-4.4 4.9A6 6 0 0 1 13 16.9V19h3v2H8v-2h3v-2.1a6 6 0 0 1-3.6-3A5 5 0 0 1 3 8V5h3V3zm-1 4v1a3 3 0 0 0 1.6 2.6A9 9 0 0 1 6 7H5zm14 0h-1a9 9 0 0 1-.6 3.6A3 3 0 0 0 19 8V7z"/>
      </svg>
      <span class="winner-name">${r.name}</span>
      <span class="winner-price">${fmtDT(stika ? r.p * 6 : r.p)} <small>${stika ? T("la stika (×6)", "الستيكة (×6)") : T("la bouteille", "القارورة")}</small></span>
    </div>`;
  const btnLabel = () => state.compareOpen
    ? T("Masquer le classement complet", "إخفاء الترتيب الكامل")
    : T(`Voir le classement complet (${rows.length} marques)`, `شاهد الترتيب الكامل (${rows.length} علامة)`);
  // sous la carte « La moins chère » du haut : seulement le classement complet, à la demande
  document.getElementById("compare").innerHTML =
    (others.length ? `
      <div id="compare-rest" ${state.compareOpen ? "" : "hidden"}>${rows.map(rankRow).join("")}</div>
      <div class="compare-toggle">
        <button type="button" id="compare-more" class="chipbtn">${btnLabel()}</button>
      </div>` : "");
  const btn = document.getElementById("compare-more");
  if (btn) btn.addEventListener("click", () => {
    state.compareOpen = !state.compareOpen;
    document.getElementById("compare-rest").hidden = !state.compareOpen;
    btn.textContent = btnLabel();
  });
}

/* Prix différent d'un magasin à l'autre de la même enseigne (idée 62, « fais » d'Ahmed, 25/12/2026) : « de 0,630 à 0,670 DT selon le
   magasin » sous le prix. Même calcul que fourchette() de tools/build_guides.py. Rien si le visiteur a choisi son Carrefour (son prix exact). */
function fourchette(p, s){
  if (s === "Carrefour" && MON_CARREFOUR) return null;
  const v = Object.values((p.par_mag && p.par_mag[s]) || {});
  if (v.length < 2) return null;
  const bas = Math.min(...v), haut = Math.max(...v);
  return haut - bas >= 0.001 && haut <= 2 * bas ? [bas, haut] : null;     // plus du double = erreur de saisie probable : rien d'affiché
}
const fourchetteTxt = (p, s) => {
  const f = fourchette(p, s);
  if (!f) return "";
  const [bas, haut] = f.map(v => fmtDT(dispPrice(v, p.liters)));
  return `<small class="offer-mag offer-ecart">${T(`de ${bas.replace(/ DT$/, "")} à ${haut} selon le magasin`, `من ${bas.replace(/ د\.ت$/, "")} إلى ${haut} حسب المغازة`)}</small>`;
};

/* cartes marques --------------------------------------------------------- */

function prodRow(p, b){
  const best = bestStores(p);
  const multi = Object.keys(p.prices).length > 1;
  const offers = Object.entries(p.prices)
    .sort((a,z) => a[1] - z[1])
    .map(([s,v]) => `<span class="offer${multi && best.includes(s) ? " best" : ""}">
        <span class="store">${enseigne(s)}</span><span class="p">${fmtDT(dispPrice(v, p.liters))}</span></span>` +
        // vendu dans une partie des magasins seulement (Carrefour, Géant : stock différent d'un magasin à l'autre)
        (p.magasins && p.magasins[s] ? `<small class="offer-mag">${T(`dans ${p.magasins[s][0]} magasin${p.magasins[s][0] > 1 ? "s" : ""} sur ${p.magasins[s][1]}`, `في ${p.magasins[s][0]} مغازة من ${p.magasins[s][1]}`)}</small>` : "") +
        fourchetteTxt(p, s) +
        viaTxt(s))
    .join("") +
    // enseignes vérifiées aujourd'hui qui ne vendent pas ce format (collect_prices.py, 23/10/2026)
    (p.non_dispo || []).map(s => `<span class="offer na">
        <span class="store">${enseigne(s)}</span><span class="p">${T("non disponible", "غير متوفر")}</span></span>`).join("");
  const label = (AR ? (p.liters >= 1 ? litresTxt(p.liters) : `${Math.round(p.liters * 100)} صل`) : p.format) +
                (p.flavor ? ` <small>· <bdi>${p.flavor}</bdi></small>` : "") +
                (p.category === "gazeuse" ? ` <small>· ${T("gazeuse", "غازي")}</small>` : "");
  const stika = state.mode === "stika" && p.liters <= GRAND_FORMAT;
  const unite = stika ? `<small class="nb">${T("stika", "ستيكة")} ×${tailleStika(p.liters)}</small>`
    : (state.mode === "stika" ? `<small class="nb">${T("à l'unité", "بالوحدة")}</small>` : "");
  const add = `<button type="button" class="addbtn" title="${T("Ajouter à la commande", "أضف إلى الطلبية")}"
      aria-label="${T(`Ajouter ${b.name} ${p.format} à la commande`, `أضف ${b.name} ${litresTxt(p.liters)} إلى الطلبية`)}"
      data-bid="${b.id}" data-liters="${p.liters}" data-category="${p.category}" data-flavor="${p.flavor || ""}">+</button>`;
  return `<tr><td class="addc">${add}</td><td class="fmt">${label}${unite ? "<br>" + unite : ""}</td>
    <td><span class="offer-list">${offers}</span></td></tr>`;
}

/* LA RÉPONSE EN HAUT DE PAGE : la stika (ou bouteille) 1,5 L la moins chère + top 5 */
function meilleur15(b){
  const c = b.products.filter(p => plain(p) && p.category === "plate" && Math.abs(p.liters - 1.5) < .01
                                && Object.keys(p.prices).length);
  if (!c.length) return null;
  const p = c.reduce((a, z) => minPrice(z) < minPrice(a) ? z : a);
  return { prix: minPrice(p), magasins: bestStores(p) };
}
function renderTop(){
  const box = document.getElementById("top-reponse");
  if (!box) return;
  // une ligne par magasin (demande d'Ahmed) : deux magasins au même prix = deux lignes
  const rows = DATA.brands.flatMap(b => {
    const m = meilleur15(b);
    return m ? m.magasins.map(s => ({ b, m: { prix: m.prix, magasins: [s] } })) : [];
  }).sort((a, z) => a.m.prix - z.m.prix);
  if (!rows.length){ box.hidden = true; return; }
  const stika = state.mode === "stika";
  const prix = v => fmtDT(stika ? v * 6 : v);
  const unite = stika ? T("Stika (6 × 1,5 L)", "ستيكة (6 × 1,5 لتر)") : T("Bouteille 1,5 L", "قارورة 1,5 لتر");
  const [g] = rows;
  box.innerHTML = `
    <div class="top-carte">
    <a class="top-gagnant" href="#m-${g.b.id}">
      <span class="top-label"><svg class="ic-goutte" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s-6.5 8.4-6.5 12.6a6.5 6.5 0 0 0 13 0C18.5 11.4 12 3 12 3z"/></svg>${T("La moins chère aujourd'hui", "الأرخص اليوم")}</span>
      <span class="top-ligne"><b class="top-nom">${g.b.name}</b>
        <b class="top-prix">${prix(g.m.prix)}</b></span>
      <span class="top-detail">${unite} – ${enseignes(g.m.magasins)}${g.m.magasins.some(m => VIA[m]) ? T(" (prix vu sur Glovo)", " (سعر على \u2068Glovo\u2069)") : ""}</span>
    </a>
    <!-- petit bouton de partage WhatsApp, posé sous le prix (dans la carte verte) -->
    <a class="top-partage" target="_blank" rel="noopener" aria-label="${T("Partager sur WhatsApp", "شارك على واتساب")}" title="${T("Partager sur WhatsApp", "شارك على واتساب")}" href="https://wa.me/?text=${encodeURIComponent(T(
      `💧 L'eau la moins chère aujourd'hui : ${g.b.name} ${prix(g.m.prix)} ${stika ? "la stika" : "la bouteille"} (chez ${g.m.magasins.join(", ")}). Comparez toutes les marques : https://prix-eau.clicvia.com/`,
      `💧 أرخص ماء اليوم: ${isoAr(g.b.name)} ${prix(g.m.prix)} ${stika ? "للستيكة" : "للقارورة"} (في ${isoAr(g.m.magasins.join(", "))}). قارن كل العلامات: https://prix-eau.clicvia.com/ar/`))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>${T("Partager", "شارك")}</a>
    </div>
    <ol class="top-liste" start="2">${rows.slice(1, 5).map(r => `
      <li><a href="#m-${r.b.id}"><span class="top-n">${r.b.name}</span>
        <span class="top-p">${prix(r.m.prix)}</span><small class="top-ens">${r.m.magasins.map(m => `<span>${enseigne(m)}${VIA[m] ? ` <small>(${isoAr("Glovo")})</small>` : ""}</span>`).join("")}</small></a></li>`).join("")}
    </ol>
`;
  box.hidden = false;
}

// photo de la bouteille ; photo libre (Open Food Facts…) : crédit obligatoire juste dessous
function photoMarque(b){
  const img = `<img src="${RACINE}${b.img}" alt="${T("Bouteille", "قارورة")} ${b.name}" loading="lazy">`;
  const c = b.img_credit;
  if (!c) return img;
  return `<figure class="photo-libre">${img}<figcaption class="credit-photo">` +
    `<a href="${c.page}" target="_blank" rel="noopener">${T("Photo", "صورة")} : ${c.source}</a>, ` +
    `<a href="${c.licence_url}" target="_blank" rel="license noopener">CC BY-SA</a></figcaption></figure>`;
}

function card(b, prods){
  const meta = [];
  if (b.source) meta.push(T(`Source : <b>${b.source}</b>`, `العين: <b><bdi>${b.source}</bdi></b>`));
  if (b.company) meta.push(AR ? `<bdi>${b.company}</bdi>` : `${b.company}`);
  if (b.depuis) meta.push(T(`Commercialisée depuis <b>${b.depuis}</b>`, `في السوق منذ <b>${b.depuis}</b>`));
  if (b.note && (!AR || TXT_AR.notes[b.id])) meta.push(AR ? TXT_AR.notes[b.id] : b.note);   // note sans traduction : pas sur la page arabe
  const badges = b.types.map(t =>
    `<span class="badge${t === "gazeuse" ? " gaz" : ""}">${t === "gazeuse" ? T("Gazeuse", "غازي") : T("Plate", "عادي")}</span>`).join("");
  return `<article class="card" id="m-${b.id}">
    <div class="card-head">
      ${b.img ? photoMarque(b) : ""}
      <div class="id"><h3><a class="marque-lien" href="marque/${b.id}/">${b.name}</a></h3><div class="badges">${badges}</div></div>
    </div>
    ${meta.length ? `<div class="meta">${meta.join(" · ")}</div>` : ""}
    ${compoBlock(b)}
    ${prods.length ? `<table class="prices">
      <tr><th></th><th>${T("Format", "الحجم")}</th>${state.mode === "stika"
        ? `<th>${T("Prix stika par enseigne", "سعر الستيكة حسب المغازة")}</th>`
        : `<th>${T("Prix bouteille par enseigne", "سعر القارورة حسب المغازة")}</th>`}</tr>
      ${prods.slice().sort((a,z) =>
          (a.liters - z.liters) ||
          ((a.category === "gazeuse") - (z.category === "gazeuse")) ||
          (a.flavor || "").localeCompare(z.flavor || "")
        ).map(p => prodRow(p, b)).join("")}
    </table>` : `<div class="noprice">
      <button type="button" class="addbtn" title="${T("Commander (prix à confirmer)", "اطلب (السعر يُؤكَّد لاحقًا)")}"
        aria-label="${T(`Ajouter ${b.name} à la commande, prix à confirmer sur WhatsApp`, `أضف ${b.name} إلى الطلبية، السعر يُؤكَّد على واتساب`)}"
        data-generic="${b.id}">+</button>
      <span>${T("Prix non disponible pour le moment dans les enseignes suivies", "السعر غير متوفر حاليًا في المغازات المتابَعة")}${COMMANDE_OUVERTE ? T(" — commandez, le prix vous sera confirmé sur WhatsApp", " — اطلب، وسنؤكّد لك السعر على واتساب") : ""}.</span>
    </div>`}
    ${signalesBlock(b)}
  </article>`;
}

/* prix signalés par les visiteurs (data/signalements.js, vérifiés à la main) :
   affichés 30 jours avec leur date, hors calcul du moins cher --------------- */
const SIGNALES = window.EAUX_SIGNALES || [];
const JOURS_SIGNALE = 30;
/* liste des derniers prix signalés (section « Signaler un prix vu en magasin ») */
function renderDerniersSignales(){
  const box = document.getElementById("sig-derniers");
  if (!box) return;
  const now = new Date(DATA.updated + "T12:00:00");
  const recents = SIGNALES
    .filter(s => (now - new Date(s.date + "T12:00:00")) / 864e5 <= JOURS_SIGNALE)
    .sort((a, z) => z.date.localeCompare(a.date));
  if (!recents.length){
    box.innerHTML = `<p class="sig-vide">${T("Aucun prix signalé ces 30 derniers jours : soyez le premier !", "لا سعر مبلَّغ عنه في الأيام الثلاثين الأخيرة: كن الأول!")}</p>`;
    return;
  }
  const nomMarque = id => (DATA.brands.find(b => b.id === id) || {}).name || id;
  box.innerHTML = `<p class="sig-titre">${T("Derniers prix signalés par les visiteurs", "آخر الأسعار التي بلّغ عنها الزوار")}</p><ul>` + recents.map(s => {
    const stika = state.mode === "stika" && s.litres <= GRAND_FORMAT;
    const vu = dateCourte(s.date);
    return `<li><b><bdi>${s.marque || nomMarque(s.id)}</bdi> ${litresTxt(s.litres)}${s.type === "gazeuse" ? T(" gazeuse", " غازي") : ""}</b>
      · ${enseigne(s.magasin)}${s.lieu ? ` <small>(<bdi>${s.lieu}</bdi>)</small>` : ""} :
      <b class="sig-prix">${fmtDT(dispPrice(s.prix, s.litres))}</b>${stika ? T(" la stika", " للستيكة") : ""}
      <small>· ${T("vu le", "شوهد يوم")} ${vu}${s.nb > 1 ? T(` · confirmé par ${s.nb} visiteurs`, ` · أكّده ${s.nb} زوار`) : ""}</small></li>`;
  }).join("") + `</ul>`;
}

function signalesBlock(b){
  const now = new Date(DATA.updated + "T12:00:00");
  const recents = SIGNALES
    .filter(s => s.id === b.id && (now - new Date(s.date + "T12:00:00")) / 864e5 <= JOURS_SIGNALE)
    .sort((a, z) => z.date.localeCompare(a.date));
  const lignes = recents.map(s => {
    const stika = state.mode === "stika" && s.litres <= GRAND_FORMAT;
    const vu = dateCourte(s.date);
    return `<li>${enseigne(s.magasin)}${s.lieu ? ` <small>(<bdi>${s.lieu}</bdi>)</small>` : ""} · ${litresTxt(s.litres)}${s.type === "gazeuse" ? T(" gazeuse", " غازي") : ""} :
      <b>${fmtDT(dispPrice(s.prix, s.litres))}</b>${stika ? T(" la stika", " للستيكة") : ""} <small>· ${T("vu le", "شوهد يوم")} ${vu}${s.nb > 1 ? T(` · confirmé par ${s.nb} visiteurs`, ` · أكّده ${s.nb} زوار`) : ""}</small></li>`;
  }).join("");
  return `<div class="signales">
    ${lignes ? `<p class="sig-titre">📍 ${T("Prix signalés par les visiteurs", "أسعار بلّغ عنها الزوار")}</p><ul>${lignes}</ul>` : ""}
    <button type="button" class="sig-btn" data-signaler="${b.id}">📍 ${T("Signaler un prix vu en magasin", "بلّغ عن سعر رأيته في المغازة")}</button>
  </div>`;
}

// nature officielle de l'eau (Office du Thermalisme, via composition.js)
const NATURES = { "1": "minerale", "2": "source", "3": "table" };
function brandNature(b){
  const w = COMPO.waters[b.id];
  return w && w[0] ? NATURES[String(w[0].cat)] : null;
}

// recherche sans tenir compte des accents ni des majuscules (« delice » trouve « Délice »)
const sansAccent = s => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
// recherche « au son » (règle commune § 27, 18/10/2026, demande d'Ahmed) : « Saffia » = « Safia », « Maroua » = « Marwa »,
// Jerba = Djerba… (assets/son.js, outil commun copié tel quel). L'ancienne recherche (nom qui contient le texte) reste valable.
const SON = window.sonRecherche;
const trouveMarque = (nom, tape) => sansAccent(nom).includes(sansAccent(tape.trim())) || (!!SON && SON.trouve(SON.cle(nom), tape));

function render(){
  const q = sansAccent(state.q.trim());
  // quand on cherche une marque par son nom : elle s'affiche toujours, avec TOUS ses formats,
  // même si les filtres (format 1,5 L par défaut, type d'eau) l'auraient cachée
  const recherche = q.length > 0;
  const fmtsSel = FORMATS.filter(f => state.formats.includes(f.id));
  const fmtOk = p => !fmtsSel.length || fmtsSel.some(f => f.test(p));
  const natSel = state.types.filter(t => t !== "gazeuse");
  const gazSel = state.types.includes("gazeuse");
  const sansType = !state.types.length;
  let list = DATA.brands
    .map(b => {
      const parNature = sansType || natSel.includes(brandNature(b));
      // exception eau traitée : quand le filtre « Traitée » est actif, on montre
      // tous ses formats (aucune eau de table n'existe en 1,5 L, le format par défaut)
      const sansFmt = (natSel.includes("table") && brandNature(b) === "table")
        // tri par minéralité (résidu sec) : on compare les EAUX, pas les bouteilles → aucun format ne retire
        // une marque (ex. Hayet, la moins minéralisée, n'est vendue qu'en 1 L : elle doit rester 1re)
        || state.sort === "tds";
      return { b, parNature, prods: b.products.filter(p =>
        Object.keys(p.prices).length > 0 &&
        (recherche || ((sansFmt || fmtOk(p)) && (parNature || (gazSel && p.category === "gazeuse"))))) };
    })
    .filter(({ b, parNature, prods }) => {
      if (recherche) return trouveMarque(b.name, state.q);
      const typeOk = parNature || (gazSel && b.types.includes("gazeuse"));
      if (!typeOk) return false;
      if (!b.products.length)  // marque sans prix relevé : toujours affichée
        return true;
      return prods.length > 0;
    });
  const key = { prix15: brand15, prixL: brandPerL, tds: brandTds }[state.sort];
  // les marques sans aucun prix affiché restent toujours en bas, quel que soit le tri
  // recherche (règle commune § 27.8, 19/10/2026) : le nom EXACT d'abord (« Safia » avant « Safia Light »), puis les noms qui
  // CONTIENNENT le texte tapé, puis les ressemblances « au son » ; ensuite le tri choisi
  const rang = b => !recherche ? 0 : sansAccent(b.name).trim() === q ? 0 : sansAccent(b.name).includes(q) ? 1 : 2;
  list = list.slice().sort((a,z) =>
    (rang(a.b) - rang(z.b)) ||
    (!a.prods.length - !z.prods.length) ||
    (key ? (key(a.b) ?? 9999) - (key(z.b) ?? 9999)
         : a.b.name.localeCompare(z.b.name, "fr")));
  document.getElementById("grid").innerHTML = list.map(({ b, prods }) => card(b, prods)).join("");
  document.getElementById("empty").hidden = list.length > 0;
  renderBaisses();
  renderDerniersSignales();
  renderTop();
}

/* bandeau « Baisses de prix du jour » : affiché seulement si les baisses
   datent du relevé affiché (data/baisses.js, écrit par tools/price_drops.py) */
function renderBaisses(){
  const B = window.EAUX_BAISSES, box = document.getElementById("baisses-list");
  if (!B || B.date !== DATA.updated || !B.baisses.length){ box.hidden = true; return; }
  const ligne = x => {
    const nom = AR ? `<bdi>${x.marque}</bdi> ${x.format.replace(".", ",").replace(/ ?L$/, " لتر")}${x.gazeuse ? " غازي" : ""}${x.saveur ? " <bdi>" + x.saveur + "</bdi>" : ""}`
                   : `${x.marque} ${x.format.replace(".", ",")}${x.gazeuse ? " gazeuse" : ""}${x.saveur ? " " + x.saveur : ""}`;
    // toujours le prix de la stika (bidons et bonbonnes : prix à l'unité)
    const n = x.litres <= GRAND_FORMAT ? tailleStika(x.litres) : 1;
    return `<li><b>${n > 1 ? T("Stika ", "ستيكة ") : ""}${nom}</b>${n > 1 ? ` <small>(×${n})</small>` : ""} ${T("chez", "في")} ${isoAr(x.enseigne)} :
      <s>${fmtDT(x.avant * n)}</s> → <b class="bx-p">${fmtDT(x.prix * n)}</b>
      <span class="bx-pct">−${String(x.pct).replace(".", ",")} %</span></li>`;
  };
  const top = B.baisses.slice(0, 3), reste = B.baisses.slice(3);
  box.innerHTML = `<h2>📉 ${T("Baisses de prix aujourd'hui", "تخفيضات الأسعار اليوم")}</h2><ul>${top.map(ligne).join("")}</ul>` +
    (reste.length ? `<details><summary>+ ${T(`${reste.length} autre${reste.length > 1 ? "s" : ""} baisse${reste.length > 1 ? "s" : ""}`, `${reste.length} تخفيضات أخرى`)}</summary><ul>${reste.map(ligne).join("")}</ul></details>` : "");
  box.hidden = false;
}

document.getElementById("q").addEventListener("input", e => { state.q = e.target.value; render(); });
document.getElementById("sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
// filtres multi-sélection : chaque puce s'active/se désactive au clic ;
// aucune puce active = pas de filtre (tout est affiché)
document.querySelectorAll("#controls .chipbtn[data-type]").forEach(btn => btn.addEventListener("click", () => {
  btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") !== "true");
  state.types = [...document.querySelectorAll('#controls .chipbtn[aria-pressed="true"]')]
    .map(x => x.dataset.type);
  render();
}));

// puces de filtre par format de bouteille (1,5 L actif au chargement)
document.getElementById("format-controls").innerHTML = FORMATS.map(f =>
  `<button class="chipbtn" data-format="${f.id}" aria-pressed="${state.formats.includes(f.id)}">${f.nom}</button>`).join("") +
  `<button class="chipbtn chip-help" id="format-help" aria-label="${T("Comprendre les formats de bouteille", "ما هي أحجام القوارير؟")}" title="${T("Comprendre les formats de bouteille", "ما هي أحجام القوارير؟")}">?</button>`;
document.querySelectorAll("#format-controls .chipbtn[data-format]").forEach(btn => btn.addEventListener("click", () => {
  btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") !== "true");
  state.formats = [...document.querySelectorAll('#format-controls .chipbtn[data-format][aria-pressed="true"]')]
    .map(x => x.dataset.format);
  render();
}));

// bascule Stika / Bouteille (stika par défaut : l'eau s'achète en stika)
document.querySelectorAll("#mode-controls .chipbtn").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll("#mode-controls .chipbtn").forEach(x => x.setAttribute("aria-pressed", x === btn));
  state.mode = btn.dataset.mode;
  renderCompare(); render();
}));

/* barre des filtres : 3 boutons (Stika/Bouteille, Type d'eau, Format) ----
   chaque bouton ouvre son panneau ; le texte du bouton montre le choix actuel */
const NOMS_TYPES = AR ? { minerale:"معدني", source:"ماء عين", table:"معالَج", gazeuse:"غازي" } : { minerale:"Minérale", source:"Source", table:"Traitée", gazeuse:"Gazeuse" };
function majBoutonsFiltres(){
  const stika = state.mode === "stika";
  document.getElementById("dd-mode-txt").textContent = stika ? T("Stika", "ستيكة") : T("Bouteille", "قارورة");
  document.getElementById("dd-mode-ic").src = `${RACINE}assets/icons/${stika ? "stika-pack" : "bouteille"}.png`;
  document.getElementById("dd-mode-btn").classList.toggle("dd-stika", stika);
  const t = state.types;
  document.getElementById("dd-type-txt").textContent =
    !t.length ? T("Type d'eau", "نوع الماء") : t.length === 1 ? NOMS_TYPES[t[0]] : T(`${t.length} types`, `${t.length} أنواع`);
  document.getElementById("dd-type-btn").classList.toggle("dd-actif", t.length > 0);
  const f = FORMATS.filter(x => state.formats.includes(x.id));
  document.getElementById("dd-format-txt").textContent =
    !f.length ? T("Format", "الحجم") : f.length === 1 ? f[0].nom : T(`${f.length} formats`, `${f.length} أحجام`);
}
const ddPaires = ["mode", "type", "format"].map(k =>
  [document.getElementById(`dd-${k}-btn`), document.getElementById(`dd-${k}`)]);
function fermerPanneaux(sauf){
  ddPaires.forEach(([b, p]) => { if (p !== sauf){ p.hidden = true; b.setAttribute("aria-expanded", "false"); } });
}
ddPaires.forEach(([b, p]) => b.addEventListener("click", () => {
  fermerPanneaux(p);
  p.hidden = !p.hidden;
  b.setAttribute("aria-expanded", String(!p.hidden));
}));
// clic ailleurs ou touche Échap : on ferme
document.addEventListener("click", e => { if (!e.target.closest(".dd")) fermerPanneaux(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") fermerPanneaux(); });
// Stika / Bouteille : un seul choix possible, le panneau se ferme tout de suite
document.querySelectorAll("#mode-controls .chipbtn").forEach(btn => btn.addEventListener("click", () => fermerPanneaux()));
document.querySelectorAll("#controls .chipbtn[data-type], #format-controls .chipbtn[data-format], #mode-controls .chipbtn")
  .forEach(btn => btn.addEventListener("click", majBoutonsFiltres));
majBoutonsFiltres();

document.getElementById("sort").value = state.sort;   // tri par prix croissant au chargement
renderCompare();
render();

/* FAQ : garder les chiffres à jour avec les données du jour ---------------- */
(function(){
  const rows = DATA.brands
    .map(b => ({name:b.name, p:brand15(b)}))
    .filter(r => r.p !== null)
    .sort((a,z) => a.p - z.p);
  if (!rows.length) return;
  const min = rows[0].p;
  const winners = rows.filter(r => r.p === min).map(r => r.name);
  const list = winners.length > 1
    ? winners.slice(0, -1).join(T(", ", "، ")) + T(" et ", " و") + winners[winners.length - 1]
    : winners[0];
  const el = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
  el("faq-min", fmtDT(min));
  el("faq-min-stika", fmtDT(min * 6));
  el("faq-winners", list);
  // question « prix d'une stika » : mêmes données, exprimées en stika
  const max = rows[rows.length - 1].p;
  el("faq-stika-prix", fmtDT(min * 6));
  el("faq-stika-marques", list);
  el("faq-stika-min", fmtDT(min * 6));
  el("faq-stika-max", fmtDT(max * 6));
})();

/* évolution des prix (data/historique.js, régénéré chaque jour) ----------- */
(function renderHisto(){
  const box = document.getElementById("histo");
  const H = window.EAUX_HISTO;
  if (!box) return;
  if (!H || !H.serie || !H.serie.length){ document.getElementById("histo-section").hidden = true; return; }
  const pts = H.serie;
  const W = 640, HT = 210, m = { t: 24, r: 20, b: 30, l: 48 };
  const iw = W - m.l - m.r, ih = HT - m.t - m.b;
  const vals = pts.map(p => p.stika15);
  const vLo = Math.min(...vals), vHi = Math.max(...vals);
  const pad = Math.max((vHi - vLo) * 0.35, 0.15);
  const lo = vLo - pad, hi = vHi + pad;
  const x = i => m.l + (pts.length === 1 ? iw / 2 : i * iw / (pts.length - 1));
  const y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
  const dShort = s => new Date(s + "T12:00:00").toLocaleDateString(LOC, { day: "numeric", month: "short" });
  const ticks = [vLo, (vLo + vHi) / 2, vHi].filter((v, i, a) => a.indexOf(v) === i);
  const grid = ticks.map(v => `
    <line class="gline" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="ax" x="${m.l - 6}" y="${y(v) + 3.5}" text-anchor="end">${v.toLocaleString("fr-FR", {minimumFractionDigits: 2})}</text>`).join("");
  const step = Math.max(1, Math.ceil(pts.length / 7));
  const xlabels = pts.map((p, i) => (i % step === 0 || i === pts.length - 1)
    ? `<text class="ax" x="${x(i)}" y="${HT - 8}" text-anchor="middle">${dShort(p.date)}</text>` : "").join("");
  const path = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.stika15).toFixed(1)}`).join(" ");
  const marks = pts.map((p, i) => `<circle class="pt" data-i="${i}" cx="${x(i).toFixed(1)}" cy="${y(p.stika15).toFixed(1)}" r="4"/>`).join("");
  const last = pts[pts.length - 1];
  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${HT}" role="img" aria-label="${T("Prix de la stika 1,5 L la moins chère, jour par jour", "سعر أرخص ستيكة 1,5 لتر، يومًا بيوم")}" dir="ltr">
      ${grid}
      <path class="serie" d="${path}"/>
      ${marks}
      <text class="val" x="${x(pts.length - 1).toFixed(1)}" y="${(y(last.stika15) - 10).toFixed(1)}"
        text-anchor="${pts.length > 3 ? "end" : "middle"}">${fmtDT(last.stika15)}</text>
      ${xlabels}
    </svg>
    <div class="histo-tip" id="histo-tip" hidden></div>
    <details class="histo-table">
      <summary>${T("Voir les valeurs", "شاهد القيم")}</summary>
      <table>
        <tr><th>${T("Date", "التاريخ")}</th><th>${T("Stika 1,5 L la moins chère", "أرخص ستيكة 1,5 لتر")}</th><th>${T("Marque(s)", "العلامة")}</th></tr>
        ${pts.map(p => `<tr><td>${dShort(p.date)}</td><td>${fmtDT(p.stika15)}</td><td>${p.marques.join(", ")}</td></tr>`).join("")}
      </table>
    </details>`;
  const tip = document.getElementById("histo-tip");
  box.querySelectorAll(".pt").forEach(c => {
    const show = () => {
      const p = pts[+c.dataset.i];
      tip.innerHTML = `<b>${fmtDT(p.stika15)}</b> ${T("la stika", "للستيكة")} · ${dShort(p.date)}<br><small>${p.marques.join(", ")}</small>`;
      const r = c.getBoundingClientRect(), b = box.getBoundingClientRect();
      tip.hidden = false;
      tip.style.left = Math.min(Math.max(r.left - b.left, 60), b.width - 80) + "px";
      tip.style.top = (r.top - b.top - 8) + "px";
    };
    c.addEventListener("mouseenter", show);
    c.addEventListener("click", show);
    c.addEventListener("mouseleave", () => { tip.hidden = true; });
  });
})();

/* intro + FAQ : nombre et liste des marques suivant les données du jour ---- */
(function(){
  const noms = DATA.brands.map(b => b.name);
  const el = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
  el("intro-autres", T(`${Math.max(noms.length - 5, 0)} autres marques`, `${Math.max(noms.length - 5, 0)} علامات أخرى`));
  el("faq-nb-marques", noms.length);
  el("faq-marques-liste", noms.length > 1
    ? noms.slice(0, -1).join(T(", ", "، ")) + T(" et ", " و") + noms[noms.length - 1]
    : noms.join(""));
})();

/* footer ----------------------------------------------------------------- */
const NOMS_SOURCES_AR = { "Carrefour Tunisie": "Carrefour", "Géant Drive Tunisie": "Géant Drive", "Aziza (prix vus sur Glovo, magasin de Gabès)": "Aziza (Glovo، قابس)", "Monoprix (prix vus sur Glovo, magasin de Sfax)": "Monoprix (Glovo، صفاقس)", "Monoprix (prix vus sur Glovo, magasin de Tunis)": "Monoprix (Glovo، تونس)", "Wikipédia — Eaux minérales en Tunisie": "ويكيبيديا (بالفرنسية)" };
const dateLongue = new Date(DATA.updated + "T12:00:00").toLocaleDateString(LOC, {day:"numeric",month:"long",year:"numeric"});
const liensSources = DATA.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${AR ? (NOMS_SOURCES_AR[s.name] || s.name.split(" ")[0]) : s.name}</a>`).join(" · ");
document.getElementById("foot").innerHTML = T(
  `Prix indicatifs relevés le ${dateLongue}
   sur les boutiques en ligne — ils peuvent varier selon le magasin et la date. Sources :
   ${liensSources}.
   Projet personnel — les visuels de bouteilles proviennent des catalogues des enseignes
   (photos de quelques marques : Open Food Facts, licence CC BY-SA, crédit sous chaque photo) ;
   les noms, marques et logos des enseignes appartiennent à leurs propriétaires.`,
  `أسعار تقريبية مقروءة يوم ${dateLongue} من المتاجر الإلكترونية — قد تتغيّر حسب المغازة والتاريخ. المصادر:
   ${liensSources}.
   مشروع شخصي — صور القوارير مأخوذة من كتالوجات المغازات (صور بعض العلامات: Open Food Facts، رخصة CC BY-SA، المصدر تحت كل صورة)؛
   أسماء المغازات وعلاماتها وشعاراتها ملك لأصحابها.`);

/* ========================================================================= */
/* Commande : panier + envoi WhatsApp                                        */
/* ========================================================================= */
const WHATSAPP = "21624321390";
const CART_KEY = "eaux_commande";

let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} };

function findProduct(bid, liters, category, flavor){
  const b = DATA.brands.find(x => x.id === bid);
  if (!b) return null;
  if (liters == null) return { b, p: null };  // commande générique : marque sans prix relevé
  const p = b.products.find(x =>
    Math.abs(x.liters - liters) < .001 && x.category === category && (x.flavor || "") === (flavor || ""));
  return p ? {b, p} : null;
}

function addToCart(bid, liters, category, flavor){
  const found = findProduct(bid, liters, category, flavor);
  if (!found) return;
  // unité : celle du mode affiché (stika par défaut) ; bouteille pour les grands formats
  const unit = (liters <= GRAND_FORMAT && state.mode === "stika") ? "stika" : "bouteille";
  const key = [bid, liters, category, flavor || "", unit].join("|");
  const item = cart.find(x => x.key === key);
  if (item) item.qty += 1;
  else cart.push({ key, bid, liters, category, flavor: flavor || "", unit, qty: 1 });
  saveCart(); renderCartBar(); renderOrderItems();
}

// marque sans prix relevé : on commande quand même, le prix sera confirmé sur WhatsApp
function addGenericToCart(bid){
  const b = DATA.brands.find(x => x.id === bid);
  if (!b) return;
  const key = [bid, "generique"].join("|");
  const item = cart.find(x => x.key === key);
  if (item) item.qty += 1;
  else cart.push({ key, bid, liters: null, category: null, flavor: "", unit: "generique", qty: 1 });
  saveCart(); renderCartBar(); renderOrderItems();
}

function unitLabel(item){
  if (item.unit === "generique") return T("au choix", "حسب الاختيار");
  return item.unit === "stika" ? T(`stika (${tailleStika(item.liters)} bouteilles)`, `ستيكة (${tailleStika(item.liters)} قوارير)`) : T("bouteille", "قارورة");
}

function cartLines(){
  return cart.map(item => {
    const found = findProduct(item.bid, item.liters, item.category, item.flavor);
    if (!found) return null;
    return { ...item, nom: found.b.name, format: found.p ? (AR ? litresTxt(found.p.liters) : found.p.format) : T("(format à confirmer)", "(الحجم يُؤكَّد لاحقًا)"),
             gaz: item.category === "gazeuse", unitLabel: unitLabel(item) };
  }).filter(Boolean);
}

function renderCartBar(){
  const bar = document.getElementById("cartbar");
  const lines = cartLines();
  const n = lines.reduce((s, l) => s + l.qty, 0);
  bar.hidden = n === 0;
  document.body.classList.toggle("has-cart", n > 0);
  if (n){
    document.getElementById("cartbar-info").innerHTML =
      T(`${n} article${n > 1 ? "s" : ""} · commande bientôt disponible`, `${n} منتوج · الطلب متاح قريبًا`);
    document.getElementById("cart-open").innerHTML =
      `${T("Commander", "اطلب")} 🛒 <span class="cart-count">${n}</span>`;
  }
}

function renderOrderItems(){
  const box = document.getElementById("order-items");
  const lines = cartLines();
  if (!lines.length){
    box.innerHTML = `<p class="order-empty">${T("Votre commande est vide — ajoutez des produits avec le bouton +.", "طلبيتك فارغة — أضف منتوجات بزر +.")}</p>`;
    document.getElementById("order-total").textContent = "";
    return;
  }
  box.innerHTML = lines.map(l => `
    <div class="order-item">
      <span class="oi-name"><bdi>${l.nom}</bdi> ${l.format}${l.gaz ? T(" gazeuse", " غازي") : ""}${l.flavor ? " " + l.flavor : ""}
        ${l.liters != null && l.liters <= GRAND_FORMAT ? `<select class="oi-unit" data-unit="${l.key}" aria-label="${T("Unité", "الوحدة")}">
          <option value="stika"${l.unit === "stika" ? " selected" : ""}>${T(`stika (${tailleStika(l.liters)} bouteilles)`, `ستيكة (${tailleStika(l.liters)} قوارير)`)}</option>
          <option value="bouteille"${l.unit === "bouteille" ? " selected" : ""}>${T("bouteille à l'unité", "قارورة بالوحدة")}</option>
        </select>` : `<small>${l.unitLabel}</small>`}</span>
      <span class="qty">
        <button type="button" data-dec="${l.key}" aria-label="${T(`Une ${l.unitLabel} de moins`, "واحد أقل")}">−</button>
        <b>${l.qty}</b>
        <button type="button" data-inc="${l.key}" aria-label="${T(`Une ${l.unitLabel} de plus`, "واحد أكثر")}">+</button>
      </span>
    </div>`).join("");
  document.getElementById("order-total").innerHTML =
    T(`Les prix affichés sur le site sont ceux des grandes surfaces, mis à jour chaque jour,
     à titre indicatif. Le prix final peut varier selon la disponibilité : nous vous le
     confirmons sur WhatsApp avec les frais de livraison.`,
      "الأسعار المعروضة في الموقع هي أسعار المغازات الكبرى، تُحدَّث كل يوم، للإرشاد فقط. السعر النهائي قد يتغيّر حسب التوفّر: نؤكّده لك على واتساب مع مصاريف التوصيل.");
}

let geoPos = null;          // position CONFIRMÉE par le client (sinon null)
let geoMap = null, geoMarker = null;

// Leaflet (carte OpenStreetMap) chargé seulement au premier clic sur « Me localiser »
function loadLeaflet(){
  if (window.L) return Promise.resolve();
  return new Promise((ok, ko) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    js.onload = ok; js.onerror = ko;
    document.head.appendChild(js);
  });
}

function showGeoMap(lat, lng, zoom){
  document.getElementById("geo-box").hidden = false;
  geoPos = null;  // toute nouvelle position doit être reconfirmée par le client
  if (!geoMap){
    geoMap = L.map("geo-map").setView([lat, lng], zoom);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(geoMap);
    geoMarker = L.marker([lat, lng], { draggable: true }).addTo(geoMap);
    geoMap.on("click", e => geoMarker.setLatLng(e.latlng));
  } else {
    geoMap.setView([lat, lng], zoom);
    geoMarker.setLatLng([lat, lng]);
  }
  // le conteneur vient d'apparaître : recalculer la taille de la carte
  setTimeout(() => geoMap.invalidateSize(), 150);
}

function messageWhatsApp(){
  const lines = cartLines();
  const nom = document.getElementById("o-nom").value.trim();
  const tel = document.getElementById("o-tel").value.trim();
  const adr = document.getElementById("o-adr").value.trim();
  const note = document.getElementById("o-note").value.trim();
  const txt = [
    "🚰 Commande — Prix des Eaux de Tunisie",
    "",
    ...lines.map(l => `• ${l.qty} × ${l.unitLabel} ${l.nom} ${l.format}${l.gaz ? " gazeuse" : ""}`),
    "",
    nom ? `Nom : ${nom}` : null,
    `Tél : ${tel}`,
    `Adresse : ${adr}`,
    geoPos ? `Position exacte confirmée par le client : https://maps.google.com/?q=${geoPos.lat},${geoPos.lng}` : null,
    note ? `Remarque : ${note}` : null,
  ].filter(x => x !== null).join("\n");
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}`;
}

/* écouteurs --------------------------------------------------------------- */
document.getElementById("grid").addEventListener("click", e => {
  const btn = e.target.closest(".addbtn");
  if (!btn) return;
  if (btn.dataset.generic) addGenericToCart(btn.dataset.generic);
  else addToCart(btn.dataset.bid, parseFloat(btn.dataset.liters), btn.dataset.category, btn.dataset.flavor);
  btn.textContent = "✓";
  setTimeout(() => { btn.textContent = "+"; }, 700);
});

const overlay = document.getElementById("order-overlay");
document.getElementById("cart-open").addEventListener("click", () => {
  renderOrderItems();
  overlay.hidden = false;
});
document.getElementById("order-close").addEventListener("click", () => { overlay.hidden = true; });
overlay.addEventListener("click", e => { if (e.target === overlay) overlay.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") overlay.hidden = true; });

document.getElementById("order-items").addEventListener("change", e => {
  const sel = e.target.closest("[data-unit]");
  if (!sel) return;
  const item = cart.find(x => x.key === sel.dataset.unit);
  if (!item) return;
  item.unit = sel.value;
  const newKey = [item.bid, item.liters, item.category, item.flavor, item.unit].join("|");
  const doublon = cart.find(x => x !== item && x.key === newKey);
  if (doublon){ doublon.qty += item.qty; cart = cart.filter(x => x !== item); }
  else item.key = newKey;
  saveCart(); renderCartBar(); renderOrderItems();
});

document.getElementById("order-items").addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (!inc && !dec) return;
  const key = (inc || dec).dataset.inc || (inc || dec).dataset.dec;
  const item = cart.find(x => x.key === key);
  if (!item) return;
  item.qty += inc ? 1 : -1;
  if (item.qty <= 0) cart = cart.filter(x => x !== item);
  saveCart(); renderCartBar(); renderOrderItems();
});

document.getElementById("o-geo").addEventListener("click", async () => {
  const status = document.getElementById("o-geo-status");
  status.textContent = T("Localisation…", "تحديد الموقع…");
  try { await loadLeaflet(); }
  catch (e) { status.textContent = T("Carte indisponible — décrivez précisément l'adresse.", "الخريطة غير متاحة — اكتب العنوان بدقّة."); return; }
  const manuel = () => {   // GPS refusé ou en échec : placement du repère à la main
    status.textContent = T("Placez le repère sur la carte, puis confirmez.", "ضع العلامة على الخريطة، ثم أكّد.");
    showGeoMap(36.8065, 10.1815, 11);  // Tunis par défaut
  };
  if (!navigator.geolocation) return manuel();
  navigator.geolocation.getCurrentPosition(
    pos => {
      status.textContent = T("Vérifiez le repère, ajustez-le si besoin, puis confirmez.", "تحقّق من العلامة، حرّكها إن لزم، ثم أكّد.");
      showGeoMap(pos.coords.latitude, pos.coords.longitude, 17);
    },
    manuel,
    { enableHighAccuracy: true, timeout: 12000 });
});

document.getElementById("o-geo-confirm").addEventListener("click", () => {
  if (!geoMarker) return;
  const ll = geoMarker.getLatLng();
  geoPos = { lat: ll.lat.toFixed(6), lng: ll.lng.toFixed(6) };
  document.getElementById("geo-box").hidden = true;
  document.getElementById("o-geo-status").textContent = T("Position confirmée ✓ (cliquez pour modifier)", "تم تأكيد الموقع ✓ (انقر للتعديل)");
});

document.getElementById("order-form").addEventListener("submit", e => {
  e.preventDefault();
  if (!cartLines().length){ renderOrderItems(); return; }
  const tel = document.getElementById("o-tel").value.replace(/\D/g, "");
  if (tel.length < 8){
    document.getElementById("o-tel").focus();
    document.getElementById("o-tel").setCustomValidity(T("Numéro de téléphone incomplet", "رقم الهاتف غير مكتمل"));
    document.getElementById("order-form").reportValidity();
    document.getElementById("o-tel").setCustomValidity("");
    return;
  }
  window.open(messageWhatsApp(), "_blank", "noopener");
});

renderCartBar();

/* formulaire d'avis (Formspree) : envoi sans quitter la page ---------------- */
(function(){
  const form = document.getElementById("avis-form");
  if (!form) return;
  const status = document.getElementById("avis-status");
  const btn = form.querySelector(".avis-send");
  // 15/10/2026 (demande d'Ahmed) : e-mail obligatoire ; après l'envoi, le formulaire est remplacé DANS la carte « Votre avis »
  // par une confirmation bien visible, avec l'adresse de réponse
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let boite = document.getElementById("avis-merci");
  if (!boite) {
    boite = document.createElement("div");
    boite.id = "avis-merci"; boite.className = "avis-merci"; boite.hidden = true; boite.tabIndex = -1;
    boite.setAttribute("role", "status"); boite.setAttribute("aria-live", "polite");
    form.parentNode.insertBefore(boite, form.nextSibling);
  }
  const merci = mail => {
    form.reset(); status.className = ""; status.textContent = "";
    boite.innerHTML = '<p class="avis-merci-titre">' + T("✅ Merci ! Votre avis a bien été envoyé.", "✅ شكرًا! تم إرسال رأيك.") + '</p><p>' +
      T("Nous l’avons bien reçu et nous vous répondrons à l’adresse : ", "وصلنا وسنجيبك على العنوان: ") + '<b>' +
      esc(mail) + '</b></p><button type="button" class="btn-avis-autre">' + T("Envoyer un autre message", "أرسل رسالة أخرى") + '</button>';
    boite.querySelector("button").addEventListener("click", () => { boite.hidden = true; form.hidden = false; form.querySelector("[name=message]").focus(); });
    form.hidden = true; boite.hidden = false;
    try { boite.focus({ preventScroll: true }); boite.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* ancien navigateur */ }
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texte = (form.querySelector("[name=message]").value || "").trim();
    const champMail = form.querySelector("[name=email]"), mail = (champMail.value || "").trim();
    if (!texte) { status.className = "err"; status.textContent = T("Écrivez votre message avant d'envoyer.", "اكتب رسالتك قبل الإرسال."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) {
      status.className = "err"; status.textContent = T("Écrivez votre adresse e-mail (obligatoire) pour que nous puissions vous répondre.", "اكتب بريدك الإلكتروني (إجباري) لنتمكّن من الرد عليك.");
      champMail.focus(); return;
    }
    btn.disabled = true;
    status.className = ""; status.textContent = T("Envoi…", "جارٍ الإرسال…");
    try {
      // § 86 (20/12/2026) : d'abord notre service d'e-mails -> eau@clicvia.com (libellé Gmail « eau ») ;
      // Formspree (adresse du formulaire) seulement en secours si le service ne répond pas
      const f = new FormData(form);
      let r = await fetch("https://api-email.clicvia.com/message", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: "prix-eau", nom: f.get("nom") || "", email: mail, message: texte, page: location.href.split("#")[0], _gotcha: f.get("_gotcha") || "" }),
      }).catch(() => null);
      if (!r || !r.ok) r = await fetch(form.action, {
        method: "POST",
        body: f,
        headers: { "Accept": "application/json" },
      });
      if (r.ok) {
        merci(mail);
      } else {
        throw new Error();
      }
    } catch {
      status.className = "err";
      status.textContent = T("Échec de l'envoi — réessayez, ou plus tard.", "فشل الإرسال — أعد المحاولة لاحقًا.");
    } finally {
      btn.disabled = false;
    }
  });
})();

/* « Signaler un prix vu en magasin » : fenêtre + envoi au Google Forms d'Ahmed.
   Les réponses arrivent dans son tableau Google Sheets ; tools/signalements.py
   les lit 3 fois par jour, décide seul et publie (site + canal Telegram) ------ */
const SIG_FORM = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLSd7sR4KmzqrCi-Yjw0WV9SmT_3sZfKJtPmkGnDjMRHl4Q78PA/formResponse",
  champs: { marque: "entry.897098257", format: "entry.1939823394", eau: "entry.86622726",
            prix: "entry.1187219157", unite: "entry.107804725", magasin: "entry.1043442008",
            lieu: "entry.506707149", date: "entry.1622032670" },
};
(function(){
  const pop = document.getElementById("sig-pop");
  const form = document.getElementById("sig-form");
  if (!pop || !form) return;
  const sel = document.getElementById("sig-marque");
  sel.innerHTML = `<option value="">${T("— choisir —", "— اختر —")}</option>` + DATA.brands.slice().sort((a, z) => a.name.localeCompare(z.name, "fr"))
    .map(b => `<option value="${b.name}">${b.name}</option>`).join("") + `<option value="Autre marque">${T("Autre marque", "علامة أخرى")}</option>`;
  const status = document.getElementById("sig-status");
  const ouvrir = id => {
    const b = DATA.brands.find(x => x.id === id);
    sel.value = b ? b.name : "";       // depuis la barre du haut : marque à choisir
    // depuis la carte d'une marque : formulaire ouvert directement ; depuis la barre : fermé
    document.getElementById("sig-form-sec").open = !!b;
    document.getElementById("sig-date").value = new Date().toISOString().slice(0, 10);
    status.className = ""; status.textContent = "";
    pop.hidden = false;
  };
  document.getElementById("sig-open").addEventListener("click", () => ouvrir(null));
  document.getElementById("grid").addEventListener("click", e => {
    const btn = e.target.closest("[data-signaler]");
    if (btn) ouvrir(btn.dataset.signaler);
  });
  const fermer = () => { pop.hidden = true; };
  document.getElementById("sig-close").addEventListener("click", fermer);
  pop.addEventListener("click", e => { if (e.target === pop) fermer(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(form);
    const btn = form.querySelector(".avis-send");
    btn.disabled = true;
    status.className = ""; status.textContent = T("Envoi…", "جارٍ الإرسال…");
    try {
      if (!f.get("_gotcha")) {          // champ piège rempli = robot : on ne transmet pas
        const corps = new URLSearchParams();
        Object.entries(SIG_FORM.champs).forEach(([nom, entry]) => corps.append(entry, f.get(nom) || ""));
        // Google Forms ne renvoie pas de réponse lisible (mode no-cors) : seule une
        // panne réseau déclenche l'erreur
        await fetch(SIG_FORM.url, { method: "POST", mode: "no-cors", body: corps });
      }
      form.reset();
      status.className = "ok";
      status.textContent = T("Merci ! Le prix sera vérifié puis publié dans quelques heures.", "شكرًا! سيُراجَع السعر ثم يُنشر خلال ساعات.");
      setTimeout(() => { document.getElementById("sig-form-sec").open = false; }, 2500);
      setTimeout(fermer, 2500);
    } catch {
      status.className = "err";
      status.textContent = T("Échec de l'envoi — réessayez plus tard.", "فشل الإرسال — أعد المحاولة لاحقًا.");
    } finally {
      btn.disabled = false;
    }
  });
})();

/* « Gagnant du match » par le vote des clients -------------------------------
   Vote envoyé au Google Forms (format = VOTE, jeton anonyme du navigateur dans « lieu ») ;
   tools/signalements.py compte un vote par navigateur (le plus récent) toutes les 2 h. */
(function(){
  const sel = document.getElementById("vote-marque");
  if (!sel) return;
  const VOTES = window.EAUX_VOTES || { total: 0, classement: [] };
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let jeton = lire("vote-jeton");
  if (!jeton){ jeton = "vote:" + Math.random().toString(36).slice(2) + Date.now().toString(36); ecrire("vote-jeton", jeton); }
  const box = document.getElementById("vote-classement");
  const status = document.getElementById("vote-status");
  const total = VOTES.total || 0;
  const voirVotes = () => T(`Voir le classement des votes (${total} votant${total > 1 ? "s" : ""})`, `شاهد ترتيب الأصوات (${total} مصوّت)`);
  if (!total){
    box.innerHTML = "";          // pas encore de vote : rien à afficher
  } else {
    // comme pour le prix : le(s) gagnant(s) sur une ligne, puis le classement complet à la demande
    const cl = VOTES.classement;
    const nb = v => T(`${v.votes} vote${v.votes > 1 ? "s" : ""}`, `${v.votes} صوت`) + ` · ${Math.round(v.votes * 100 / total)} %`;
    const gagnants = cl.filter(v => v.votes === cl[0].votes);
    box.innerHTML =
      `<div class="winners">` + gagnants.map(v => `<div class="winner vote-win">
        <span class="vote-coeur" aria-hidden="true">❤️</span>
        <span class="winner-name">${v.marque}</span>
        <span class="winner-price">${T(`${v.votes} vote${v.votes > 1 ? "s" : ""}`, `${v.votes} صوت`)} <small>(${Math.round(v.votes * 100 / total)} %)</small></span></div>`).join("") + `</div>`;
    // cadre identique à « par le prix » : gagnant, puis bouton du classement et liste
    document.getElementById("vote-cadre").hidden = false;
    document.getElementById("vote-plus").innerHTML =
      `<div class="compare-toggle"><button type="button" class="chipbtn" id="vote-more">${voirVotes()}</button></div>` +
      `<ol class="vote-liste" id="vote-rest" hidden>` + cl.map((v, i) =>
        `<li><span class="vote-rang">${i + 1}</span><b>${v.marque}</b><span class="vote-nb">${nb(v)}</span></li>`
      ).join("") + `</ol>`;
    const btn = document.getElementById("vote-more");
    btn.addEventListener("click", () => {
      const rest = document.getElementById("vote-rest");
      rest.hidden = !rest.hidden;
      btn.textContent = rest.hidden ? voirVotes() : T("Masquer le classement des votes", "إخفاء ترتيب الأصوات");
    });
  }
  sel.innerHTML = `<option value="">${T("— mon eau préférée —", "— مائي المفضّل —")}</option>` + DATA.brands.slice()
    .sort((a, z) => a.name.localeCompare(z.name, "fr"))
    .map(b => `<option value="${b.name}">${b.name}</option>`).join("");
  const mien = lire("vote-marque");
  if (mien){ sel.value = mien; status.textContent = T(`Votre vote : ${mien}.`, `صوتك: ${isoAr(mien)}.`); }
  document.getElementById("vote-btn").addEventListener("click", async () => {
    const marque = sel.value;
    if (!marque){ status.textContent = T("Choisissez d'abord une marque.", "اختر علامة أولًا."); return; }
    const corps = new URLSearchParams();
    const vide = { marque, format: "VOTE", eau: "", prix: "", unite: "", magasin: "", lieu: jeton,
                   date: new Date().toISOString().slice(0, 10) };
    Object.entries(SIG_FORM.champs).forEach(([nom, entry]) => corps.append(entry, vide[nom] || ""));
    status.textContent = T("Envoi…", "جارٍ الإرسال…");
    try {
      await fetch(SIG_FORM.url, { method: "POST", mode: "no-cors", body: corps });
      ecrire("vote-marque", marque);
      status.textContent = T(`Merci ! Votre vote pour ${marque} sera compté au prochain décompte (dans les 2 heures).`, `شكرًا! صوتك لـ${isoAr(marque)} سيُحسب في العدّ القادم (خلال ساعتين).`);
    } catch (e) {
      status.textContent = T("Échec de l'envoi — réessayez plus tard.", "فشل الإرسال — أعد المحاولة لاحقًا.");
    }
  });
})();

/* fenetres d'aide : types d'eau et formats de bouteille -------------------- */
[["type-help", "type-help-pop", "type-help-close"],
 ["format-help", "format-help-pop", "format-help-close"],
 ["match-open", "match-pop", "match-close"],
 ["hadith-open", "hadith-pop", "hadith-close"],
 ["livraison-open", "livraison-pop", "livraison-close"]].forEach(([b, p2, c]) => {
  const btn = document.getElementById(b);
  const pop = document.getElementById(p2);
  if (!btn || !pop) return;
  btn.addEventListener("click", () => { pop.hidden = false; });
  document.getElementById(c).addEventListener("click", () => { pop.hidden = true; });
  pop.addEventListener("click", (e) => { if (e.target === pop) pop.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") pop.hidden = true; });
});

// Test de la page d'accueil, simulée sans navigateur (jsdom).
// À lancer après chaque modification du site :  node tools/test_site.mjs
// jsdom s'installe une fois par PC :  npm install --no-save --no-package-lock jsdom
// Réécrit le 05/10/2026 pour le site actuel (carte « La moins chère », 4 fenêtres, menus de filtres, commande fermée).
import { JSDOM } from "jsdom";
import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lire = f => readFileSync(join(root, f), "utf8");
// les scripts de la page sont lancés un par un ci-dessous ; GoatCounter est retiré
const html = lire("index.html").replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "");

const dom = new JSDOM(html, { url: "https://prix-eau.clicvia.com/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const doc = window.document;
window.open = () => null;
window.fetch = async () => ({ ok: true, json: async () => ({}), text: async () => "" });

let erreurs = 0;
const check = (desc, cond) => { console.log((cond ? "OK   " : "FAIL ") + desc); if (!cond) erreurs++; };
const clic = el => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const cartes = () => [...doc.querySelectorAll("#grid .card")];
const carte = nom => cartes().find(c => c.querySelector("h3")?.textContent === nom);

// ---- chargement : mêmes fichiers et même ordre que index.html -------------
for (const f of ["data/eaux.js", "data/composition.js", "data/historique.js", "data/baisses.js",
                 "data/votes.js", "data/signalements.js", "protection.js", "assets/son.js", "app.js"]) {
  if (!existsSync(join(root, f))) continue;
  try { window.eval(lire(f)); }
  catch (e) { erreurs++; console.log(`FAIL chargement de ${f} : ${e.message}`); }
}
const DATA = window.EAUX_DATA;

// ---- en haut de page -------------------------------------------------------
const stats = doc.getElementById("stats").textContent;
check("ligne « Mis à jour le … · N marques · N enseignes »",
  stats.startsWith("Mis à jour le") && stats.includes(`${DATA.brands.length} marques`) && /\d enseignes/.test(stats));

// carte verte « La moins chère aujourd'hui » = vraiment la moins chère (stika 1,5 L)
const top = doc.getElementById("top-reponse");
check("carte « La moins chère » affichée", !top.hidden && top.textContent.includes("La moins chère aujourd'hui"));
const prix15 = b => {
  const v = b.products.filter(p => p.category !== "gazeuse" && !p.flavor && Math.abs(p.liters - 1.5) < .01)
    .flatMap(p => Object.values(p.prices));
  return v.length ? Math.min(...v) : null;
};
const minimum = Math.min(...DATA.brands.map(prix15).filter(v => v !== null));
const gagnants = DATA.brands.filter(b => prix15(b) === minimum).map(b => b.name);
check(`gagnant = la moins chère (${gagnants.join(" / ")})`, gagnants.includes(top.querySelector(".top-nom")?.textContent));
check("prix de la carte en stika (×6)", top.querySelector(".top-prix")?.textContent.includes((minimum * 6).toFixed(3).replace(".", ",")));
check("top 2 à 5 affiché", top.querySelectorAll(".top-liste li").length === Math.min(4, DATA.brands.filter(b => prix15(b) !== null).length - 1));
check("bouton Partager WhatsApp", top.querySelector(".top-partage")?.href.startsWith("https://wa.me/?text="));
const plus = doc.getElementById("compare-more");
check("bouton « Voir le classement complet »", !!plus && plus.textContent.includes("classement complet"));
clic(plus);
check("classement complet déplié", doc.getElementById("compare-rest") && !doc.getElementById("compare-rest").hidden);
clic(doc.getElementById("compare-more"));

// ---- verset : une seule ligne, SUR la photo du bandeau (vu en premier), sans bouton ni fenêtre (09/10/2026) ----
check("verset « وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ » sur la photo du bandeau, une seule fois, sans bouton ni fenêtre ; lien vers Points d'eau Tunisie",
  doc.querySelectorAll("p.verset-ligne").length === 1 && !!doc.querySelector(".hero-bande p.verset-photo") && /كُلَّ شَيْءٍ حَيٍّ/.test(doc.querySelector("p.verset-ligne").textContent)
  && !doc.getElementById("hadith-open") && !doc.getElementById("hadith-pop") && !!doc.querySelector('a[href="https://eau.clicvia.com/"]'));
// ---- les 3 barres ouvrent leur fenêtre, la croix la ferme -------------------
for (const [bouton, fenetre, croix, texte] of [
  ["match-open", "match-pop", "match-close", "préférée"],
  ["sig-open", "sig-pop", "sig-close", "Signaler"],
  ["livraison-open", "livraison-pop", "livraison-close", "grandes surfaces"]]) {
  const pop = doc.getElementById(fenetre);
  check(`fenêtre ${fenetre} cachée au départ`, pop.hidden === true);
  clic(doc.getElementById(bouton));
  check(`${bouton} ouvre la fenêtre`, pop.hidden === false && pop.textContent.includes(texte));
  clic(doc.getElementById(croix));
  check(`la croix ferme ${fenetre}`, pop.hidden === true);
}
clic(doc.getElementById("sig-open"));
check("Signaler : liste des marques remplie", doc.querySelectorAll("#sig-marque option").length > DATA.brands.length);
doc.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
check("Échap ferme la fenêtre Signaler", doc.getElementById("sig-pop").hidden === true);

// ---- barre des filtres : 3 menus -------------------------------------------
check("menu Stika/Bouteille affiche « Stika »", doc.getElementById("dd-mode-txt").textContent === "Stika");
check("menu Format affiche « 1,5 L » au chargement", doc.getElementById("dd-format-txt").textContent.includes("1,5"));
clic(doc.getElementById("dd-format-btn"));
check("le menu Format s'ouvre", doc.getElementById("dd-format").hidden === false);
clic(doc.getElementById("dd-type-btn"));
check("ouvrir un autre menu ferme le premier", doc.getElementById("dd-format").hidden === true && doc.getElementById("dd-type").hidden === false);
clic(doc.body);
check("clic ailleurs : menus fermés", doc.getElementById("dd-type").hidden === true);

// ---- cartes des marques -----------------------------------------------------
check("cartes des marques affichées", cartes().length > 12);
check("tri par défaut : prix croissant", doc.getElementById("sort").value === "prix15");
const fmts = [...doc.querySelectorAll("#grid .fmt")].map(td => td.textContent.trim());
check("au chargement : uniquement du 1,5 L", fmts.length > 5 && fmts.every(f => f.startsWith("1.5 L")));
check("prix affichés en stika par défaut", doc.querySelector("#grid .card table.prices").textContent.includes("Prix stika par enseigne"));
check("boutons + présents", doc.querySelectorAll("#grid .addbtn").length > 8);
check("dernière carte = marque sans prix", cartes().at(-1).textContent.includes("non disponible"));
check("blocs composition présents", doc.querySelectorAll("#grid .compo").length > 10);
check("valeurs hors norme surlignées", doc.querySelectorAll("#grid .cv.over").length > 0);

// Stika -> Bouteille -> Stika
clic(doc.querySelector('#mode-controls [data-mode="bouteille"]'));
check("mode bouteille : en-tête des prix", doc.querySelector("#grid .card table.prices").textContent.includes("Prix bouteille par enseigne"));
check("mode bouteille : bouton du menu mis à jour", doc.getElementById("dd-mode-txt").textContent === "Bouteille");
check("mode bouteille : carte du haut en bouteille", top.textContent.includes("Bouteille 1,5 L"));
clic(doc.querySelector('#mode-controls [data-mode="stika"]'));
check("retour en stika", doc.querySelector("#grid .card table.prices").textContent.includes("Prix stika par enseigne"));

// formats : choix multiples
const bonbonne = doc.querySelector('#format-controls [data-format="bonbonne"]');
clic(bonbonne);
check("ajout des grands formats : vendus à l'unité", doc.getElementById("grid").textContent.includes("à l'unité"));
check("menu Format : « 2 formats »", doc.getElementById("dd-format-txt").textContent === "2 formats");
clic(bonbonne);

// ---- recherche : une marque cherchée s'affiche avec tous ses formats -------
const q = doc.getElementById("q");
const tape = t => { q.value = t; q.dispatchEvent(new window.Event("input", { bubbles: true })); };
tape("hayet");
check("recherche « hayet » : la carte Hayet s'affiche", !!carte("Hayet") && cartes().length === 1);
tape("géant");  // aucune marque ne s'appelle ainsi
check("recherche sans résultat : message « aucune »", cartes().length === 0 && !doc.getElementById("empty").hidden);
tape("SAFIA");
check("recherche sans tenir compte des majuscules", !!carte("Safia"));
tape("");
check("recherche effacée : toutes les cartes reviennent", cartes().length > 12);
// recherche « au son » (règle commune § 27, 18/10/2026, demande d'Ahmed) : deux écritures d'un même nom = même résultat
{ const S = window.sonRecherche, noms = t => (tape(t), cartes().map(c => c.querySelector("h3").textContent).join("|"));
  const commun = join(root, "..", "projets-ahmed", "outils communs", "recherche-au-son", "son.js");
  check("recherche au son : assets/son.js chargé avant app.js (copie identique de l'outil commun quand il est présent)", !!S
    && /<script src="assets\/son\.js\?v=[^"]+"( defer)?><\/script>\s*<script src="app\.js\?v=/.test(lire("index.html")) && (!existsSync(commun) || readFileSync(commun, "utf8") === lire("assets/son.js")));
  const paires = [["Djerba", "Jerba"], ["Kairouan", "Qairouan"], ["Hammamet", "Hamamet"], ["Houmt Souk", "Houmet Essouk"]];
  check("recherche au son : Djerba = Jerba, Kairouan = Qairouan, Hammamet = Hamamet, Houmt Souk = Houmet Essouk (même résultat), « demisssion » = « Démission »",
    paires.every(([a, b]) => noms(a) === noms(b)) && paires.every(([a, b]) => S.trouve(S.cle("Eau de " + a), b) && S.trouve(S.cle("Eau de " + b), a))
    && S.trouve(S.cle("Démission"), "demisssion"));
  // paires tirées des VRAIES marques
  const vraies = [["Marwa", "Maroua"], ["Safia", "Saffia"], ["Safia", "Safffia"], ["Melliti", "Meliti"], ["Bulla Régia", "Bula Regia"]]
    .filter(([a]) => DATA.brands.some(b => b.name === a));
  check(`recherche au son : ${vraies.map(([a, b]) => `« ${b} » = « ${a} »`).join(", ")} (vraies marques)`,
    vraies.length >= 3 && vraies.every(([a, b]) => noms(b) === noms(a) && noms(a).split("|").includes(a)));
  check("recherche au son : une recherche absurde (« zzzzqqq ») ne trouve toujours rien", (tape("zzzzqqq"), cartes().length === 0));
  // règle commune § 27.8 et 27.11 (19/10/2026) : on tape le nom de CHAQUE marque -> elle est trouvée et proposée EN PREMIER
  const malPlacees = DATA.brands.filter(b => (tape(b.name), (cartes()[0] || { querySelector: () => null }).querySelector("h3")?.textContent !== b.name)).map(b => b.name);
  check(`recherche : le nom de chacune des ${DATA.brands.length} marques la met en premier${malPlacees.length ? " — mal placées : " + malPlacees.join(", ") : ""}`, !malPlacees.length);
  tape(""); }
// phrases sans coupure illogique (règle commune § 30, 19/10/2026) : un nombre et son unité ne se séparent jamais à l'écran
// (protection.js : espace insécable dans tout le texte affiché, y compris celui fabriqué par app.js)
await new Promise(r => setTimeout(r, 20));   // l'observateur de protection.js passe juste après chaque changement
{ const texteVu = doc.body.textContent, mauvais = (texteVu.match(/\d (DT|%|L|cl|ml|mg|دينار)(?![A-Za-zÀ-ÿ])|\d × \d/g) || []);
  const essai = doc.createElement("p"); essai.textContent = "Stika 6 × 1,5 L à 4,500 DT, 10 % de moins, 33 cl, 2 Lac"; doc.body.appendChild(essai);
  window.collerUnites && window.collerUnites(essai);
  check(`nombre + unité jamais coupés à l'écran (« 4,500 DT », « 10 % », « 6 × 1,5 L ») : ${mauvais.length} cas sur l'accueil ${mauvais.slice(0, 3).join(" | ")}`,
    !mauvais.length && essai.textContent === "Stika 6\u00a0×\u00a01,5\u00a0L à 4,500\u00a0DT, 10\u00a0% de moins, 33\u00a0cl, 2 Lac"); essai.remove(); }
// carte Leaflet isolée (règle commune, 18/10/2026) : ses couches (z-index 400+) ne passent jamais devant les menus
{ const css = lire("style.css"), z = (/\.dd-panel\{[^}]*z-index:(\d+)/.exec(css) || [])[1];
  check("carte Leaflet isolée (.leaflet-container{isolation:isolate;z-index:0}) et menus des filtres (.dd-panel) au z-index ≥ 1000",
    /\.leaflet-container\{isolation:isolate;z-index:0\}/.test(css) && +z >= 1000); }

// tri par minéralité (TDS)
const sort = doc.getElementById("sort");
sort.value = "tds"; sort.dispatchEvent(new window.Event("change"));
const tds = cartes().map(c => c.querySelector("h3").textContent);
check("tri par minéralité : cartes réordonnées", tds.length > 12);
// la 1re carte doit être l'eau AVEC PRIX la moins minéralisée, quel que soit son format (Hayet n'existe qu'en 1 L)
// résidu sec AFFICHÉ sur chaque carte (« résidu sec 238 mg/L », 1re valeur si plusieurs sources)
const tdsCarte = c => {
  const m = (c.querySelector(".compo summary")?.textContent || "").replace(/[\s  ]/g, "").match(/résidusec([\d,]+)/);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
};
const avecPrix = DATA.brands.filter(b => b.products.some(p => Object.keys(p.prices).length));
const cartesPrix = cartes().filter(c => c.querySelector("table.prices")).map(c => ({ n: c.querySelector("h3").textContent, t: tdsCarte(c) }))
  .filter(x => x.t != null);
const plusPetit = Math.min(...cartesPrix.map(x => x.t));
const hayet = cartesPrix.find(x => x.n === "Hayet");
check(`tri par résidu sec : 1re carte avec prix = la plus petite valeur (${cartesPrix[0]?.n} ${cartesPrix[0]?.t} mg/L)${hayet ? ", et c'est Hayet" : ""}`,
  cartesPrix.length > 5 && cartesPrix[0].t === plusPetit && (!hayet || cartesPrix[0].n === "Hayet"));
check("tri par minéralité : Hayet présente (vendue seulement en 1 L)", !avecPrix.some(b => b.name === "Hayet") || tds.includes("Hayet"));
sort.value = "prix15"; sort.dispatchEvent(new window.Event("change"));

// ---- panier et commande (FERMÉE : formulaire grisé + tampon) ----------------
check("barre du panier cachée au départ", doc.getElementById("cartbar").hidden === true);
const btnPlus = doc.querySelector("#grid .addbtn");
clic(btnPlus);
check("barre du panier visible après un +", doc.getElementById("cartbar").hidden === false);
check("compteur 1 sur « Commander »", doc.getElementById("cart-open").textContent.includes("1"));
check("barre du panier sans prix d'enseigne", !doc.getElementById("cartbar-info").textContent.includes("DT"));
clic(btnPlus);
check("même produit ajouté deux fois : 2 articles", doc.getElementById("cartbar-info").textContent.includes("2 articles"));
clic(doc.getElementById("cart-open"));
check("panneau de commande ouvert", doc.getElementById("order-overlay").hidden === false);
check("un seul article dans le panneau", doc.querySelectorAll(".order-item").length === 1);
check("commande fermée : formulaire grisé", doc.querySelector("fieldset.order-fields").disabled === true);
check("commande fermée : tampon « En cours de développement »", doc.getElementById("order-soon").textContent.includes("En cours de développement"));
clic(doc.querySelector("[data-inc]"));
check("quantité 3 après +", doc.querySelector(".qty b").textContent === "3");
for (let i = 0; i < 3; i++) clic(doc.querySelector("[data-dec]"));
check("panier vide après 3 × −", doc.getElementById("cartbar").hidden === true);

// ---- bas de page -------------------------------------------------------------
const pied = doc.getElementById("foot").textContent;
check("pied de page : sources Carrefour, Géant, Aziza et Monoprix (Glovo), jamais Otrity",
  ["Carrefour", "Géant", "Aziza", "Monoprix"].every(s => pied.includes(s)) && !/otrity/i.test(pied));
check("pied de page : marques et logos à leurs propriétaires", pied.includes("appartiennent à leurs propriétaires"));
check("FAQ : nombre de marques", doc.getElementById("faq-nb-marques").textContent === String(DATA.brands.length));
check("courbe d'évolution des prix", !!doc.querySelector("#histo svg"));

// ---- vraie photo du bandeau : fichier, crédit + licence affichés, preuve de licence ------------------
const LICENCE = /CC BY-SA \d\.\d|CC BY \d\.\d|CC0|domaine public/;
const css = lire("style.css");
const hero = doc.querySelector(".hero.hero-photo");
const imgBande = hero?.querySelector(".hero-bande img");
const fichiersBande = imgBande ? [imgBande.getAttribute("src"), ...(imgBande.getAttribute("srcset") || "").split(",").map(s => s.trim().split(/\s+/)[0])].filter(Boolean) : [];
const photo = fichiersBande[0];
check("bandeau : vraie photo NETTE au-dessus du texte (fichiers présents, texte alternatif)", !!hero && fichiersBande.length >= 1 &&
  fichiersBande.every(f => /\.(jpe?g|webp)$/.test(f) && existsSync(join(root, f))) && (imgBande.getAttribute("alt") || "").length > 10);
check("bandeau : photo légère (≤ 150 Ko chaque fichier)", fichiersBande.length >= 1 && fichiersBande.every(f => existsSync(join(root, f)) && statSync(join(root, f)).size <= 150_000));
check("bandeau : photo pas noyée (aucun dégradé ni flou par-dessus)", !/\.hero-photo\{[^}]*url\(/.test(css) && !/\.hero-bande[^{]*\{[^}]*(filter|blur)/.test(css));
const credit = hero?.querySelector(".credit-photo");
check("bandeau : crédit et licence de la photo affichés", !!credit && /Photo/.test(credit.textContent) && LICENCE.test(credit.textContent)
      && credit.textContent.includes("Wikimedia Commons") && !!credit.querySelector('a[rel~="license"]'));
const creditPied = doc.querySelector("footer .credit-pied")?.textContent || "";
check("pied de page : crédit de la photo", creditPied.includes("Photo") && LICENCE.test(creditPied));
// photo du bandeau NEUTRE (aucune marque : sinon les visiteurs croient à une publicité) — déclarée par le nom de fichier
check("bandeau : photo déclarée NEUTRE, sans marque (fichiers photo-neutre-*)", fichiersBande.length >= 2 && fichiersBande.every(f => /^assets\/photo-neutre-[a-z0-9-]+\.jpg$/.test(f)));
check("bandeau : crédit de l'auteur affiché sur la photo et dans le pied de page", !!credit && /Shixart1985/.test(credit.textContent) && /Shixart1985/.test(creditPied));
check("plus aucune ancienne photo de marques (photo-eaux-tunisie*) dans le dépôt ni dans la page", !existsSync(join(root, "assets/photo-eaux-tunisie.jpg"))
  && !existsSync(join(root, "assets/photo-eaux-tunisie-720.jpg")) && !lire("index.html").includes("photo-eaux-tunisie"));
// preuves (dossier ignoré par git) : vérifiées sur le PC d'Ahmed, absentes sur GitHub
const dossierPreuves = join(root, "preuves conditions d'utilisation");
const lisezMoi = existsSync(dossierPreuves) ? readdirSync(dossierPreuves).map(d => join(dossierPreuves, d, "photos", "LISEZ-MOI.md"))
  .filter(existsSync).map(f => readFileSync(f, "utf8")).join("\n") : null;
if (lisezMoi === null) console.log("SAUTÉ preuve de licence de la photo (dossier des preuves absent, normal sur GitHub)");
else check("preuve de licence de la photo sauvegardée", !!credit?.dataset.source && lisezMoi.includes(credit.dataset.source));

// ---- image d'aperçu des liens partagés : v4, sans nombre de marques ni noms de magasins -------------
const guides = ["prix-stika/index.html", "quelle-eau/index.html"];
const marques = readdirSync(join(root, "marque")).map(m => `marque/${m}/index.html`).filter(f => existsSync(join(root, f)));
// WhatsApp n'affiche la GRANDE image d'aperçu que si le fichier pèse moins d'environ 300 Ko : JPEG léger obligatoire
const og = existsSync(join(root, "assets/og-image-v7.jpg")) ? readFileSync(join(root, "assets/og-image-v7.jpg")) : Buffer.alloc(0);
check("image d'aperçu og-image-v7.jpg : JPEG de moins de 250 Ko (grande image sur WhatsApp)", og.length > 0 && og.length < 250 * 1024 && og[0] === 0xFF && og[1] === 0xD8);
check("accueil, guides et pages marques : image d'aperçu v7 en JPEG (og:image:type)", ["index.html", ...guides, ...marques].every(f => lire(f).includes("assets/og-image-v7.jpg")
  && lire(f).includes('<meta property="og:image:type" content="image/jpeg">')));
check("plus aucune référence aux anciennes images d'aperçu (v2 à v5)", ["index.html", ...guides, ...marques, "tools/build_guides.py", "tools/build_pages.py"].every(f => !/og-image-v[2345]/.test(lire(f)))
  && !existsSync(join(root, "assets/og-image-v5.jpg")));

// ---- sécurité, robots d'IA et anti-copie (consigne d'Ahmed du 05/10/2026) --------------------------
const robots = lire("robots.txt");
const blocs = robots.split(/\n\s*\n/).filter(b => /User-agent/i.test(b));
const regle = ua => { const b = blocs.find(b => new RegExp(`^User-agent: ${ua}\\s*$`, "mi").test(b));
  return b ? (/^Disallow: \/\s*$/m.test(b) ? "interdit" : "permis") : "absent"; };
const ROBOTS_IA = ["GPTBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot", "Google-Extended",
  "Applebot-Extended", "Bytespider", "Amazonbot", "Meta-ExternalAgent", "FacebookBot", "Diffbot", "Omgilibot",
  "cohere-ai", "ImagesiftBot", "HTTrack", "WebCopier", "WebZIP", "Offline Explorer", "wget", "SiteSnagger"];
for (const ua of ROBOTS_IA) check(`robots.txt interdit ${ua}`, regle(ua) === "interdit");
check("robots.txt laisse passer Googlebot, Bingbot et les autres", regle("Googlebot") === "permis" && regle("Bingbot") === "permis" && regle("\\*") === "permis");
// rapports du mois (18/10/2026, règle commune § 25) : mêmes règles de sécurité que les autres pages
const moisRapports = existsSync(join(root, "rapports")) ? readdirSync(join(root, "rapports")).filter(m => /^\d{4}-\d{2}$/.test(m)) : [];
const rapports = ["rapports/index.html", ...moisRapports.map(m => `rapports/${m}/index.html`)].filter(f => existsSync(join(root, f)));
// bilans de fin d'année (31/12/2026, idée 77) : rapports/AAAA/, mêmes règles que les autres pages
const bilans = existsSync(join(root, "rapports")) ? readdirSync(join(root, "rapports")).filter(a => /^\d{4}$/.test(a)).map(a => `rapports/${a}/index.html`) : [];
const toutesPages = ["index.html", ...guides, ...marques, ...rapports, ...bilans];
// 08/11/2026 (plan SEO d'Ahmed, tous les sites) : titre <= 70 caractères et description <= 170 sur chaque page (Google coupe au-delà)
{ const dec = x => x.replace(/&#x27;|&#39;|&apos;/g, "’").replace(/&amp;/g, "&").replace(/&quot;/g, '"'), longs = [];
  for (const p of toutesPages) { const h = lire(p); const t = dec((h.match(/<title>([^<]*)<\/title>/) || [])[1] || ""), d = dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
    if (t.length > 70 || t.length < 10) longs.push(`${p} titre ${t.length}`); if (d.length > 170 || d.length < 40) longs.push(`${p} description ${d.length}`); }
  check("SEO : titre de 10 à 70 caractères et description de 40 à 170 sur chaque page" + (longs.length ? " — " + longs.slice(0, 4).join(" ; ") : ""), longs.length === 0); }
const sur = (desc, test) => { const ko = toutesPages.filter(f => !test(lire(f), f));
  check(`${desc} (${toutesPages.length} pages)${ko.length ? " — manque : " + ko.slice(0, 3).join(", ") : ""}`, ko.length === 0); };
sur("meta noai, noimageai", s => /<meta name="robots" content="(noindex, follow, )?noai, noimageai">/.test(s));
sur("pas de traduction automatique (translate=\"no\" + meta google notranslate)", s => /<html lang="fr" translate="no"[ >]/.test(s) && s.includes('<meta name="google" content="notranslate">'));
sur("referrer strict-origin-when-cross-origin", s => s.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'));
// § 60 (10/12/2026) : accueil FR et AR prêts <= 5 s au téléphone -> aucun script du site qui bloque l'affichage (tous en « defer » :
// téléchargés ensemble, 5,7 s -> 2,6 s mesurés) ; l'ordre data -> protection -> son -> app est gardé
for (const f of ["index.html", "ar/index.html"]) {
  const h = lire(f), tags = [...h.matchAll(/<script\b[^>]*\ssrc="(?!https?:)([^"]+)"[^>]*>/g)];
  const bloquants = tags.filter(m => !/\s(defer|async)\b/.test(m[0])).map(m => m[1]);
  check(`${f} : aucun script qui bloque l'affichage (§ 60)` + (bloquants.length ? " : " + bloquants.join(", ") : ""), tags.length >= 8 && !bloquants.length
    && tags.findIndex(m => /data\/eaux\.js/.test(m[1])) < tags.findIndex(m => /(^|\/)app\.js/.test(m[1])));
}
sur("script anti-copie protection.js chargé", s => /<script src="(\.\.\/)*protection\.js\?v=/.test(s));
sur("CSP présente, sans script en ligne permis", s => /http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'/.test(s) && !/script-src[^;]*unsafe/.test(s));
sur("aucun script dans la page (bloqué par la CSP)", s => !/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/.test(s) && !/<[a-z]+ [^>]*\son(error|load|click)=/.test(s));
sur("aucun gestionnaire d'événement en ligne (attribut on…=, bloqué par la CSP)", s => !/<[a-z][^>]*\son[a-z]+\s*=/i.test(s));
check("app.js ne génère aucun attribut on…= dans son HTML (bloqué par la CSP)", !/\son[a-z]+=["'`]/.test(lire("app.js")));
// 01/01/2027 : l'adresse comptée (préfixe du site + adresse officielle de la page) est écrite DANS la balise : count.js est async et
// protection.js defer sur l'accueil, le compteur pouvait partir avant que le préfixe soit posé (visites comptées sans /prix-eaux-tunisie)
const adresseGc = s => "/prix-eaux-tunisie" + ((s.match(/<link rel="canonical" href="https:\/\/prix-eau\.clicvia\.com(\/[^"]*)">/) || [])[1] || "ABSENTE");
sur("statistiques GoatCounter (sans cookies) chargées, CSP compatible", s => s.includes(`<script data-goatcounter="https://prix-eaux-tunisie.goatcounter.com/count" data-goatcounter-settings='{"path":"${adresseGc(s)}"}' async src="https://gc.zgo.at/count.js"></script>`)
  && /script-src[^;]*https:\/\/gc\.zgo\.at/.test(s) && /connect-src[^;]*https:\/\/prix-eaux-tunisie\.goatcounter\.com/.test(s) && /img-src[^;]*https:\/\/prix-eaux-tunisie\.goatcounter\.com/.test(s));
// manifeste : id UNIQUE = chemin du site (tous les sites d'Ahmed partagent ah6259.github.io ; sinon « déjà installée »)
let man = {}; try { man = JSON.parse(lire("manifest.webmanifest")); } catch (e) {}
check("manifeste présent, id unique = chemin du site, icônes existantes", man.id === "/" && !!man.name && man.display === "standalone"
  && man.icons?.length > 0 && man.icons.every(i => existsSync(join(root, i.src))) && lire("index.html").includes('rel="manifest"'));
sur("liens externes en rel=\"noopener\"", s => [...s.matchAll(/<a [^>]*href="https?:\/\/[^"]+"[^>]*>/g)].every(m => /rel="[^"]*noopener/.test(m[0])));
// la CSP autorise tout ce qu'utilisent la page et app.js (sinon formulaires, statistiques ou carte cassés)
const csp = lire("index.html").match(/Content-Security-Policy" content="([^"]+)"/)[1];
const dir = n => (csp.match(new RegExp(`${n} ([^;]+)`)) || [, ""])[1];
check("CSP : Google Forms (signaler, vote) autorisé", dir("connect-src").includes("https://docs.google.com") && dir("form-action").includes("https://docs.google.com"));
check("CSP : Formspree (votre avis) autorisé", dir("connect-src").includes("https://formspree.io") && dir("form-action").includes("https://formspree.io"));
check("CSP : service d'e-mails Clicvia (votre avis -> eau@clicvia.com, § 86) autorisé", dir("connect-src").includes("https://api-email.clicvia.com"));
check("CSP : GoatCounter autorisé", dir("script-src").includes("https://gc.zgo.at") && dir("connect-src").includes("goatcounter.com"));
check("CSP : polices hébergées dans le site, plus de Google Fonts (clicvia-ds § 91, 17/12/2026)", !dir("style-src").includes("fonts.googleapis.com") && dir("font-src").trim() === "'self'");
check("CSP : carte Leaflet (cdnjs + tuiles OpenStreetMap) autorisée", dir("script-src").includes("https://cdnjs.cloudflare.com") && dir("img-src").includes("tile.openstreetmap.org"));
const domainesAppJs = [...new Set([...lire("app.js").matchAll(/(?:url|src|href)\s*[:=]\s*["'`](https:\/\/[^/"'`$]+)/g)].map(m => m[1]))]
  .filter(d => !/wa\.me|t\.me|maps\.google|ah6259\.github\.io/.test(d));   // simples liens, rien n'est chargé
check(`CSP : chaque domaine chargé par app.js est autorisé (${domainesAppJs.join(", ")})`, domainesAppJs.length > 1 && domainesAppJs.every(d => csp.includes(d)));
// ---- 18/10/2026 (règle VS.9, tous les sites qui affichent des images d'autres sites) : chaque image d'un autre site est autorisée
//      par la CSP (img-src) de SA page : balises <img>/<source>, fonds de carte et images citées par les scripts chargés (données
//      comprises). Sinon l'image est cassée chez tous les visiteurs (vu sur Mosquées : 144 photos de thumb.wikimedia.org bloquées).
{
  const pagesHtml = [];
  (function parcourir(d) {
    for (const n of readdirSync(join(root, d))) {
      const p = d ? d + "/" + n : n;
      if (n.startsWith(".") || ["node_modules", "tools"].includes(n) || /preuves/i.test(n)) continue;
      if (statSync(join(root, p)).isDirectory()) parcourir(p); else if (n.endsWith(".html")) pagesHtml.push(p);
    }
  })("");
  const imgSrc = h => ((/http-equiv="Content-Security-Policy" content="[^"]*?img-src([^;"]*)/.exec(h) || [])[1] || "").trim().split(/\s+/).filter(Boolean);
  const permis = (srcs, url) => {
    let u; try { u = new URL(url.replace(/\{s\}/g, "a").replace(/\{[a-z]+\}/g, "0")); } catch (e) { return false; }
    return srcs.some(s => s === "*" || s === "https:" || s === u.origin || (s.startsWith("https://*.") && u.protocol === "https:" && u.host.endsWith(s.slice(9))));
  };
  const IMG = /https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/[^\s"'`<>()\\]*?\.(?:png|jpe?g|webp|gif|svg|avif)\b/gi;
  const cache = new Map(), lireJs = f => { if (!cache.has(f)) cache.set(f, existsSync(join(root, f)) ? (lire(f).match(IMG) || []).filter(u => !/\/wiki\//.test(u)) : []); return cache.get(f); };
  const bloquees = new Set(); let vues = 0;
  for (const p of pagesHtml) {
    const h = lire(p), csp = imgSrc(h), dossier = dirname(p);
    const urls = [...h.matchAll(/<(?:img|source)\b[^>]*?\s(?:src|srcset)="([^"]+)"/g)]
      .flatMap(m => m[1].split(",").map(x => x.trim().split(/\s+/)[0])).filter(u => /^https:\/\//.test(u));
    for (const m of h.matchAll(/<script\b[^>]*\ssrc="(?!https?:|\/\/)([^"?#]+)/g))
      urls.push(...lireJs(m[1].startsWith("/") ? m[1].slice(1) : join(dossier, m[1]).replace(/\\/g, "/")));
    for (const u of urls) { vues++; if (!permis(csp, u)) bloquees.add(p + " -> " + u.slice(0, 90)); }
  }
  check(`chaque image d'un autre site (balise, carte, script, données) est autorisée par la CSP img-src de sa page (${vues} vues, ${pagesHtml.length} pages) ${[...bloquees].slice(0, 3).join(" | ")}`,
    pagesHtml.length > 0 && !bloquees.size);
}
const prot = lire("protection.js");
check("anti-copie : clic droit et glisser bloqués sur les photos", prot.includes('"contextmenu"') && prot.includes('"dragstart"') && /img\{[^}]*-webkit-touch-callout:none/.test(css));
check("anti-copie : source ajoutée au texte copié", prot.includes('"copy"') && prot.includes("© tous droits réservés"));
check("anti-copie : anti-iframe d'un autre site", prot.includes("window.top !== window.self"));
check("champs, formulaires, liens et boutons restent sélectionnables", /input, select, textarea, form, form \*, a, button\{user-select:text/.test(css));
// formulaires toujours utilisables avec la protection chargée
clic(doc.getElementById("sig-open"));
const champsSig = [...doc.querySelectorAll("#sig-form input, #sig-form select")];
check("Signaler un prix : champs utilisables", champsSig.length > 2 && champsSig.every(x => !x.disabled));
doc.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
check("Votre avis (Formspree) : formulaire présent", !!doc.getElementById("avis-form")?.getAttribute("action")?.startsWith("https://formspree.io/"));
// 15/10/2026 (demande d'Ahmed) : e-mail obligatoire, confirmation claire dans la carte « Votre avis »
{ const fa = doc.getElementById("avis-form"), appels = [], fetchAvant = window.fetch;
  window.fetch = (u, o) => { appels.push([u, o]); return Promise.resolve({ ok: true, status: 200 }); };
  check("Votre avis : e-mail obligatoire (required, « obligatoire »)", fa.querySelector("[name=email]").required && /obligatoire/.test(fa.querySelector("[name=email]").placeholder));
  fa.querySelector("[name=message]").value = "Un prix à corriger";
  fa.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 20));
  check("Votre avis : sans e-mail -> refusé, rien envoyé", appels.length === 0 && doc.getElementById("avis-status").className === "err");
  fa.querySelector("[name=email]").value = "client@example.com";
  fa.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 30));
  const mb = doc.getElementById("avis-merci");
  check("Votre avis : envoyé avec l'e-mail ; « Merci ! Votre avis a bien été envoyé » DANS la carte avec l'adresse, formulaire caché",
    appels.length === 1 && !!mb && !mb.hidden && doc.getElementById("avis").contains(mb) && /Merci ! Votre avis a bien été envoyé/.test(mb.textContent)
    && /client@example\.com/.test(mb.textContent) && fa.hidden);
  mb.querySelector("button").click(); check("Votre avis : « Envoyer un autre message » rouvre le formulaire", !fa.hidden && mb.hidden);
  // § 86 (20/12/2026) : d'abord notre service d'e-mails (-> eau@clicvia.com), Formspree seulement en secours
  const [u1, o1] = appels[0], c1 = JSON.parse(o1.body || "{}");
  check("Votre avis : envoyé d'abord à notre service d'e-mails (site prix-eau, e-mail, message)",
    u1 === "https://api-email.clicvia.com/message" && c1.site === "prix-eau" && c1.email === "client@example.com" && /Un prix à corriger/.test(c1.message));
  appels.length = 0;
  window.fetch = (u, o) => { appels.push([u, o]); return Promise.resolve(u.includes("api-email") ? { ok: false, status: 502 } : { ok: true, status: 200 }); };
  fa.querySelector("[name=message]").value = "Deuxième message"; fa.querySelector("[name=email]").value = "client@example.com";
  fa.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 30));
  check("Votre avis : service d'e-mails en panne -> Formspree en secours, merci affiché",
    appels.length === 2 && appels[1][0].startsWith("https://formspree.io/") && !doc.getElementById("avis-merci").hidden);
  window.fetch = fetchAvant; }
tape("safia");
check("recherche toujours utilisable", !!carte("Safia"));
tape("");
// photos des bouteilles : chaque marque a une photo, OU est notée « sans image libre trouvée » ;
// chaque photo libre (Open Food Facts…) a son crédit sous la photo (accueil + page marque) et en pied de page
const LIBRES = JSON.parse(lire("data/photos_libres.json"));
const sansPhoto = DATA.brands.filter(b => !(b.img && existsSync(join(root, b.img))) && !(b.id in LIBRES.sans_image_libre));
check(`chaque marque a une photo ou est notée sans image libre${sansPhoto.length ? " : " + sansPhoto.map(b => b.name).join(", ") : ""}`, sansPhoto.length === 0);
for (const [id, ph] of Object.entries(LIBRES.photos)) {
  check(`photo libre ${id} : fichier présent, ≤ 60 Ko, page et licence notées`,
    existsSync(join(root, ph.img)) && statSync(join(root, ph.img)).size <= 60000 && /^https:\/\//.test(ph.page) && /^https:\/\/creativecommons\.org\//.test(ph.licence_url) && !!ph.credit);
}
const avecCredit = DATA.brands.filter(b => b.img_credit);
for (const b of DATA.brands.filter(b => Object.values(LIBRES.photos).some(ph => ph.img === b.img)))
  check(`${b.name} : la photo libre a son crédit dans les données`, !!b.img_credit && b.img_credit.page.startsWith("https://"));
tape("");
for (const b of avecCredit) {
  // marque vendue seulement dans un autre format que 1,5 L (Royal 2 L chez Aziza, 28/11/2026) : cachée par le filtre
  // de format par défaut -> on la cherche par son nom, comme un visiteur
  tape(carte(b.name) ? "" : b.name);
  const c = carte(b.name);
  const fig = c?.querySelector(".card-head figure.photo-libre");
  check(`${b.name} : crédit « Photo : ${b.img_credit.source}, CC BY-SA » sous la photo (accueil)`,
    !!fig && fig.querySelector("img")?.getAttribute("src") === b.img && fig.querySelector(".credit-photo")?.textContent.includes(`Photo : ${b.img_credit.source}, CC BY-SA`)
    && !!fig.querySelector(`a[href="${b.img_credit.page}"]`));
  const pm = existsSync(join(root, "marque", b.id, "index.html")) ? lire(`marque/${b.id}/index.html`) : "";
  check(`${b.name} : photo + crédit sur la page marque`, pm.includes(`../../${b.img}`) && pm.includes(`Photo : ${b.img_credit.source}</a>, `) && pm.includes(b.img_credit.page));
}
tape("");
check("photos sans crédit : aucune (chaque photo libre est créditée)",
  DATA.brands.every(b => !b.img || !b.img.startsWith("assets/img/libres/") || b.img_credit));
if (avecCredit.length)
  check("pied de page : crédit Open Food Facts CC BY-SA", doc.querySelector("footer").textContent.includes("Open Food Facts") && doc.querySelector("footer").textContent.includes("CC BY-SA"));
// aucun secret ni e-mail privé dans les fichiers suivis par git
const suivis = execSync("git ls-files", { cwd: root, encoding: "utf8" }).split("\n").filter(f => /\.(html|js|mjs|py|yml|md|txt|json|css|ps1|bat)$/.test(f));
const fuite = suivis.filter(f => /(api[_-]?key|secret|token|password)\s*[:=]\s*["'][A-Za-z0-9_\-]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{30,}|\b\d{8,10}:AA[A-Za-z0-9_\-]{30,}|[A-Za-z0-9._%+-]+@(gmail|yahoo|hotmail|outlook)\.[a-z]+/i.test(lire(f)));
check(`aucun secret ni e-mail privé dans le dépôt${fuite.length ? " : " + fuite.join(", ") : ""}`, fuite.length === 0);

// ---- Affichage : éléments cachés et faux boutons (06/10/2026) ----
check("style : [hidden]{display:none!important} (un élément caché par le JS ne réapparaît jamais à cause d'un display:flex/grid)",
      /\[hidden\]\{display:none!important\}/.test(lire("style.css").replace(/\s+/g, "")));
// Tuiles « icône + petit texte » qui ont l'air de boutons mais ne mènent nulle part (supprimées le 06/10/2026, demande d'Ahmed)
// (une étiquette en gras dans un encadré qui donne une vraie information, ex. « Coût : 50 DT », n'est pas une tuile)
const tuilesSansLien = doc => [...doc.body.querySelectorAll("*")].filter(el => {
  if (/^(a|button|label|summary|svg|h[1-6]|b|strong|em|small|i|option|select|input|textarea|form|header|footer|nav|main|figure|img|section|article)$/i.test(el.tagName)) return false;
  if (el.closest("a,button,label,summary,header,footer,nav,form,svg,[hidden],template")) return false;
  const f = el.firstElementChild;
  if (!f || f.tagName.toLowerCase() !== "svg" || el.querySelector("a,button,input,select,textarea")) return false;
  const t = el.textContent.replace(/\s+/g, " ").trim();
  return t.length > 0 && t.length < 90;
}).map(el => el.textContent.replace(/\s+/g, " ").trim().slice(0, 40));
{
  const morts = ["index.html", ...guides, ...marques].flatMap(f => tuilesSansLien(new JSDOM(lire(f)).window.document).map(t => f + " → " + t));
  check(`accueil, guides et pages marques : aucune carte avec une icône sans lien (pas de faux bouton) ${morts.join(" | ")}`, !morts.length);
}
check("accueil : plus de badges ; « Gratuit, sans inscription » dans l'intro, lien vers les sources gardé", !/badge-c|class="confiance"/.test(lire("index.html"))
  && /Gratuit, sans inscription/.test(lire("index.html")) && /<a href="#sources">sources citées<\/a>/.test(lire("index.html")));

// ---- Boutons « Partager » existants, harmonisés avec les autres sites (06/10/2026) ----
// sans navigator.share : le lien wa.me (avec l'adresse de la page) s'ouvre normalement ; avec : menu de partage du téléphone ; clic compté
{
  const essai = async (chemin, sel, adresse, avecShare) => {
    const h = lire(chemin).replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "");
    const w = new JSDOM(h, { url: adresse, runScripts: "outside-only" }).window;
    w.eval(lire("protection.js"));
    const comptes = [], partages = [], ouverts = [];
    w.goatcounter = { count: o => comptes.push(o) };
    w.open = u => { ouverts.push(u); return null; };
    if (avecShare) Object.defineProperty(w.navigator, "share", { value: d => { partages.push(d); return Promise.resolve(); } });
    const a = w.document.querySelector(sel);
    if (!a) return null;
    const ev = new w.MouseEvent("click", { bubbles: true, cancelable: true });
    a.dispatchEvent(ev);
    await new Promise(ok => setTimeout(ok, 0));
    return { a, ouvert: !ev.defaultPrevented, comptes, partages, ouverts };
  };
  const URLS = "https://prix-eau.clicvia.com/";
  for (const [chemin, sel, adresse] of [["marque/aqualine/index.html", "a.bouton-wa", URLS + "marque/aqualine/"], ["prix-stika/index.html", "a.bouton-wa", URLS + "prix-stika/"], ["quelle-eau/index.html", "a.bouton-wa", URLS + "quelle-eau/"]]) {
    const r = await essai(chemin, sel, adresse, false);
    // partage par lien (demande d'Ahmed, octobre 2026) : la page vidéo du site + l'adresse de la page dans le texte
    check(`${chemin} : sans navigator.share, « Partager » ouvre WhatsApp avec la page vidéo + l'adresse de la page et compte le clic (partage/…)`, !!r && r.ouverts.length === 1
      && r.ouverts[0].startsWith("https://wa.me/?text=") && decodeURIComponent(r.ouverts[0]).includes(adresse) && decodeURIComponent(r.ouverts[0]).includes(URLS + "video/")
      && r.comptes.length === 1 && r.comptes[0].path.startsWith("partage/") && r.comptes[0].event === true);
    const r2 = await essai(chemin, sel, adresse, true);
    check(`${chemin} : avec navigator.share, menu de partage : page vidéo (url) + adresse de la page (texte), WhatsApp pas ouvert en plus`, !!r2 && !r2.ouvert
      && r2.partages.length === 1 && r2.partages[0].url === URLS + "video/" && r2.partages[0].text.includes(adresse) && !r2.ouverts.length);
  }
  // accueil : le petit bouton sous le prix (fabriqué par app.js) passe par le même code
  const ev = new window.MouseEvent("click", { bubbles: true, cancelable: true }), comptes = [], ouv = [];
  window.goatcounter = { count: o => comptes.push(o) };
  const ancienOpen = window.open; window.open = u => { ouv.push(u); return null; };
  top.querySelector(".top-partage").dispatchEvent(ev);
  window.open = ancienOpen;
  check("accueil : sans navigator.share, le petit bouton « Partager » ouvre WhatsApp avec la page vidéo + l'adresse du site et compte le clic", ev.defaultPrevented
    && ouv.length === 1 && decodeURIComponent(ouv[0]).includes(URLS + "video/") && decodeURIComponent(ouv[0]).includes(URLS) && comptes.length === 1 && comptes[0].path === "partage/");
  check("un seul bouton « Partager » par page (pas de doublon)", (lire("marque/aqualine/index.html").match(/href="https:\/\/wa\.me\/\?text=/g) || []).length === 1
    && (lire("prix-stika/index.html").match(/href="https:\/\/wa\.me\/\?text=/g) || []).length === 1);
  // bouton Partager de l'EN-TÊTE sur toutes les pages (règle commune à tous les sites ; oubli corrigé le 09/10/2026)
  const sansBouton = [];
  for (const chemin of ["index.html", "video/index.html", ...guides, ...marques]) {
    const r = await essai(chemin, "header.site .partager[data-partager-video]", URLS + chemin.replace(/index\.html$/, ""), false);
    if (!r || r.a.ownerDocument.querySelectorAll("header.site .partager").length !== 1 || r.ouverts.length !== 1
      || !decodeURIComponent(r.ouverts[0]).includes(URLS + "video/")) sansBouton.push(chemin);
  }
  check(`toutes les pages : un bouton Partager dans l'en-tête qui partage la page vidéo ${sansBouton.join(" | ")}`, !sansBouton.length);
}

// 16/10/2026 — règle commune d'Ahmed : toute cloche d'alerte VIBRE (secousses, immobile si « réduire les animations »)
check("cloche d'alerte qui vibre (.cloche-vibre, règle commune)", /\.cloche-vibre\{[^}]*animation:cloche-secoue[^}]*infinite/.test(lire("style.css"))
  && /prefers-reduced-motion:reduce\)\{\.cloche-vibre\{animation:none/.test(lire("style.css")) && /class="cloche-vibre"[^>]*>🔔/.test(lire("index.html")));

// ---- rapports du mois (18/10/2026, demande d'Ahmed ; règle commune § 25 : articles automatiques mais VRAIS) ----
{ const H = JSON.parse(lire("data/rapports.json")), HI = JSON.parse(lire("data/historique.json")).serie, ms = Object.keys(H.mois).sort(), m = ms[ms.length - 1], d = H.mois[m];
  const h = lire(`rapports/${m}/index.html`), sm = lire("sitemap.xml");
  const dt = v => v.toFixed(3).replace(".", ",") + " DT";
  check(`rapports du mois : liste + une page par mois (${moisRapports.length}), dans le plan du site avec la date de leurs chiffres`, rapports.length === moisRapports.length + 1 && moisRapports.length >= 1
    && ms.every(x => sm.includes(`<loc>https://prix-eau.clicvia.com/rapports/${x}/</loc><lastmod>${H.mois[x].au}</lastmod>`)));
  // chiffres = relevés : la médiane d'une marque est recalculée ici à partir de data/historique.json
  const med = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  check("rapport du mois : prix médian de chaque marque = médiane de ses prix relevés du mois (au moins 3 jours)", Object.entries(d.marques).every(([nom, x]) => {
    const v = HI.filter(j => j.date.slice(0, 7) === m && j.parMarque && j.parMarque[nom]).map(j => j.parMarque[nom]);
    return v.length >= 3 && v.length === x.jours && Math.abs(med(v) - x.med) < 0.0006 && h.includes(dt(x.med)); }));
  check("rapport du mois : JSON-LD Article + FAQ + fil d'Ariane, méthode, « Citer ces chiffres », partage", (() => { const j = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    return j.some(x => x["@type"] === "Article" && x.dateModified >= x.datePublished) && j.some(x => x["@type"] === "FAQPage") && j.some(x => x["@type"] === "BreadcrumbList"); })()
    && h.includes("Comment ces chiffres sont calculés") && h.includes("Citer ces chiffres"));
  // partage (18/10/2026, Ahmed) : UN bouton « Partager ce rapport » (menu du téléphone), qui partage la page du RAPPORT, en haut et en bas
  check("rapports : UN bouton « Partager ce rapport » en haut et en bas (sa propre adresse), pas de lien WhatsApp séparé, signature et description du site",
    moisRapports.every(x => { const hh = lire(`rapports/${x}/index.html`);
      return (hh.match(/data-partage-rapport="https:\/\/prix-eau\.clicvia\.com\/rapports\/\d{4}-\d{2}\/"/g) || []).length === 2
        && hh.includes(`data-partage-rapport="https://prix-eau.clicvia.com/rapports/${x}/"`) && !hh.includes("wa.me/?text=")
        && hh.includes("Un rapport de <b>Prix des Eaux de Tunisie</b>") && /name="description" content="Prix des Eaux de Tunisie — rapport du mois/.test(hh); })
    && lire("protection.js").includes('closest("button[data-partage-rapport]")') && lire("protection.js").includes("Rapport du mois de Prix des Eaux de Tunisie : ") && !lire("protection.js").includes("Prix des Eaux de Tunisie (prix-eau.clicvia.com)"));
  check("rapports : premier mois sans fausse évolution (« Premier rapport », pas de colonne Évolution)", (h0 => h0.includes("Premier rapport") && !h0.includes("<th>Évolution</th>"))(lire(`rapports/${ms[0]}/index.html`)));
  // bilan de fin d'année (31/12/2026, idée 77) : chaque chiffre = médiane du mois × 6, recalculée depuis l'historique ; vraie période annoncée
  for (const a of [...new Set(ms.map(x => x.slice(0, 4)))].filter(a => H.mois[a + "-12"] && ms.filter(x => x.startsWith(a)).length > 1)) {
    const hb = existsSync(join(root, `rapports/${a}/index.html`)) ? lire(`rapports/${a}/index.html`) : "", ar = existsSync(join(root, `ar/rapports/${a}/index.html`)) ? lire(`ar/rapports/${a}/index.html`) : "";
    const mb = ms.filter(x => x.startsWith(a)), noms = [...new Set(mb.flatMap(x => Object.keys(H.mois[x].marques)))];
    const cases = page => Object.fromEntries([...page.matchAll(/<tr><td>(?:<bdi>)?(?:<a [^>]*>)?(?:<bdi>)?([^<]+)<[\s\S]*?<\/tr>/g)].map(t => [t[1], [...t[0].matchAll(/<td class='n'>([^<]*)<\/td>/g)].map(c => c[1])]));
    const cf = cases(hb), ca = cases(ar);
    const faux = noms.filter(n => mb.some((x, i) => { const v = HI.filter(j => j.date.slice(0, 7) === x && j.parMarque && j.parMarque[n]).map(j => j.parMarque[n]);
      const c = (cf[n] || [])[i]; return v.length < 3 ? c !== "—" : !c || Math.abs(parseFloat(c.replace(",", ".")) - med(v) * 6) > 0.004; }));
    check(`bilan ${a} : stika de chaque mois = 6 × médiane des prix relevés (${noms.length} marques), « — » sous 3 jours, mêmes chiffres en arabe` + (faux.length ? " — faux : " + faux.join(", ") : ""),
      noms.length > 5 && !faux.length && JSON.stringify(cf) === JSON.stringify(ca));
    check(`bilan ${a} : période vraie dans le titre, début des relevés dit, avertissement sur les écarts, bouton Partager à son adresse, dans la liste et le plan du site`,
      (mb.length === 12 || (!/<title>[^<]*(bilan|année) 2\d{3}/i.test(hb) && hb.includes("Nos relevés commencent le"))) && hb.includes("Attention</strong> : un écart")
      && (hb.match(new RegExp(`data-partage-rapport="https://prix-eau\\.clicvia\\.com/rapports/${a}/"`, "g")) || []).length === 2 && hb.includes('data-rapport-nom="Bilan de ')
      && lire("protection.js").includes('getAttribute("data-rapport-nom")') && lire("rapports/index.html").includes(`href='${a}/'`) && sm.includes(`<loc>https://prix-eau.clicvia.com/rapports/${a}/</loc>`));
  }
  check("pied de page des pages générées : lien « Rapports du mois »", lire("prix-stika/index.html").includes('href="../rapports/"') && lire("tools/build_guides.py").includes("Rapports du mois"));
}

// ---- 23/10/2026 (décision d'Ahmed : le site doit être AUTONOME) : Otrity RETIRÉ du comparateur, partout (Monoprix aussi, puis REVENU le 22/12/2026 via Glovo)
//      (règle commune § 21 : un test sur TOUTES les pages construites). Seule exception : la liste « Magasin » du formulaire
//      « Signaler un prix » (un visiteur peut signaler un prix vu dans n'importe quel magasin, hors classement).
{
  const RETIREES = /otrity/i;
  const PAGES_RETIREES = ["prix-eau-otrity"];
  const pagesSite = [];
  (function parcourir(d) {
    for (const n of readdirSync(join(root, d))) {
      const p = d ? d + "/" + n : n;
      if (n.startsWith(".") || ["node_modules", "tools"].includes(n) || /preuves/i.test(n)) continue;
      if (statSync(join(root, p)).isDirectory()) parcourir(p); else if (n.endsWith(".html")) pagesSite.push(p);
    }
  })("");
  const sansFormulaire = s => s.replace(/<select name="magasin"[\s\S]*?<\/select>/, "");
  const avecRetirees = pagesSite.filter(f => !PAGES_RETIREES.some(c => f.startsWith(c + "/")) && RETIREES.test(sansFormulaire(lire(f))));
  check(`aucune enseigne retirée (Otrity) dans les pages (${pagesSite.length} pages)${avecRetirees.length ? " — encore dans : " + avecRetirees.slice(0, 5).join(", ") : ""}`,
    pagesSite.length > 40 && !avecRetirees.length);
  const fichiers = ["data/eaux.json", "data/eaux.js", "sitemap.xml", "llms.txt", "manifest.webmanifest", "robots.txt"].filter(f => existsSync(join(root, f)));
  check(`aucune enseigne retirée dans ${fichiers.join(", ")}`, fichiers.length === 6 && fichiers.every(f => !RETIREES.test(lire(f))));
  const J = JSON.parse(lire("data/eaux.json"));
  check("data/eaux.json : enseignes suivies = Carrefour, Géant, Aziza et Monoprix (via Glovo) seulement (stores, statut_sources, prix, non disponible)",
    JSON.stringify(J.stores) === '["Carrefour","Géant","Aziza","Monoprix"]' && Object.keys(J.statut_sources || {}).every(k => ["carrefour", "geant", "aziza", "monoprix"].includes(k))
    && J.brands.every(b => b.products.every(p => [...Object.keys(p.prices), ...(p.non_dispo || [])].every(s => ["Carrefour", "Géant", "Aziza", "Monoprix"].includes(s)))));
  // ---- 28/11/2026 (« fais B » d'Ahmed, accord de Glovo) : Aziza, prix VUS SUR GLOVO au magasin de Gabès ----------------------
  check("Aziza (Glovo) : jamais « non disponible » (un seul magasin lu : son absence ne dit rien des autres magasins Aziza)",
    J.brands.every(b => b.products.every(p => !(p.non_dispo || []).includes("Aziza"))));
  check("Aziza (Glovo) : data/eaux.json dit d'où viennent ses prix (via Glovo, Gabès) et le cite dans les sources",
    J.via?.Aziza?.site === "Glovo" && J.via.Aziza.lieu === "Gabès" && J.sources.some(x => /Aziza/.test(x.name) && /glovoapp\.com/.test(x.url)));
  check("Aziza : logo officiel présent (assets/logos/aziza.png) et déclaré dans LOGOS d'app.js",
    existsSync(join(root, "assets/logos/aziza.png")) && /"Aziza":\s*\{ src: RACINE \+ "assets\/logos\/aziza\.png"/.test(lire("app.js")));
  {
    const avecAziza = cartes().filter(c => [...c.querySelectorAll(".offer .store")].some(e => /Aziza/.test(e.textContent)));
    check(`accueil : chaque prix Aziza porte la mention « prix vu sur Glovo, magasin de Gabès » (${avecAziza.length} fiches)`,
      !J.brands.some(b => b.products.some(p => p.prices.Aziza)) || (avecAziza.length > 0 && avecAziza.every(c => [...c.querySelectorAll(".offer-via")].some(e => e.textContent.includes("prix vu sur Glovo, magasin de Gabès")))));
    const pa = existsSync(join(root, "prix-eau-aziza/index.html")) ? lire("prix-eau-aziza/index.html") : "";
    check("page prix-eau-aziza/ : prix d'Aziza avec la phrase « magasin de Gabès, vus sur Glovo » (FR et AR)",
      pa.includes("vus sur <b>Glovo</b>") && /Gabès/.test(pa) && existsSync(join(root, "ar/prix-eau-aziza/index.html")) && lire("ar/prix-eau-aziza/index.html").includes("قابس"));
    check("robot des prix : produit Glovo en rupture (isOutOfStock) écarté, photos Glovo (lots de bouteilles) jamais reprises",
      /if t\["rupture"\] or not est_eau/.test(lire("tools/collect_prices.py")) && /"image_src": None/.test(lire("tools/collect_prices.py")));
  }
  // ---- 22/12/2026 (idée 53, « fais » d'Ahmed) : Monoprix, prix VUS SUR GLOVO, magasin de Sfax, sinon Tunis --------------------
  {
    const lieu = J.via?.Monoprix?.lieu;
    check(`Monoprix (Glovo) : magasin lu connu (${lieu}), cité dans les sources, jamais « non disponible »`,
      ["Sfax", "Tunis"].includes(lieu) && J.via.Monoprix.url.includes(`/${lieu.toLowerCase()}/stores/monoprix-`)
      && J.sources.some(x => x.name === `Monoprix (prix vus sur Glovo, magasin de ${lieu})`)
      && J.brands.every(b => b.products.every(p => !(p.non_dispo || []).includes("Monoprix"))));
    check("Monoprix : logo officiel présent et déclaré dans LOGOS d'app.js",
      existsSync(join(root, "assets/logos/monoprix.png")) && /"Monoprix":\s*\{ src: RACINE \+ "assets\/logos\/monoprix\.png"/.test(lire("app.js")));
    const offres = [...doc.querySelectorAll(".offer:not(.na)")].filter(o => o.querySelector('.store img[alt="Monoprix"]'));
    // la mention suit directement le prix (avant l'offre suivante)
    const dit = o => { let e = o.nextElementSibling; while (e && !e.classList.contains("offer")) { if (e.textContent.includes(`prix vu sur Glovo, magasin de ${lieu}`)) return true; e = e.nextElementSibling; } return false; };
    check(`accueil : chaque prix Monoprix porte la mention « prix vu sur Glovo, magasin de ${lieu} » (${offres.length} prix)`,
      !J.brands.some(b => b.products.some(p => p.prices.Monoprix)) || (offres.length > 0 && offres.every(dit)));
    if (J.brands.flatMap(b => b.products).filter(p => p.prices.Monoprix && !p.flavor).length >= 3) {
      const pm = lire("prix-eau-monoprix/index.html"), pa = lire("ar/prix-eau-monoprix/index.html");
      check("page prix-eau-monoprix/ : revenue (plus de noindex), magasin lu écrit, FR et AR",
        !/noindex, follow/.test(pm) && !pm.includes("n'est plus suivi") && pm.includes(`magasin de <b>${lieu}</b>, vus sur <b>Glovo</b>`)
        && pa.includes({ Sfax: "صفاقس", Tunis: "تونس" }[lieu]) && !/\{lieu/.test(pm + pa));
    }
  }
  check("app.js : plus de nom ni de logo d'enseigne retirée", !/["']?otrity["']?\s*:/i.test(lire("app.js")) && !/logos\/otrity/.test(lire("app.js")));
  check("accueil affiché : aucune enseigne retirée (hors liste du formulaire « Signaler un prix »)",
    !RETIREES.test([...doc.body.querySelectorAll("*")].filter(e => !e.closest('select[name="magasin"]') && !e.children.length).map(e => e.textContent).join(" ")));
  check("robot des prix : ne lit plus data/otrity.json ni data/monoprix.json, fichiers retirés du dépôt",
    !/(otrity|monoprix)\.json/.test(lire("tools/collect_prices.py")) && !existsSync(join(root, "data/otrity.json")) && !existsSync(join(root, "data/monoprix.json"))
    && !existsSync(join(root, "tools/otrity_local.py")));
  // anciennes pages des enseignes retirées : pas de 404 pour Google, mais une page courte en noindex, hors du plan du site
  for (const c of PAGES_RETIREES) {
    const f = `${c}/index.html`, h = existsSync(join(root, f)) ? lire(f) : "";
    check(`${c}/ : page « n'est plus suivi » en noindex, liens vers l'accueil et les magasins suivis, aucun prix`,
      /<meta name="robots" content="noindex, follow, noai, noimageai">/.test(h) && h.includes("n'est plus suivi par le comparateur")
      && h.includes('href="../"') && h.includes('href="../prix-eau-carrefour/"') && h.includes('href="../prix-eau-geant/"')
      && !/\d,\d{3}(&nbsp;|\s| )DT/.test(h) && !lire("sitemap.xml").includes(c));
  }
}

// ---- 25/11/2026 (plan Google B.1 + B.2) : plan du site HONNÊTE.
//      B.2 : <lastmod> = dernier VRAI changement de la page (tools/lastmod.py, mémoire data/lastmod.json), jamais « aujourd'hui » partout ;
//      B.1 : une page maigre (marque sans aucun prix ni composition) reste en ligne mais en noindex, hors du plan du site.
{
  const sm = lire("sitemap.xml");
  const urls = [...sm.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)];
  const jour = new Date().toISOString().slice(0, 10);
  const datesSm = urls.map(m => m[2]);
  check(`plan du site : chaque adresse a sa date (${urls.length} adresses)`, urls.length > 10 && datesSm.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  check("plan du site : les dates ne sont pas toutes celles du jour, ni toutes identiques (date du dernier vrai changement)",
    !datesSm.every(d => d === jour) && new Set(datesSm).size > 1);
  const LMJ = existsSync(join(root, "data/lastmod.json")) ? JSON.parse(lire("data/lastmod.json")) : {};
  const fichierDe = u => u.replace("https://prix-eau.clicvia.com/", "") + "index.html";
  const faux = urls.filter(m => !/\/rapports\/(\d{4}-\d{2}\/)?$/.test(m[1]) && (!LMJ[fichierDe(m[1])] || LMJ[fichierDe(m[1])].date !== m[2])).map(m => m[1]);
  check("plan du site : la date de chaque page = celle de data/lastmod.json (rapports du mois : date de leurs chiffres)" + (faux.length ? " — " + faux.slice(0, 3).join(", ") : ""), !faux.length);
  check("tools/build_pages.py fabrique les dates avec tools/lastmod.py (pas la date du jour pour tout) et le robot enregistre la mémoire",
    /import lastmod as LM/.test(lire("tools/build_pages.py")) && !/\(u, today\) for u in urls/.test(lire("tools/build_pages.py"))
    && /git add data\//.test(lire(".github/workflows/maj-prix.yml")));
  const avecNoindex = urls.filter(m => { const f = fichierDe(m[1]); return existsSync(join(root, f)) && /<meta name="robots" content="[^"]*noindex/.test(lire(f)); }).map(m => m[1]);
  check("plan du site : aucune page en noindex" + (avecNoindex.length ? " — " + avecNoindex.join(", ") : ""), !avecNoindex.length);
  const jamais = ["index.html", "ar/index.html", "a-propos/index.html", "prix-stika/index.html", "quelle-eau/index.html", "rapports/index.html",
    "prix-eau-carrefour/index.html", "prix-eau-geant/index.html"].filter(f => !existsSync(join(root, f)) || /noindex/.test(lire(f).match(/<meta name="robots"[^>]*>/)?.[0] || ""));
  check("accueil, guides, magasins, a-propos et rapports : jamais en noindex" + (jamais.length ? " — " + jamais.join(", ") : ""), !jamais.length);
  // règle des pages maigres recalculée ici : marque sans produit ET sans composition = noindex ; toute autre marque = indexée
  const J = JSON.parse(lire("data/eaux.json"));
  const CO = JSON.parse(lire("data/composition.js").match(/window\.EAUX_COMPO\s*=\s*({[\s\S]*})\s*;/)[1]).waters;
  const malRangees = J.brands.filter(b => {
    const maigre = !(b.products || []).length && !CO[b.id];
    return ["marque/" + b.id + "/index.html", "ar/marque/" + b.id + "/index.html"].some(f => /noindex/.test(lire(f).match(/<meta name="robots"[^>]*>/)[0]) !== maigre);
  }).map(b => b.id);
  check(`pages maigres : seule une marque sans aucun prix ni composition est en noindex (${J.brands.filter(b => !(b.products || []).length && !CO[b.id]).length} sur ${J.brands.length})`
    + (malRangees.length ? " — " + malRangees.join(", ") : ""), !malRangees.length);
  // données inventées : une page inchangée garde sa date, une page changée prend la date du jour, seule une date qui change n'y change rien
  const { execFileSync } = await import("node:child_process");
  const { mkdtempSync, writeFileSync, mkdirSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const tmp = mkdtempSync(join(tmpdir(), "lastmod-"));
  try {
    mkdirSync(join(tmp, "a"), { recursive: true }); mkdirSync(join(tmp, "b"), { recursive: true });
    writeFileSync(join(tmp, "a/index.html"), '<p>Prix relevés le 01/11/2026</p><p>Safia 0,690 DT</p><link href="s.css?v=1">');
    writeFileSync(join(tmp, "b/index.html"), "<p>Marwa 0,610 DT</p>");
    const py = (jour, code) => JSON.parse(execFileSync(process.platform === "win32" ? "python" : "python3",
      ["-c", `import sys,json;sys.path.insert(0,${JSON.stringify(join(root, "tools"))});import lastmod;print(json.dumps(lastmod.dates(${JSON.stringify(tmp)},["a/index.html","b/index.html"],"${jour}")))`], { encoding: "utf-8" }));
    const j1 = py("2026-11-01");
    writeFileSync(join(tmp, "a/index.html"), '<p>Prix relevés le 02/11/2026</p><p>Safia 0,690 DT</p><link href="s.css?v=2">');
    writeFileSync(join(tmp, "b/index.html"), "<p>Marwa 0,650 DT</p>");
    const j2 = py("2026-11-02");
    check("tools/lastmod.py (données inventées) : page dont seules la date et le ?v= changent = date gardée ; prix changé = date du jour",
      j1["a/index.html"] === "2026-11-01" && j2["a/index.html"] === "2026-11-01" && j2["b/index.html"] === "2026-11-02");
  } catch (e) { check("tools/lastmod.py (données inventées) : " + e.message, false); }
  finally { rmSync(tmp, { recursive: true, force: true }); }
}

// ---- 25/10/2026 (RÈGLE d'Ahmed, règle commune § 44 : « la page Comment fonctionne le site doit être mise à jour chaque fois qu'on
//      modifie le site ») : chaque fonction visible du site (repère dans le code ou les pages) doit être expliquée dans a-propos/
//      (page fabriquée par page_a_propos() de tools/build_guides.py). Nouvelle fonction = une ligne ici + son explication dans la page.
{
  const APF = "a-propos/index.html", ap = existsSync(join(root, APF)) ? lire(APF) : "";
  const acc = lire("index.html"), js = lire("app.js"), prot = lire("protection.js"), ex = f => existsSync(join(root, f));
  const FONCTIONS = [
    ["carte « La moins chère aujourd'hui » + top 5", /id="top-reponse"/.test(acc), /La moins chère aujourd.hui[\s\S]*top.5/],
    ["bouton Partager", /top-partage/.test(js), /Partager/],
    ["classement complet", /compare-more/.test(js), /Voir le classement complet/],
    ["filtre Stika / Bouteille", /id="dd-mode-btn"/.test(acc), /Stika \/ Bouteille/],
    ["filtre Type d'eau", /id="dd-type-btn"/.test(acc), /Type d.eau/],
    ["filtre Format", /id="dd-format-btn"/.test(acc), /« Format »/],
    ["recherche de marque (au son)", /id="q"/.test(acc) && ex("assets/son.js"), /Chercher une marque[\s\S]{0,80}mal écrit/],
    ["tri des marques", /id="sort"/.test(acc), /Trier/],
    ["fiches des marques (prix par magasin, flèche ↓)", /id="grid"/.test(acc), /marque par marque[\s\S]{0,200}flèche/],
    ["composition de l'eau", /Composition/.test(js), /Composition/],
    ["« dans N magasins sur M » (Carrefour)", /offer-mag/.test(js), /dans N magasins sur M/],
    ["écart de prix « selon le magasin »", /offer-ecart/.test(js), /de 0,630 à 0,670 DT selon le magasin/],
    ["3 magasins Géant lus", /"bourgo-mall", "azur-city"/.test(lire("tools/collect_prices.py")), /Tunis City, Azur City \(Ben Arous\) et Bourgo Mall \(Djerba\)/],
    ["« Où Carrefour est moins cher » (page Carrefour)", /def moins_cher_ou/.test(lire("tools/build_guides.py")), /Où Carrefour est moins cher<\/b>/],
    ["« non disponible »", /non disponible/.test(js), /non disponible/],
    ["prix de Monoprix vus sur Glovo (Sfax, sinon Tunis)", /monoprix: "Monoprix"/.test(js), /Prix de Monoprix vus sur Glovo[\s\S]{0,60}magasin de Sfax/],
    ["prix d'Aziza vus sur Glovo (magasin de Gabès)", /viaTxt/.test(js), /Prix d.Aziza vus sur Glovo[\s\S]{0,120}magasin de Gabès/],
    ["« Mon Carrefour » (prix et stock du magasin choisi)", /id="mon-carrefour"/.test(acc), /Mon Carrefour[\s\S]{0,120}CE magasin/],
    ["avertissement des prix anciens", /id="alerte-maj"/.test(acc), /un message vous prévient/],
    ["baisses de prix du jour", /id="baisses"/.test(acc), /Baisses de prix du jour/],
    ["évolution des prix", /id="histo"/.test(acc), /Évolution des prix/],
    ["vote « L'eau préférée des clients »", /id="match-open"/.test(acc), /L.eau préférée des clients/],
    ["signaler un prix", /id="sig-open"/.test(acc), /Signaler un prix vu en magasin/],
    ["prix signalés (vérifiés, hors classement)", ex("data/signalements.js"), /prix signalés[\s\S]{0,120}hors classement/],
    ["fournisseurs d'eau près de vous", /href="fournisseurs\/"/.test(acc) && ex("fournisseurs/index.html"), /href="\.\.\/fournisseurs\/"/],
    ["commande & livraison (bientôt)", /id="livraison-open"/.test(acc), /Commande &amp; livraison/],
    ["alertes Telegram", /t\.me\/prixeautunisie/.test(acc), /Alertes \/ PROMO[\s\S]{0,40}Telegram/],
    ["lien vers Hygiène & Maison (cercle Clicvia)", /data-lien-site="eau-hygiene"/.test(acc), /Produits d&#39;entretien livrés<\/b>[\s\S]{0,80}hygiene\.clicvia\.com/],
    ["questions fréquentes", /class="faq"/.test(acc), /Questions fréquentes/],
    ["votre avis", /id="avis-form"/.test(acc), /Votre avis/],
    ["pages des marques", ex("marque"), /Une page par marque/],
    ["courbe du prix de la stika (pages marques, 30 jours)", existsSync(join(root, "marque")) && readdirSync(join(root, "marque")).some(m => existsSync(join(root, "marque", m, "index.html")) && /class="courbe-stika"/.test(lire(`marque/${m}/index.html`))), /courbe du prix de la stika<\/b> sur les 30 derniers jours/],
    ["prix maximum officiels (sous le classement)", /class="prix-max"/.test(acc), /Prix maximum officiels<\/b>[\s\S]{0,120}19\/08\/2026/],
    ["pages des magasins", ex("prix-eau-carrefour/index.html") && ex("prix-eau-geant/index.html"), /href="\.\.\/prix-eau-carrefour\/"[\s\S]*href="\.\.\/prix-eau-geant\/"/],
    ["prix de la stika", ex("prix-stika/index.html"), /href="\.\.\/prix-stika\/"/],
    ["quelle eau choisir", ex("quelle-eau/index.html"), /href="\.\.\/quelle-eau\/"/],
    ["rapports du mois", ex("rapports/index.html"), /href="\.\.\/rapports\/"[^<]*>Rapports du mois<\/a> :/],
    ["bilan de fin d'année", bilans.length > 0, /en fin d.année, un <b>bilan<\/b>/],
    ["vidéo de présentation", ex("video/index.html"), /href="\.\.\/video\/"/],
    ["installation sur le téléphone / hors connexion", ex("manifest.webmanifest") && ex("sw.js") && /serviceWorker/.test(prot), /installer sur votre téléphone[\s\S]{0,200}sans connexion/],
    ["statistiques anonymes sans cookies", /goatcounter/.test(acc), /sans cookies/],
    ["gratuit, sans inscription", true, /gratuit<\/b>, sans inscription/],
    ["vos données", true, /<h2>Vos données<\/h2>/],
    ["mises à jour automatiques", true, /<h2>Mises à jour automatiques<\/h2>/],
    ["site indépendant", true, /<h2>Site indépendant<\/h2>[\s\S]{0,80}non officiel/],
    ["une adresse par langue (ar/)", ex("ar/index.html") && /class="langue-btn"/.test(acc), /Une adresse par langue[\s\S]{0,120}en arabe \(dans ar\/\)/]];
  const manque = FONCTIONS.filter(([, sur, re]) => sur && !re.test(ap)).map(([n]) => n);
  check(`page « Comment fonctionne le site ? » à jour : chaque fonction du site y est expliquée (${FONCTIONS.length} fonctions)` + (manque.length ? " — manque : " + manque.join(", ") : ""),
    !!ap && manque.length === 0);
  check("a-propos/ : titre « Comment fonctionne le site ? » (et ar/a-propos/ « كيف يعمل الموقع؟ »), indexable, dans le plan du site, refaite chaque nuit par build_guides.py",
    /<h1>Comment fonctionne le site \?<\/h1>/.test(ap) && existsSync(join(root, "ar/a-propos/index.html")) && /<h1>كيف يعمل الموقع؟<\/h1>/.test(lire("ar/a-propos/index.html")) && !/noindex/.test(ap)
    && lire("sitemap.xml").includes("https://prix-eau.clicvia.com/a-propos/") && /def page_a_propos/.test(lire("tools/build_guides.py")));
  const sansLien = ["prix-stika", "quelle-eau", "prix-eau-carrefour", "prix-eau-geant", "rapports", "video", "marque/safia"]
    .filter(c => !/href="(\.\.\/)+a-propos\/"/.test(lire(c + "/index.html")));
  check("lien « Comment fonctionne le site ? » : accueil (sous les barres + pied de page) et pied de page des pages fabriquées" + (sansLien.length ? " — manque : " + sansLien.join(", ") : ""),
    !!doc.querySelector('.lien-comment a[href="a-propos/"]') && !!doc.querySelector('footer a[href="a-propos/"]') && !sansLien.length);
}

// ---- Fournisseurs d'eau (31/12/2026, Ahmed : « on ne donne pas notre base de données ») : page présente, AUCUN numéro ni liste dans ce dépôt public
{
  const f = lire("fournisseurs/index.html"), d = "assets/plateforme/assets/", js = ["reglages.js", "quartiers.js", "relation.js", "proches-client.js", "formulaire.js"].map(n => lire(d + n)).join("\n");
  check("fournisseurs/ : plateforme commune, service privé autorisé par la CSP", /id="demande"/.test(f) && /connect-src[^;"]*https:\/\/proches\.clicvia\.com/.test(f) && /proches\.clicvia\.com\/proches/.test(lire(d + "reglages.js")));
  check("fournisseurs/ : aucune liste de fournisseurs dans le site (privée)", !existsSync(join(root, d + "proches")) && !/"[2-59]\d{7}"/.test(js) && !/tel:\+216\d/.test(f));
}

// ---- « Mon Carrefour » (07/11/2026, choix d'Ahmed) : données INVENTÉES (règle § 37) : un magasin qui n'a pas une eau en stock =
// « non disponible » chez Carrefour ; un magasin qui l'a = SON prix ; sans choix = comme avant ; choix inconnu = ignoré
{
  const eaux = JSON.parse(JSON.stringify(window.EAUX_DATA));
  const cible = eaux.brands.flatMap(b => b.products.map(p => ({ b, p }))).find(x => x.p.prices && x.p.prices.Carrefour != null);
  eaux.magasins_carrefour = { mag_a: "Carrefour Market A", mag_b: "Carrefour Market B" };
  eaux.brands.forEach(b => b.products.forEach(p => { if (p.prices && p.prices.Carrefour != null) p.par_mag = { Carrefour: { mag_a: p.prices.Carrefour } }; }));
  cible.p.par_mag = { Carrefour: { mag_a: 0.777 } };            // vendue seulement au magasin A, à 0,777
  const ouvrir = choix => {
    const d = new JSDOM(html, { url: "https://prix-eau.clicvia.com/", runScripts: "outside-only", pretendToBeVisual: true });
    d.window.open = () => null; d.window.fetch = async () => ({ ok: true, json: async () => ({}), text: async () => "" });
    if (choix) d.window.localStorage.setItem("mon-carrefour", choix);
    d.window.eval("window.EAUX_DATA = " + JSON.stringify(eaux) + ";");
    for (const f of ["data/composition.js", "data/historique.js", "data/baisses.js", "data/votes.js", "data/signalements.js", "protection.js", "assets/son.js", "app.js"])
      if (existsSync(join(root, f))) d.window.eval(lire(f));
    return d.window;
  };
  const prod = w => w.EAUX_DATA.brands.find(b => b.id === cible.b.id).products.find(p => p.format === cible.p.format && p.category === cible.p.category);
  const wa = ouvrir("mag_a"), wb = ouvrir("mag_b"), w0 = ouvrir(""), wx = ouvrir("inconnu");
  const sel = wa.document.getElementById("mon-carrefour");
  check("« Mon Carrefour » : liste des magasins affichée ; magasin A = SON prix ; magasin B (pas en stock) = « non disponible » chez Carrefour ; sans choix ou choix inconnu = inchangé",
    !!sel && !wa.document.getElementById("mon-carrefour-ligne").hidden && sel.options.length === 3 && sel.value === "mag_a"
    && prod(wa).prices.Carrefour === 0.777 && prod(wb).prices.Carrefour === undefined && (prod(wb).non_dispo || []).includes("Carrefour")
    && prod(w0).prices.Carrefour === cible.p.prices.Carrefour && prod(wx).prices.Carrefour === cible.p.prices.Carrefour);
  // écart de prix entre magasins (idée 62, 25/12/2026) : écrit seulement s'il existe, jamais quand le visiteur a choisi son magasin
  const eau15 = eaux.brands.flatMap(b => b.products).find(p => p.prices && p.prices.Carrefour != null && p.liters === 1.5 && p.category === "plate");
  const ecarts = (choix, haut) => {                 // textes affichés dans la page (mode stika au départ : × 6)
    eaux.brands.forEach(b => b.products.forEach(p => { if (p.prices.Carrefour != null) p.par_mag = { Carrefour: { mag_a: p.prices.Carrefour, mag_b: p.prices.Carrefour } }; }));
    eau15.prices.Carrefour = haut; eau15.par_mag = { Carrefour: { mag_a: 0.63, mag_b: haut } };
    return [...ouvrir(choix).document.querySelectorAll(".offer-ecart")].map(x => x.textContent.replace(/\s/g, " "));
  };
  const e0 = ecarts("", 0.67), eEgal = ecarts("", 0.63), eChoix = ecarts("mag_a", 0.67), eFaux = ecarts("", 6.3);
  check(`écart de prix entre magasins : « de 3,780 à 4,020 DT selon le magasin » (stika) ; rien si prix égaux, magasin choisi ou prix aberrant (« ${e0.join(" | ")} »)`,
    e0.length === 1 && e0[0] === "de 3,780 à 4,020 DT selon le magasin" && !eEgal.length && !eChoix.length && !eFaux.length);
  const attendu = window.EAUX_DATA.brands.flatMap(b => b.products.filter(p => { const v = Object.values((p.par_mag || {}).Carrefour || {});
    return p.prices.Carrefour != null && v.length > 1 && Math.max(...v) - Math.min(...v) >= 0.001 && Math.max(...v) <= 2 * Math.min(...v); }).map(p => b.id));
  const nbPage = (lire("prix-eau-carrefour/index.html").match(/selon le magasin<\/small>/g) || []).length;
  check(`écart de prix entre magasins : même nombre d'eaux sur la page Carrefour que dans les données (${nbPage} / ${attendu.length}), et sur les pages marques`,
    nbPage === attendu.length && attendu.every(id => /selon le magasin\)<\/small>/.test(lire(`marque/${id}/index.html`))));
}


// ---- UNE ADRESSE PAR LANGUE (21/11/2026, demande d'Ahmed ; règle commune § 8 point 9) : chaque page publique existe en français à son
//      adresse et en arabe dans ar/<même chemin> (tools/langues.py), chacune dans UNE langue, qui se citent (hreflang fr / ar / x-default),
//      avec son canonical, son bouton de langue (vrai lien vers l'autre adresse), des liens qui marchent, des titres arabes uniques.
{
  const SITE = "https://prix-eau.clicvia.com/";
  const frPages = ["index.html", ...guides, "prix-eau-carrefour/index.html", "prix-eau-geant/index.html", "a-propos/index.html", "fournisseurs/index.html", ...marques, ...rapports, ...bilans]
    .filter(f => existsSync(join(root, f)));
  const chemin = f => f.replace(/index\.html$/, "");
  const manquantes = frPages.filter(f => !existsSync(join(root, "ar/" + f)));
  check(`une adresse par langue : chaque page française a sa page arabe dans ar/ (${frPages.length} pages)` + (manquantes.length ? " — manque : " + manquantes.slice(0, 4).join(", ") : ""),
    frPages.length >= 45 && !manquantes.length);
  const arPages = frPages.filter(f => existsSync(join(root, "ar/" + f))).map(f => "ar/" + f);
  const STOP = /(?<![\p{L}'’])(le|la|les|des|du|de|et|est|pour|avec|dans|sur|une|un|aux|au|par|prix|eau|eaux|bouteilles?|chez|aujourd'hui|voir|votre|vous|nous|plus|moins|marques?|source|stika)(?![\p{L}'’])/iu;
  const texte = (h, lang) => {
    h = h.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ").replace(/<a class="langue-btn"[\s\S]*?<\/a>/g, " ");
    if (lang === "ar") h = h.replace(/<bdi>[\s\S]*?<\/bdi>/g, " ").replace(/<select name="magasin"[\s\S]*?<\/select>/g, " ");
    else h = h.replace(/<p class="verset-ligne[\s\S]*?<\/p>/g, " ");          // seule exception voulue : le verset sur la photo du bandeau
    return h.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;|&#\d+;/g, " ");
  };
  const arabeSurFr = frPages.filter(f => /[؀-ۿ]/.test(texte(lire(f), "fr")));
  check("pages françaises : aucun texte arabe affiché (seuls le bouton « العربية » et le verset du bandeau)" + (arabeSurFr.length ? " — encore : " + arabeSurFr.slice(0, 4).join(", ") : ""), !arabeSurFr.length);
  const frSurAr = arPages.map(f => { const m = texte(lire(f), "ar").match(STOP); return m ? `${f} (« ${m[0]} »)` : ""; }).filter(Boolean);
  check("pages arabes : aucun mot français affiché (noms de marques, magasins et lieux isolés permis)" + (frSurAr.length ? " — encore : " + frSurAr.slice(0, 4).join(", ") : ""), !frSurAr.length);
  const tete = (f, lang) => {
    const h = lire(f), c = chemin(f.replace(/^ar\//, "")), fr = SITE + c, ar = SITE + "ar/" + c;
    const ok = h.includes(`<link rel="alternate" hreflang="fr" href="${fr}">`) && h.includes(`<link rel="alternate" hreflang="ar" href="${ar}">`)
      && h.includes(`<link rel="alternate" hreflang="x-default" href="${fr}">`) && h.includes(`<link rel="canonical" href="${lang === "ar" ? ar : fr}">`)
      && h.includes(`<meta property="og:url" content="${lang === "ar" ? ar : fr}">`) && (h.match(/rel="alternate" hreflang=/g) || []).length === 3
      && h.includes(`<meta property="og:locale" content="${lang === "ar" ? "ar_AR" : "fr_FR"}">`)
      && (lang === "ar" ? /<html lang="ar" dir="rtl" translate="no"[^>]* data-langue-fixe="ar"/.test(h) : /<html lang="fr" translate="no"[^>]* data-langue-fixe="fr"/.test(h));
    return ok ? "" : f;
  };
  const tetesKo = [...frPages.map(f => tete(f, "fr")), ...arPages.map(f => tete(f, "ar"))].filter(Boolean);
  check("hreflang fr / ar / x-default réciproques, canonical et og:url propres à chaque langue, og:locale, <html lang / dir> (toutes les pages)"
    + (tetesKo.length ? " — à revoir : " + tetesKo.slice(0, 4).join(", ") : ""), !tetesKo.length);
  // bouton de langue : un vrai lien vers l'autre adresse de la MÊME page
  const resoudre = (f, href) => { const base = f.split("/").slice(0, -1); for (const x of href.split(/[?#]/)[0].split("/")) { if (!x || x === ".") continue; if (x === "..") base.pop(); else base.push(x); }
    const p = base.join("/"); return href.split(/[?#]/)[0].endsWith("/") || href === "" ? (p ? p + "/" : "") + "index.html" : p; };
  const boutonsKo = [...frPages, ...arPages].filter(f => { const m = lire(f).match(/<a class="langue-btn" href="([^"]*)" hreflang="(fr|ar)"/);
    return !m || resoudre(f, m[1]) !== (f.startsWith("ar/") ? f.slice(3) : "ar/" + f) || m[2] !== (f.startsWith("ar/") ? "fr" : "ar"); });
  check("bouton de langue de chaque page = lien vers la même page dans l'autre langue" + (boutonsKo.length ? " — à revoir : " + boutonsKo.slice(0, 4).join(", ") : ""), !boutonsKo.length);
  // liens et fichiers des pages arabes : tout ce qui est relatif existe (pages restées dans ar/, fichiers pris à la racine)
  const morts = [];
  for (const f of arPages) {
    const h = lire(f).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
    for (const m of h.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const u = m[1];
      if (/^([a-z]+:|\/\/|#|\?|\/)/i.test(u)) continue;
      if (!existsSync(join(root, resoudre(f, u)))) morts.push(`${f} → ${u}`);
    }
  }
  check("pages arabes : chaque lien et chaque fichier relatif existe (pages dans ar/, style, scripts, images à la racine)" + (morts.length ? " — morts : " + morts.slice(0, 4).join(", ") : ""), !morts.length);
  const titresAr = arPages.filter(f => !f.includes("prix-eau-")).map(f => (lire(f).match(/<title>([^<]*)<\/title>/) || [, ""])[1]);
  const descAr = arPages.map(f => (lire(f).match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
  check("pages arabes : titres en arabe, uniques, de 10 à 70 caractères ; descriptions de 40 à 170",
    titresAr.every(t => /[؀-ۿ]/.test(t) && t.length >= 10 && t.length <= 70) && new Set(titresAr).size === titresAr.length
    && descAr.every(d => /[؀-ۿ]/.test(d) && d.length >= 40 && d.length <= 170));
  const jsonKo = arPages.filter(f => [...lire(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].some(m => { try { JSON.parse(m[1]); return false; } catch { return true; } }));
  const jsonFrAr = frPages.filter(f => [...lire(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].some(m => /[؀-ۿ]/.test(m[1])));
  check("données Google (JSON-LD) : lisibles sur les pages arabes, sans arabe sur les pages françaises", !jsonKo.length && !jsonFrAr.length);
  const sm = lire("sitemap.xml");
  check("plan du site : chaque page française ET sa page arabe (ar/…), pas les pages retirées",
    frPages.filter(f => !/<meta name="robots" content="[^"]*noindex/.test(lire(f))).every(f => sm.includes(`<loc>${SITE}${chemin(f)}</loc>`) && sm.includes(`<loc>${SITE}ar/${chemin(f)}</loc>`)) && !/ar\/prix-eau-otrity/.test(sm)
    && !existsSync(join(root, "ar/prix-eau-otrity")) && !existsSync(join(root, "ar/video")));
  check("page retirée (Otrity) et vidéo : une seule adresse, sans bouton de langue ni hreflang",
    ["prix-eau-otrity/index.html", "video/index.html"].every(f => !/langue-btn|hreflang|data-langue-fixe/.test(lire(f))));
  // LANGUES.LIENS (10/12/2026) : Bing montrait la page d'une langue aux recherches de l'autre (vu sur Documents). Sur CHAQUE page des deux
  //   langues : content-language = <html lang>, lien <a hreflang rel="alternate"> lisible sans script vers l'autre version, titre <= 60
  //   (70 en arabe) sans « … », description 40-155 ; plan du site : xhtml:link fr / ar / x-default = les adresses du <head>.
  {
    const deco = t => t.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const ko = [];
    for (const f of [...frPages, ...arPages]) {
      const h = lire(f), lang = f.startsWith("ar/") ? "ar" : "fr", autre = lang === "ar" ? "fr" : "ar";
      if (!h.includes(`<meta http-equiv="content-language" content="${lang}">`)) ko.push(`${f} : content-language`);
      const t = deco((h.match(/<title>([^<]*)<\/title>/) || [, ""])[1]), d = deco((h.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
      if (!t || t.length > (lang === "ar" ? 70 : 60) || /…|\.\.\./.test(t)) ko.push(`${f} : titre ${t.length} « ${t} »`);
      if (d.length < 40 || d.length > 155) ko.push(`${f} : description ${d.length}`);
      const cible = lang === "ar" ? f.slice(3) : "ar/" + f;
      const liens = [...h.replace(/<head>[\s\S]*?<\/head>/, "").matchAll(/<a\b[^>]*>/g)].map(m => m[0])
        .filter(a => a.includes(`hreflang="${autre}"`) && /\brel="alternate"/.test(a) && resoudre(f, (a.match(/\shref="([^"]*)"/) || [, "#"])[1]) === cible);
      if (!liens.length) ko.push(`${f} : aucun lien <a hreflang="${autre}" rel="alternate"> vers ${cible}`);
    }
    check("LANGUES.LIENS : chaque page fr/ar a content-language, un lien <a hreflang rel=alternate> vers l'autre langue, titre <= 60 (ar 70), description 40-155"
      + (ko.length ? ` — ${ko.length} défaut(s) : ` + ko.slice(0, 4).join(" ; ") : ""), frPages.length >= 45 && !ko.length);
    const smKo = [];
    if (!sm.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) smKo.push("xmlns:xhtml absent");
    const blocs = new Map([...sm.matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(m => [m[1], m[2]]));
    for (const f of frPages.filter(f => !/<meta name="robots" content="[^"]*noindex/.test(lire(f)))) {
      const fr = SITE + chemin(f), ar = SITE + "ar/" + chemin(f);
      for (const u of [fr, ar]) {
        const b = blocs.get(u) || "";
        if (![["fr", fr], ["ar", ar], ["x-default", fr]].every(([hl, a]) => b.includes(`<xhtml:link rel="alternate" hreflang="${hl}" href="${a}"/>`))) smKo.push(u);
      }
    }
    check("LANGUES.LIENS : plan du site avec xhtml:link fr / ar / x-default pour chaque page des deux langues" + (smKo.length ? " — " + smKo.slice(0, 3).join(", ") : ""), !smKo.length);
  }
  check("formulaire « Signaler un prix » de la page arabe : valeurs envoyées en français (lues par tools/signalements.py), texte en arabe",
    /<option value="1,5 L" selected>1,5 لتر<\/option>/.test(lire("ar/index.html")) && /<option value="une stika">ستيكة<\/option>/.test(lire("ar/index.html"))
    && /<option value="Plate">عادي<\/option>/.test(lire("ar/index.html")) && /<option value="Autre">مغازة أخرى<\/option>/.test(lire("ar/index.html")));

  // accueil arabe dans jsdom : app.js écrit le classement, la carte « الأرخص اليوم » et les cartes EN ARABE, images prises à la racine
  const htmlAr = lire("ar/index.html").replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "");
  const dAr = new JSDOM(htmlAr, { url: SITE + "ar/", runScripts: "outside-only", pretendToBeVisual: true });
  dAr.window.open = () => null; dAr.window.fetch = async () => ({ ok: true, json: async () => ({}), text: async () => "" });
  for (const f of ["data/eaux.js", "data/composition.js", "data/historique.js", "data/baisses.js", "data/votes.js", "data/signalements.js", "protection.js", "assets/son.js", "assets/textes-ar.js", "app.js"])
    if (existsSync(join(root, f))) { try { dAr.window.eval(lire(f)); } catch (e) { check(`ar/ : chargement de ${f} (${e.message})`, false); } }
  const da = dAr.window.document;
  const corpsAr = [...da.body.querySelectorAll("*")].filter(e => !e.children.length && !e.closest("bdi, select, script, style, .langue-btn")).map(e => e.textContent).join(" ");
  const motFr = corpsAr.match(STOP);
  check("accueil arabe (jsdom) : classement, carte « الأرخص اليوم », cartes des marques et pied de page écrits par app.js en arabe" + (motFr ? ` — mot français : « ${motFr[0]} »` : ""),
    /الأرخص اليوم/.test(da.getElementById("top-reponse").textContent) && /علامة/.test(da.getElementById("stats").textContent)
    && da.querySelectorAll("#grid .card").length > 5 && /سعر/.test(da.getElementById("grid").textContent) && !motFr && /أسعار تقريبية/.test(da.getElementById("foot").textContent));
  const imgs = [...da.querySelectorAll("#grid img, #top-reponse img")].map(i => i.getAttribute("src")).filter(Boolean);
  check("accueil arabe : photos des bouteilles et logos des magasins pris à la racine (../assets/…)", imgs.length > 5 && imgs.every(u => u.startsWith("../") && existsSync(join(root, u.slice(3).split("?")[0]))));
  // protection.js : renvois de langue (crochet window.allerVers)
  const essai = (page, url, { referrer = "", garde = "", ua = "" } = {}) => {
    const h = lire(page).replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "");
    const d = new JSDOM(h, { url, referrer: referrer || undefined, runScripts: "outside-only", pretendToBeVisual: true });
    if (ua) Object.defineProperty(d.window.navigator, "userAgent", { value: ua });
    let vers = null; d.window.allerVers = u => { vers = u; };
    if (garde) d.window.localStorage.setItem("langue", garde);
    d.window.eval(lire("protection.js"));
    return { vers, w: d.window };
  };
  check("ancien lien « ?lang=ar » sur une page française → page arabe (mêmes autres paramètres, même ancre)", essai("index.html", SITE + "?lang=ar&x=1#avis").vers === "ar/?x=1#avis"
    && essai("marque/safia/index.html", SITE + "marque/safia/?lang=ar").vers === "../../ar/marque/safia/");
  check("langue gardée : renvoi seulement en venant d'une page du site, jamais depuis Google, jamais pour un robot",
    essai("index.html", SITE, { referrer: SITE + "ar/prix-stika/", garde: "ar" }).vers === "ar/"
    && essai("index.html", SITE, { referrer: "https://www.google.com/", garde: "ar" }).vers === null
    && essai("index.html", SITE, { garde: "ar" }).vers === null
    && essai("index.html", SITE, { referrer: SITE + "ar/", garde: "ar", ua: "Mozilla/5.0 (compatible; Googlebot/2.1)" }).vers === null
    && essai("ar/index.html", SITE + "ar/", { referrer: SITE, garde: "ar" }).vers === null);
  { const { w } = essai("ar/prix-stika/index.html", SITE + "ar/prix-stika/?x=2#top"); let vers = null; w.allerVers = u => { vers = u; };
    w.document.querySelector("a.langue-btn").dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
    check("bouton de langue : ouvre l'autre adresse avec les mêmes paramètres et la même ancre, et retient le choix", vers === "../../prix-stika/?x=2#top" && w.localStorage.getItem("langue") === "fr"); }
  check("robot de nuit : enregistre aussi les pages arabes (ar/) ; langues.py ne refait jamais une page arabe sans sa page française",
    /git add [^\n]*\bar\//.test(lire(".github/workflows/maj-prix.yml")) && /def nettoyer/.test(lire("tools/langues.py")) && /LG\.ecrire_tout/.test(lire("tools/build_pages.py")));
}

// 17/11/2026 (liste des « 20 points » d'Ahmed, règles communes § 55 et § 58) : page 404 commune + liens Confidentialité / Conditions
{ const h404 = existsSync(join(root, "404.html")) ? lire("404.html") : "", j404 = existsSync(join(root, "404.js")) ? lire("404.js") : "";
  check("page 404 commune à la racine publiée (404.html qui charge /404.js « Recherche de la page »)",
    /<title>Page introuvable — [^<]+<\/title>/.test(h404) && h404.includes('<script src="/404.js"></script>') && j404.includes("Recherche de la page"));
  const autres = ["a-propos/index.html", "video/index.html", "prix-eau-carrefour/index.html", "prix-eau-geant/index.html",
    "prix-eau-monoprix/index.html", "prix-eau-otrity/index.html"].filter(f => existsSync(join(root, f)));
  const sansLiens = [...toutesPages, ...autres].filter(f => { const pied = (lire(f).match(/<footer[\s\S]*?<\/footer>/) || [""])[0];
    return !/<a href="https:\/\/clicvia\.com\/confidentialite\/"[^>]*>Confidentialité<\/a>/.test(pied)
      || !/<a href="https:\/\/clicvia\.com\/conditions\/"[^>]*>Conditions d'utilisation<\/a>/.test(pied); });
  check(`liens « Confidentialité » et « Conditions d'utilisation » (clicvia.com) dans le pied de chaque page (${toutesPages.length + autres.length} pages)`
    + (sansLiens.length ? " — manque : " + sansLiens.slice(0, 3).join(", ") : ""), sansLiens.length === 0); }

// 23/11/2026 (cercle Clicvia CE.8, règle commune § 67) : lien sobre vers Hygiène & Maison sur l'accueil FR (-> hygiene.clicvia.com/)
// et AR (-> hygiene.clicvia.com/ar/), jamais l'inverse ; clic compté « lien-site/eau-hygiene » sans bloquer la navigation.
for (const [f, url, adresse] of [["index.html", "https://hygiene.clicvia.com/", "https://prix-eau.clicvia.com/"], ["ar/index.html", "https://hygiene.clicvia.com/ar/", "https://prix-eau.clicvia.com/ar/"]]) {
  if (!existsSync(join(root, f))) { check(`${f} : présent pour le lien Hygiène & Maison`, false); continue; }
  const h = lire(f).replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "");
  const w = new JSDOM(h, { url: adresse, runScripts: "outside-only" }).window;
  w.eval(prot);
  const comptes = []; w.goatcounter = { count: o => comptes.push(o) };
  const liens = [...w.document.querySelectorAll('a[href*="hygiene.clicvia.com"]')];
  const a = liens[0];
  let ouvert = false;
  if (a) { const ev = new w.MouseEvent("click", { bubbles: true, cancelable: true }); a.dispatchEvent(ev); ouvert = !ev.defaultPrevented; }
  check(`${f} : un seul lien vers Hygiène & Maison (${url}), nouvel onglet rel="noopener", clic compté lien-site/eau-hygiene sans bloquer`,
    liens.length === 1 && a.getAttribute("href") === url && a.target === "_blank" && /noopener/.test(a.rel)
    && a.dataset.lienSite === "eau-hygiene" && ouvert && comptes.length === 1 && comptes[0].path === "lien-site/eau-hygiene" && comptes[0].event === true);
}

// UNE PAGE = UNE SEULE LANGUE, Y COMPRIS LES TEXTES CACHÉS (règle commune § 73, 29/11/2026 ; défaut vu : <title> et og:title de video/
// « Vidéo de présentation · الفيديو التقديمي » sur une page française) : sur TOUTES les pages construites (accueil, ar/, marques, guides,
// magasins, rapports, a-propos, video/…), <title> (page et SVG), alt, aria-label, title, placeholder et meta (description, og, twitter) :
// page non arabe = aucune lettre arabe (hors élément marqué lang="ar" et bouton de langue) ; page arabe = aucune phrase française.
{
  const ARABE = /[؀-ۿ]/;
  const PETITS = /^(le|la|les|des|du|de|une|un|pour|avec|sur|dans|ou|et|au|aux|vos|votre|voir|par|est|en)$/i;
  const phraseFr = v => { const t = v.replace(/&[a-z#0-9]+;/gi, " "); if (ARABE.test(t)) return false;
    const m = t.match(/[A-Za-zÀ-ÿ’']{2,}/g) || []; return m.length >= 3 && m.some(w => PETITS.test(w)) && /[a-zàâçéèêëîïôûù]{3}/.test(t); };
  const caches = h => { const out = [], sans = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
    for (const m of sans.matchAll(/<title\b([^>]*)>([^<]*)<\/title>/g)) if (!/\blang="/.test(m[1])) out.push(["title", m[2]]);
    for (const m of sans.matchAll(/<[a-zA-Z][^<>]*>/g)) { const b = m[0];
      if (/\slang="/.test(b) && !/^<html\b/i.test(b)) continue;
      if (/class="[^"]*\b(?:langue-btn|lang-btn|btn-langue|langues?)\b|\shreflang=|data-autre-langue|href="[^"]*(?:(?:^|\/)ar\/|[?&]lang=)/.test(b)) continue;
      for (const a of b.matchAll(/\s(alt|aria-label|title|placeholder)="([^"]*)"/g)) out.push([a[1], a[2]]);
      if (/^<meta\b/.test(b) && /(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"/.test(b)) {
        const c = b.match(/\scontent="([^"]*)"/); if (c) out.push(["meta", c[1]]); } }
    return out; };
  const pages = [];
  (function parcourir(d) { for (const n of readdirSync(join(root, d))) { const p = d ? d + "/" + n : n;
    if (["node_modules", ".git", "tools", "assets", "data"].includes(n) || n.startsWith(".")) continue;
    if (statSync(join(root, p)).isDirectory()) parcourir(p); else if (n.endsWith(".html")) pages.push(p); } })("");
  const ko = [];
  for (const p of pages) {
    const h = lire(p), lang = (h.match(/<html[^>]*\slang="([^"]+)"/) || [])[1] || "";
    for (const [k, v0] of caches(h)) {
      const v = v0.replace(/“[^”]*”|«[^»]*»|"[^"]*"/g, " ");
      if (lang === "ar" ? phraseFr(v) : ARABE.test(v)) ko.push(`${p} ${k} « ${v0.slice(0, 50)} »`);
    }
  }
  check(`§ 73 : textes cachés (title, alt, aria-label, placeholder, meta) dans la langue de chaque page (${pages.length} pages) ${ko.slice(0, 3).join(" | ")}`,
    pages.length > 80 && pages.includes("video/index.html") && !ko.length);
}

// ---- 05/12/2026 (idées 3 et 12 du carnet, « fais tout » d'Ahmed) : prix maximum officiels sous le classement (FR + AR) et
//      courbe du prix de la stika sur chaque page marque (30 derniers jours de data/historique.json, ≥ 3 jours, SVG sans script)
{
  const acc = lire("index.html"), accAr = lire("ar/index.html");
  const pm = (acc.match(/<p class="prix-max">([^<]*)<\/p>/) || [])[1] || "", pmAr = (accAr.match(/<p class="prix-max">([^<]*)<\/p>/) || [])[1] || "";
  check("prix maximum officiels : une ligne sous le classement, FR (0,600 · 0,800 · 0,850 · 0,950 DT, 19/08/2026) et AR (en arabe)",
    /0,5 L 0,600 · 1 L 0,800 · 1,5 L 0,850 · 2 L 0,950 DT/.test(pm) && /19\/08\/2026/.test(pm)
    && acc.indexOf('class="prix-max"') > acc.indexOf('id="compare"') && /[\u0600-\u06FF]/.test(pmAr) && /0,850/.test(pmAr) && !/Prix maximum/.test(pmAr));
  const histo = JSON.parse(lire("data/historique.json")).serie || [];
  const fin = histo.length ? histo.map(j => j.date).sort().at(-1) : "";
  const debut = fin ? new Date(Date.parse(fin) - 29 * 864e5).toISOString().slice(0, 10) : "";
  const eaux = JSON.parse(lire("data/eaux.json"));
  let avec = 0; const ko = [];
  for (const b of eaux.brands) {
    const n = histo.filter(j => j.date >= debut && (j.parMarque || {})[b.name]).length;
    for (const [f, ar] of [[`marque/${b.id}/index.html`, false], [`ar/marque/${b.id}/index.html`, true]]) {
      if (!existsSync(join(root, f))) continue;
      const h = lire(f), fig = (h.match(/<figure class="courbe-stika">[\s\S]*?<\/figure>/) || [])[0] || "";
      if (n < 3) { if (fig) ko.push(f + " : courbe avec moins de 3 jours"); continue; }
      const pts = (fig.match(/<circle class="courbe-pt"/g) || []).length, t = (fig.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      if (pts !== n) ko.push(`${f} : ${pts} points au lieu de ${n}`);
      if (ar ? !/[\u0600-\u06FF]/.test(t) || /\bsur\b|\bjours\b/.test(t) : /[\u0600-\u06FF]/.test(t) || !/jours/.test(t)) ko.push(f + " : titre de la courbe pas dans la langue de la page");
      if (/<script|\son[a-z]+=/.test(fig) || /NaN|undefined/.test(fig)) ko.push(f + " : script ou NaN dans la courbe");
      if (!ar) avec++;
    }
  }
  check(`pages marques : courbe du prix de la stika sur 30 jours (${avec} marques), un point par jour de prix, rien sous 3 jours, titre dans la langue de la page ${ko.slice(0, 3).join(" | ")}`,
    avec > 0 && !ko.length);
}

// DESIGN.1 (§ 77, 05/12/2026) : rien qui se chevauche dans l'en-tête et la carte « La moins chère », cibles à toucher ≥ 24 px
{ const st = lire("style.css"), ix = lire("index.html");
  check("DESIGN.1 : en-tête au téléphone, le titre ne passe plus sous les boutons (marge, pas de remplissage, aussi en arabe)",
    /\.titre, html\[dir="rtl"\] \.titre\{padding-inline-end:0; margin-inline-end:88px; flex-basis:calc\(100% - 88px\)\}/.test(st));
  check("DESIGN.1 : carte « La moins chère », bouton Partager sous le lien (plus posé dessus)", /\.top-carte \.top-partage\{position:static/.test(st) && /\.top-carte\{display:flex; flex-direction:column/.test(st));
  check("DESIGN.1 : liens du pied à 44 px, nom des marques et « Signaler un prix » à 24 px au moins",
    /\.pied-nav a\{min-height:44px/.test(st) && /\.marque-lien\{padding-block:2px\}/.test(st) && /\.sig-btn\{padding-block:3px; margin-block:-3px\}/.test(st));
  check("DESIGN.1 : texte des sources du pied = un paragraphe (liens dans le texte)", /<p class="pied-sources" id="foot"><\/p>/.test(ix));
}

// § 73 (16/12/2026, robot liens-sites de projets-ahmed) : un lien vers un AUTRE de nos sites = même langue que la page
// (Documents : arabe à la racine, français sous /fr/ ; les autres : arabe sous /ar/ ; annuaires : accueil, gouvernorats, métiers seulement)
{
  const ICI73 = "prix-eau.clicvia.com";
  const AR_SOUS_AR = new Set(["clicvia.com", "immobilier.clicvia.com", "prix-eau.clicvia.com", "hygiene.clicvia.com", "concours.clicvia.com",
    "appels-offres.clicvia.com", "tendances.clicvia.com", "code.clicvia.com", "outils.clicvia.com", "voiture.clicvia.com", "comptes.clicvia.com", "eau.clicvia.com"]);
  const ANNU = new Set(["pros.clicvia.com", "auto-ecoles.clicvia.com", "avocats.clicvia.com", "comptables.clicvia.com", "mariage.clicvia.com", "entreprises.clicvia.com"]);
  const malLangue = (href, l, ici) => {
    let u; try { u = new URL(href); } catch (e) { return false; }
    if (u.host === ici || u.search) return false;
    const p = u.pathname, a = p.startsWith("/ar/"), f = p.startsWith("/fr/");
    if (u.host === "documents.clicvia.com") return l === "ar" ? f : !f;
    if (AR_SOUS_AR.has(u.host) || (ANNU.has(u.host) && /^\/(?:ar\/)?(?:(?:gouvernorat|metier|chiffres)\/.*)?$/.test(p))) return l === "ar" ? !a : a;
    return false;
  };
  const mal73 = [];
  (function voir(d) {
    for (const n of readdirSync(join(root, d))) {
      if (["node_modules", ".git", "tools", "donnees", "data"].includes(n)) continue;
      const p = d ? d + "/" + n : n;
      if (statSync(join(root, p)).isDirectory()) voir(p);
      else if (n.endsWith(".html")) {
        const h = readFileSync(join(root, p), "utf8"), l = ((h.match(/<html\b[^>]*\blang="([a-z]{2})/) || [])[1] || "fr");
        if (l !== "fr" && l !== "ar") continue;
        for (const m of h.matchAll(/<a\b[^>]*?\shref="(https:\/\/[^"]+)"/g)) if (malLangue(m[1], l, ICI73)) mal73.push(`${p} -> ${m[1]}`);
      }
    }
  })("");
  check(`§ 73 : liens vers nos autres sites dans la langue de la page (${mal73.length} : ${mal73.slice(0, 3).join(" ; ")})`, !mal73.length);
}


// clicvia-ds (§ 91, lot 4 du 17/12/2026) : design system commun chargé AVANT style.css (même ?v=), <html class="ds">, police hébergée dans le
// site (aucun Google Fonts : pages, CSP, gabarits), préchargement de la police de l'écriture de chaque page, --p = couleur du site, pied signé Clicvia
{ const pagesDs = []; const tour = d => { for (const n of readdirSync(join(root, d))) { const c = d ? d + "/" + n : n;
      if (["node_modules", "tools", "assets", "data", ".git", "preuves conditions d'utilisation"].includes(n)) continue;
      if (statSync(join(root, c)).isDirectory()) tour(c); else if (n === "index.html") pagesDs.push(c); } };
  tour("");
  const sansDs = pagesDs.filter(p => { const h = lire(p); const v = (h.match(/style\.css\?v=(\w+)/) || [])[1];
    return !/<html [^>]*class="ds"/.test(h) || !new RegExp(`<link rel="stylesheet" href="[^"]*assets/clicvia-ds/clicvia-ds\\.css\\?v=${v}">\\n<link rel="stylesheet" href="[^"]*style\\.css\\?v=${v}">`).test(h)
      || /fonts\.(googleapis|gstatic)\.com/.test(h); });
  check(`clicvia-ds (§ 91) : ${pagesDs.length} pages avec <html class="ds">, module avant style.css (même ?v=), aucun Google Fonts, CSP font-src 'self' (${sansDs.length} : ${sansDs.slice(0, 3).join(" ; ")})`,
    pagesDs.length > 50 && !sansDs.length);
  const pre = p => (lire(p).match(/<link rel="preload" href="[^"]*fonts\/([\w-]+)\.woff2" as="font"/) || [])[1] || "aucune";
  check("clicvia-ds (§ 91) : chaque page précharge la police de son écriture (fr Figtree, ar Noto Kufi Arabic)",
    pre("index.html") === "figtree-latin" && pre("ar/index.html") === "noto-kufi-arabic");
  check("clicvia-ds (§ 91) : fichiers du module copiés tels quels (clicvia-ds.css + 3 polices) ; aucun Google Fonts dans les gabarits ni le générateur",
    ["clicvia-ds.css", "fonts/figtree-latin.woff2", "fonts/figtree-latin-ext.woff2", "fonts/noto-kufi-arabic.woff2"].every(f => existsSync(join(root, "assets/clicvia-ds", f)))
    && !["tools/build_guides.py", "tools/build_pages.py", "tools/langues.py"].some(f => /fonts\.googleapis/.test(lire(f))));
  const stDs = lire("style.css").replace(/\/\*[\s\S]*?\*\//g, "");
  check("clicvia-ds (§ 91) : style.css prend les polices et arrondis du module (aucun Figtree / Noto Kufi écrit, aucun arrondi ≥ 8 px inventé) et définit --p, --p-clair, --sur-p",
    !/Figtree|Bricolage|Noto Sans Arabic|"Noto Kufi Arabic"/.test(stDs) && !/border-radius:(?:[89]|\d\d+)px\s*[;}!]/.test(stDs) && /--p:var\(--accent\); --p-clair:var\(--accent-soft\); --sur-p:var\(--on-accent\)/.test(stDs));
  check("clicvia-ds (§ 91) : pied signé Clicvia (.ds-signature) sur l'accueil et dans le pied des pages fabriquées (tools/build_guides.py)",
    /class="ds-signature" href="https:\/\/clicvia\.com\//.test(lire("index.html")) && /class="ds-signature" href="https:\/\/clicvia\.com\//.test(lire("tools/build_guides.py")));
}

console.log(erreurs ? `\n${erreurs} PROBLÈME(S)` : "\nTOUT PASSE");
process.exit(erreurs ? 1 : 0);

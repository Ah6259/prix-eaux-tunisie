# -*- coding: utf-8 -*-
"""ESSAI SILENCIEUX de Glovo comme source de prix (« fais » d'Ahmed du 22/11/2026).

Chaque jour : lit le rayon « eaux » de quelques magasins sur glovoapp.com (pages publiques, robots.txt « Allow: / »,
aucun barrage), garde nom + prix dans tools/essai/glovo.json (60 derniers jours).
RIEN n'est affiché sur le site : c'est seulement pour vérifier, pendant quelques jours,
  1. que la lecture marche chaque jour (prix stables, pas de page vide) ;
  2. que les prix Glovo ressemblent aux vrais prix : on compare Carrefour Market Sousse (Glovo)
     au prix de carrefour.tn déjà relevé chaque nuit (data/eaux.json).
Une page lue une seule fois par jour, 3 s entre deux pages (règle commune § 36). Jamais de contournement.
Robot : .github/workflows/essai-glovo.yml. Sortie rouge (code 1) si une page est injoignable ou a un catalogue sans produit lisible (format changé) ;
un magasin SANS catalogue ce jour (fermé sur Glovo) est noté « sans_catalogue », sans rouge (05/12/2026).
"""
import datetime as dt
import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path
# § 94 (19/12/2026) : adresse avec accents / arabe / espaces encodée avant la lecture (urllib refuse le non-ASCII).
# Bloc commun : outils communs/envoi-robot/porte94.py ; vérifié par controle_robots.py --local.
import urllib.request as _ur94  # noqa: E402
if not getattr(_ur94.Request, "_ascii94", False):
    from urllib.parse import quote as _q94

    def _req94(self, url, *a, _init=_ur94.Request.__init__, **k):
        _init(self, url if not isinstance(url, str) or url.isascii() else _q94(url, safe=":/?&=%#+,;~()!*@$[]'"), *a, **k)
    _ur94.Request.__init__ = _req94
    _ur94.Request._ascii94 = True

RACINE = Path(__file__).resolve().parent.parent
FICHIER = RACINE / "tools" / "essai" / "glovo.json"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36"
JOURS_GARDES = 60

MAGASINS = [
    {"id": "monoprix-tunis", "nom": "Monoprix Tunis", "enseigne": "Monoprix",
     "url": "https://glovoapp.com/fr/tn/tunis/stores/monoprix-tis?content=eaux-plates-c.37011387"},
    {"id": "carrefour-sousse", "nom": "Carrefour Market Sousse", "enseigne": "Carrefour",
     "url": "https://glovoapp.com/fr/tn/sousse/stores/carrefour-nso?content=eaux-plates-c.36071216"},
    {"id": "aziza-gabes", "nom": "Aziza Gabès", "enseigne": "Aziza",
     "url": "https://glovoapp.com/fr/tn/gabes/stores/magasins-aziza-gbs?content=eaux-c.50827073"},
    # 05/12/2026 (idées 6 et 9 du carnet, « fais tout » d'Ahmed) : adresses publiques notées dans tools/sources_a_explorer.md
    # (23/11 et 24/11), vérifiées lisibles par GitHub ; robots.txt de Glovo « Allow: / », aucun barrage, rien contourné.
    {"id": "monoprix-sfax", "nom": "Monoprix Sfax", "enseigne": "Monoprix",
     "url": "https://glovoapp.com/fr/tn/sfax/stores/monoprix-sfx?content=eaux-plates-c.37013312"},
    {"id": "monoprix-sousse", "nom": "Monoprix Sousse", "enseigne": "Monoprix",
     "url": "https://glovoapp.com/fr/tn/sousse/stores/monoprix-sou?content=eaux-plates-c.37014852"},
    {"id": "aziza-tunis", "nom": "Aziza Tunis", "enseigne": "Aziza",
     "url": "https://glovoapp.com/fr/tn/tunis/stores/magasins-aziza-tis?content=eaux-c.50809234"},
    # 19/12/2026 (idée 44 du carnet, « fais » d'Ahmed) : MG Maxi Tunis, nouveau sur Glovo, rayon « Eaux Plates » (3 eaux en stock
    # le 19/12), adresse publique notée dans tools/sources_a_explorer.md, lisible par GitHub (robot tester-source), rien contourné.
    {"id": "mg-maxi-tunis", "nom": "MG Maxi Tunis", "enseigne": "MG",
     "url": "https://glovoapp.com/fr/tn/tunis/stores/mg-maxi-tis?content=eaux-plates-c.59582631"},
    # 31/12/2026 (idée 76 du carnet, « fais » d'Ahmed) : Aziza Mahdia, revenu sur Glovo le 31/12 (vide du 19 au 30/12) ; essai jusqu'au
    # 07/01/2027 : s'il a des eaux chaque jour, le lire en plus de Gabès (« de … à … selon le magasin », secours du matin).
    {"id": "aziza-mahdia", "nom": "Aziza Mahdia", "enseigne": "Aziza",
     "url": "https://glovoapp.com/fr/tn/mahdia/stores/magasins-aziza-mdh-1?content=eaux-c.50810722"},
    # 01/01/2027 (idée 78 du carnet, accord d'Ahmed) : Medina Market Tunis (supérette, 16 eaux le 01/01) ; essai SILENCIEUX jusqu'au
    # 08/01/2027 : ses prix bougent-ils, surtout Aziz 1,5 L à 0,500 et Bargou 1,5 L à 0,600 (aucun prix sur le site) ?
    {"id": "medina-market-tunis", "nom": "Medina Market Tunis", "enseigne": "Medina Market",
     "url": "https://glovoapp.com/fr/tn/tunis/stores/medina-market-tis?content=eaux-c.49340438"},
]

# magasins affichés sur le site : relevé du soir gardé pour le robot des prix (Monoprix ajouté le 22/12/2026)
SOIR = {"aziza-gabes": "aziza-soir.json", "monoprix-sfax": "monoprix-sfax-soir.json"}

TUILE = re.compile(r'ItemTile_title__\w+">([^<]+)</h3><div class="ItemTile_priceContainer__\w+">(.*?)</div>', re.S)
PRIX = re.compile(r"(\d+),(\d{3})\s*DT")


def lire_page(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "fr"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "ignore")


def produits(page):
    """[{nom, prix, prix_barre}] — prix = premier prix affiché (prix payé), prix_barre = ancien prix s'il y en a un."""
    vus, res = set(), []
    for nom, bloc in TUILE.findall(page):
        nom = " ".join(html.unescape(nom).split())
        prix = [int(a) + int(b) / 1000 for a, b in PRIX.findall(bloc)]
        if not prix or nom in vus:
            continue
        vus.add(nom)
        res.append({"nom": nom, "prix": round(prix[0], 3),
                    "prix_barre": round(prix[1], 3) if len(prix) > 1 else None})
    return res


PAGE_FERMEE_MAX = 350_000  # page d'un magasin fermé : ~150 Ko ; page avec catalogue : 600 à 850 Ko


def etat_page(page, prods, erreur=None):
    """« ok », « sans_catalogue » ou « panne » (idée 7 du carnet, 05/12/2026).
    sans_catalogue = la page du magasin répond mais n'a AUCUN rayon ni aucune tuile de produit (magasin fermé ou pas encore
    ouvert sur Glovo ce jour-là, vu à Gabès le 23/11 : petite page « Glovo » de ~150 Ko) : noté à part, jamais rouge.
    panne = page injoignable, ou page avec un catalogue dont on ne lit plus aucun produit (format changé) : rouge."""
    if erreur:
        return "panne"
    if prods:
        return "ok"
    # 09/12/2026 : l'ancien repère « content= » se trouvait dans TOUTE page (balises <meta content=…> et adresse du rayon) :
    # un magasin fermé (Aziza Tunis, ~150 Ko, aucune tuile) sonnait rouge. Fermé = aucune tuile ET petite page ; une grande
    # page sans tuile ni produit = format changé (panne).
    if "ItemTile" not in page and len(page) < PAGE_FERMEE_MAX:
        return "sans_catalogue"
    return "panne"


def litres(nom):
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*L\b", nom, re.I)
    return float(m.group(1).replace(",", ".")) if m else None


def comparer_carrefour(prods):
    """Écart entre le prix Glovo (Carrefour Market Sousse) et le prix carrefour.tn du même jour (data/eaux.json)."""
    try:
        eaux = json.loads((RACINE / "data" / "eaux.json").read_text(encoding="utf-8"))
    except Exception:
        return []
    res = []
    for p in prods:
        l = litres(p["nom"])
        for b in eaux.get("brands", []):
            if not re.search(r"\b" + re.escape(b["name"]) + r"\b", p["nom"], re.I):
                continue
            for f in b.get("products", []):
                ref = f.get("prices", {}).get("Carrefour")
                if ref and l and abs(f.get("liters", 0) - l) < 0.01 and f.get("category") == "plate":
                    res.append({"nom": p["nom"], "glovo": p["prix"], "carrefour_tn": ref,
                                "ecart_pct": round((p["prix"] - ref) / ref * 100, 1)})
    return res


def main():
    jour = dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).strftime("%Y-%m-%d")
    try:
        donnees = json.loads(FICHIER.read_text(encoding="utf-8"))
    except Exception:
        donnees = {"note": "Essai silencieux de Glovo (22/11/2026) : rien n'est affiché sur le site.", "releves": []}
    releve = {"date": jour, "magasins": {}}
    vides, sans_cat = [], []
    for i, m in enumerate(MAGASINS):
        if i:
            time.sleep(3)
        page = ""
        try:
            page = lire_page(m["url"])
            prods = produits(page)
            erreur = None
        except Exception as e:  # page injoignable : notée, jamais devinée
            prods, erreur = [], f"{type(e).__name__}: {e}"[:200]
        etat = etat_page(page, prods, erreur)
        if etat == "panne":
            vides.append(m["nom"])
        elif etat == "sans_catalogue":
            sans_cat.append(m["nom"])
        entree = {"nom": m["nom"], "url": m["url"], "etat": etat, "produits": prods}
        if erreur:
            entree["erreur"] = erreur
        if m["enseigne"] == "Carrefour":
            entree["comparaison_carrefour_tn"] = comparer_carrefour(prods)
        releve["magasins"][m["id"]] = entree
        if m["id"] in SOIR and page:
            # 07/12/2026 : tuiles (avec rupture de stock) gardées pour le robot des prix du matin (magasin fermé le matin)
            import collect_prices as CP
            tuiles = CP.tuiles_glovo(page)
            if tuiles:
                (FICHIER.parent / SOIR[m["id"]]).write_text(
                    json.dumps({"date": jour, "tuiles": tuiles}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        print(f"{m['nom']} : {len(prods)} produits" + (f" — ÉCHEC {erreur}" if erreur else "")
              + (" — magasin sans catalogue ce jour (pas une panne)" if etat == "sans_catalogue" else ""))
        for p in prods:
            print(f"   {p['nom']} : {p['prix']:.3f} DT" + (f" (barré {p['prix_barre']:.3f})" if p["prix_barre"] else ""))
        for c in entree.get("comparaison_carrefour_tn", []):
            print(f"   comparaison : {c['nom']} Glovo {c['glovo']:.3f} / carrefour.tn {c['carrefour_tn']:.3f} ({c['ecart_pct']:+} %)")
    donnees["releves"] = [r for r in donnees.get("releves", []) if r.get("date") != jour] + [releve]
    donnees["releves"] = sorted(donnees["releves"], key=lambda r: r["date"])[-JOURS_GARDES:]
    FICHIER.parent.mkdir(parents=True, exist_ok=True)
    FICHIER.write_text(json.dumps(donnees, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    if sans_cat:
        print("Magasin(s) sans catalogue ce jour (fermé ou pas ouvert sur Glovo, PAS une panne) : " + ", ".join(sans_cat))
    if vides:
        print("ÉCHEC : aucune eau lue pour " + ", ".join(vides) + " (page changée ou injoignable)")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

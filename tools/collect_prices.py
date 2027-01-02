# -*- coding: utf-8 -*-
"""Collecte des prix des eaux minérales en Tunisie -> data/eaux.js + data/eaux.json

Remplace l'ancien trio geant_scrape.py / barka_scrape.py / build_data.py.
Repris du scraper du site jumeau « prix-eau-tunisie », adapté au format de données
de ce site (marques -> produits -> prix par enseigne).

Sources :
  - Carrefour Tunisie : API GraphQL (catégorie « Eaux ») — en direct
  - Géant Drive       : page catégorie « Eaux » (HTML PrestaShop) — en direct
  - Aziza (28/11/2026, « fais B » d'Ahmed, accord de Glovo obtenu par Ahmed) : rayon « Eaux » du magasin Aziza de
    GABÈS sur glovoapp.com (page publique lue une fois par nuit) — prix « vus sur Glovo », un seul magasin ;
    produit « isOutOfStock » = écarté (règle § 43). Essai silencieux du 22 au 27/11 : prix Carrefour Glovo = carrefour.tn.
  - Monoprix (22/12/2026, idée 53, « fais » d'Ahmed) : même chose, magasin de SFAX (en direct, sinon relevé du soir),
    sinon magasin de TUNIS ; « via » de data/eaux.json dit lequel a été lu.
  (Otrity et l'ancien relevé Monoprix RETIRÉS le 23/10/2026, décision d'Ahmed : le site doit être AUTONOME, rien sur le PC,
   rien à la main. Otrity : Cloudflare bloque GitHub, API wp-json comprise (il n'était lu que depuis le PC d'Ahmed).
   Monoprix : relevé à la main par captures ; courses.monoprix.tn bloqué par Cloudflare même depuis le PC.
   Pas de contournement. Leur code reste dans l'historique git.)
  (Barka.tn retiré le 30/09/2026 : prix périmés, produits indisponibles.)
  (Aziza retiré le 30/09/2026 : barka.tn ne donne que les prix de l'ancienne boutique
   en ligne d'Aziza, fermée — prix périmés, ex. Bargou 0,590 au lieu de ~0,817 en magasin.
   Le site actuel d'Aziza ne publie que des catalogues promo, son API de prix est privée.)

Si une source est en panne, ses prix du dernier relevé réussi (data/eaux.json)
sont conservés au lieu de disparaître.

Usage : python tools/collect_prices.py
"""
import hashlib
import html
import json
import re
import subprocess
import sys
import time
import unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
OUT_JS = ROOT / "data" / "eaux.js"
OUT_JSON = ROOT / "data" / "eaux.json"
IMG_CURATED = ROOT / "assets" / "img"          # photos choisies à la main (prioritaires)
IMG_AUTO = ROOT / "assets" / "img" / "produits"  # photos téléchargées des enseignes
# photos LIBRES (Open Food Facts, CC BY-SA...) pour les marques sans photo de magasin : dernier recours
PHOTOS_LIBRES = ROOT / "data" / "photos_libres.json"
RAW_DIR = ROOT / "tools" / "raw"
# Une enseigne qui donne moins que ce nombre d'offres = lecteur cassé, même au premier relevé (règle commune § 17,
# incident Tunisie-annonce du 15/10/2026 : 1 annonce gardée, robot vert). Relevés du 14/10/2026 : Carrefour 62, Géant 35.
# Carrefour lu magasin par magasin depuis le 23/10/2026 : 17 eaux vendues dans au moins un magasin.
MINIMUM_OFFRES = {"carrefour": 8, "geant": 10, "aziza": 3, "monoprix": 3}
MAX_JOURS_REPRISE = 7   # une source en panne garde ses anciens prix 7 jours au plus

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36"


def http_get(url, params=None, timeout=60, headers=None):
    """GET via curl : les sites visés refusent python-requests (403 Carrefour,
    chaîne de certificats incomplète chez Géant) mais acceptent curl."""
    if params:
        url += "?" + urlencode({k: v for k, v in params.items() if v is not None})
    cmd = ["curl", "-sSL", "--fail", "-A", UA, "-H", "Accept-Language: fr-FR,fr;q=0.9",
           *[x for k, v in (headers or {}).items() for x in ("-H", f"{k}: {v}")],
           "--max-time", str(timeout), url]
    r = subprocess.run(cmd, capture_output=True, timeout=timeout + 10)
    if r.returncode == 60:
        # chaîne de certificats incomplète (Géant, sur les serveurs GitHub) : on réessaie
        # sans vérification — acceptable ici, on ne fait que lire des prix publics
        r = subprocess.run(cmd[:1] + ["-k"] + cmd[1:], capture_output=True, timeout=timeout + 10)
    if r.returncode:
        raise RuntimeError(f"curl {r.returncode} {url}: {r.stderr.decode(errors='replace').strip()}")
    return r.stdout


# Marques d'eau embouteillée connues sur le marché tunisien
MARQUES_EAU = {
    "AQUALINE", "AZIZ", "BARGOU", "BEYA", "BRIMA", "BULLA REGIA", "CRISTALINE", "DELICE", "DENYA",
    "DIMA", "ELIXIR", "FOURAT", "GARCI", "HAYET", "JANNET", "JEKTISS", "MAIN", "MARWA",
    "MAY", "MELINA", "MELLITI", "MIRA", "OKTOR", "PALMA", "PRIMAQUA", "PRISTINE", "RAYAN",
    "RIM", "ROYAL", "SABRINE", "SAFIA", "SAHA", "TIBA", "TIJEN", "VIVIAN",
}

# Orthographes différentes d'une même marque selon les enseignes
ALIAS_MARQUES = {
    "PRESTINE": "PRISTINE",
    "TIGEN": "TIJEN",
    "JEKTIS": "JEKTISS",
    "MAY TUNISIA": "MAY",
    "SAFIA AIN MIZEB": "SAFIA",
    "ROYAL BLEU": "ROYAL",
    "ROYAL_BLEU": "ROYAL",
    "ROYALE": "ROYAL",
}

# Fiche de chaque marque (affichée sur les cartes du site).
# « depuis » = date d'autorisation / de commercialisation d'après les fiches officielles
# de l'Office National du Thermalisme (hydrotherapie.tn) ; None quand non vérifiable.
META = {
    "SAFIA":     {"name": "Safia", "company": "SFBT (Sostem)", "source": "Aïn Mizeb & Aïn Ksiba, El Ksour (Le Kef)", "depuis": 1968, "note": "Marque historique d'eau plate en Tunisie (2e source autorisée en 1989)."},
    "SABRINE":   {"name": "Sabrine", "company": "Sabrine SA", "source": "Oued Kharroub, Chébika (Kairouan)", "depuis": 1990, "note": "Première eau certifiée ISO 22000 en Tunisie."},
    "MARWA":     {"name": "Marwa", "company": "Eaux Minérales Marwa", "source": "Kef Ghrab, Joumine (Bizerte)", "depuis": 1994, "note": None},
    "MELLITI":   {"name": "Melliti", "company": "SFBT (Sostem)", "source": "Aïn El Beidha, Téboursouk (Béja)", "depuis": 1977, "note": None},
    "GARCI":     {"name": "Garci", "company": "SFBT (Sostem)", "source": "Aïn Garci, Enfidha (Sousse)", "depuis": 1968, "note": "La plus ancienne eau gazeuse naturelle de Tunisie (source exploitée dès 1900)."},
    "OKTOR":     {"name": "Aïn Oktor", "company": None, "source": "Korbous, Soliman (Nabeul)", "depuis": 1963, "note": "Eau minérale naturelle gazeuse (source exploitée dès 1904).", "types": ["gazeuse"]},
    "CRISTALINE":{"name": "Cristaline", "company": None, "source": "Mogren (Zaghouan)", "depuis": 2002, "note": None},
    "FOURAT":    {"name": "Fourat", "company": None, "source": "Oueslatia (Kairouan)", "depuis": 2001, "note": None},
    "DIMA":      {"name": "Dima", "company": None, "source": "Tajerouine (Le Kef)", "depuis": 2009, "note": None},
    "MIRA":      {"name": "Mira", "company": None, "source": "Hajeb El Ayoun (Kairouan)", "depuis": 2018, "note": None},
    "PRISTINE":  {"name": "Pristine", "company": None, "source": "Henchir Kefia (Zaghouan)", "depuis": 2017, "note": None},
    "MAY":       {"name": "May", "company": None, "source": "Le Krib (Siliana)", "depuis": 2011, "note": None},
    "JANNET":    {"name": "Jannet", "company": None, "source": "Haffouz (Kairouan)", "depuis": 2002, "note": None},
    "JEKTISS":   {"name": "Jektiss", "company": None, "source": "Koutine (Médenine)", "depuis": 1989, "note": "Eau de table (traitée par osmose inverse)."},
    "MELINA":    {"name": "Melina", "company": None, "source": "Bargou (Siliana)", "depuis": 2007, "note": None},
    "AQUALINE":  {"name": "Aqualine", "company": None, "source": "Mogren (Zaghouan)", "depuis": 2009, "note": None},
    "BARGOU":    {"name": "Bargou", "company": None, "source": "Bargou (Siliana)", "depuis": 2015, "note": None},
    "RAYAN":     {"name": "Rayan", "company": None, "source": "Nefza (Béja)", "depuis": 2011, "note": "Devenue Élixir en 2015."},
    "ELIXIR":    {"name": "Élixir", "company": None, "source": "Nefza (Béja)", "depuis": 2015, "note": "Ex-Rayan (2011)."},
    "PRIMAQUA":  {"name": "Primaqua", "company": None, "source": "Koutine (Médenine)", "depuis": 2007, "note": "Eau de table (osmose inverse), grands formats et bonbonnes."},
    "DELICE":    {"name": "Délice", "company": "Groupe Délice", "source": "Jelma (Sidi Bouzid)", "depuis": 2020, "note": "Eau de source Délice."},
    "BEYA":      {"name": "Beya", "company": None, "source": "Cherichira, Haffouz (Kairouan)", "depuis": 2020, "note": "Eau de source naturelle."},
    "TIJEN":     {"name": "Tijen", "company": None, "source": "Labiadh (Sidi Bouzid)", "depuis": 2018, "note": None},
    "HAYET":     {"name": "Hayet", "company": None, "source": "Jelma (Sidi Bouzid)", "depuis": 1996, "note": None},
    "BULLA REGIA": {"name": "Bulla Régia", "company": None, "source": "Aïn Ghenaa (Jendouba)", "depuis": 1999, "note": "Eau de table, ex-Zullel."},
    "ROYAL":     {"name": "Royal", "company": "Royal Drinks", "source": "Aïn Sokra, Siliana sud", "depuis": 2016, "note": "Ex-Cristal."},
    "SAHA":      {"name": "Saha", "company": None, "source": "El Fahs (Zaghouan)", "depuis": 2017, "note": "Eau de table."},
    "TIBA":      {"name": "Tiba", "company": "Tiba Eaux Minérales", "source": "Tlebt (Kasserine)", "depuis": None, "note": None},
    "AZIZ":      {"name": "Aziz", "company": None, "source": "Le Krib (Siliana)", "depuis": None, "note": None},
    "BRIMA":     {"name": "Brima", "company": None, "source": None, "depuis": None, "note": None},
    "MAIN":      {"name": "Maïn", "company": None, "source": "Tataouine nord", "depuis": 2004, "note": None},
    "DENYA":     {"name": "Denya", "company": None, "source": "Hajeb El Ayoun (Kairouan)", "depuis": 2018, "note": None},
    "PALMA":     {"name": "Palma", "company": None, "source": "Sidi Aïch (Gafsa)", "depuis": 2011, "note": None},
    "VIVIAN":    {"name": "Vivian", "company": None, "source": "ex-Övia, Zaghouan", "depuis": 2011, "note": None},
    "RIM":       {"name": "Rim", "company": None, "source": None, "depuis": None, "note": None},
}

# Enseignes suivies = celles que GitHub lit seul chaque nuit (Otrity retiré le 23/10/2026 ; Monoprix revenu le 22/12/2026, lu sur Glovo)
ENSEIGNES = {"carrefour": "Carrefour", "geant": "Géant", "aziza": "Aziza", "monoprix": "Monoprix"}
SUIVIES = tuple(ENSEIGNES)

# id de marque -> préfixe des photos choisies à la main dans assets/img
IMG_STEMS = {
    "safia": "safia", "sabrine": "sabrine", "marwa": "marwa", "melliti": "melliti",
    "garci": "garci", "ain-oktor": "oktor", "cristaline": "cristaline", "fourat": "fourat",
    "dima": "dima", "mira": "mira", "pristine": "pristine", "may": "may_tunisia",
    "jannet": "jannet", "jektiss": "jektiss", "melina": "melina", "aqualine": "aqualine",
    "bargou": "bargou", "rayan": "rayan", "elixir": "elixir", "primaqua": "primaqua",
    "delice": "delice", "beya": "beya", "tijen": "tijen",
}


# ---------------------------------------------------------------- utilitaires
def sans_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", sans_accents(s).lower()).strip("-")


def norm_marque(s):
    s = sans_accents(html.unescape(s or "")).upper().strip()
    s = re.sub(r"\s+", " ", s)
    return ALIAS_MARQUES.get(s, s)


def parse_prix(s):
    """'0,640 DT' / '0.64 dt' / 0.64 -> 0.64"""
    if s is None:
        return None
    if isinstance(s, (int, float)):
        return float(s)
    m = re.search(r"\d+(?:[.,]\d+)?", s.replace(" ", ""))
    return float(m.group().replace(",", ".")) if m else None


def parse_volume(*textes):
    """Cherche un volume (en litres) et un nombre d'unités dans les textes.
    Retourne (volume_litres, nb_unites) ; ex. 'Pack 6x1.5L' -> (1.5, 6)."""
    t = " ".join(sans_accents(html.unescape(x or "")) for x in textes).upper()
    t = t.replace(",", ".")
    nb = 1
    m = re.search(r"(\d+)\s*[X×]\s*(\d+(?:\.\d+)?)\s*(CL|ML|L)\b", t)
    if m:
        nb = int(m.group(1))
        v, u = float(m.group(2)), m.group(3)
    else:
        m = re.search(r"(\d+(?:\.\d+)?)\s*(CL|ML|L|LITRES?)\b", t)
        if not m:
            return None, nb
        v, u = float(m.group(1)), m.group(2)
        m2 = re.search(r"(?:PACK|LOT)\s*(?:DE\s*)?(\d+)|(\d+)\s*X\b|\bX\s*(\d+)\b", t)
        if m2:
            nb = int(next(g for g in m2.groups() if g))
    if u == "CL":
        v /= 100
    elif u == "ML":
        v /= 1000
    return round(v, 3), nb


def type_eau(*textes):
    t = sans_accents(" ".join(x or "" for x in textes)).lower()
    return "gazeuse" if re.search(r"gaz|petillant", t) else "plate"


def trouver_marque(marque, nom=""):
    """Marque normalisée si c'est une marque d'eau connue, sinon None.
    Si le champ marque est vide/générique, on la cherche dans le nom."""
    m = norm_marque(marque)
    if m in MARQUES_EAU:
        return m
    n = norm_marque(nom)
    for x in sorted(MARQUES_EAU, key=len, reverse=True):
        if re.search(rf"\b{x}\b", n):
            return x
    return None


def est_eau(nom, marque=""):
    t = sans_accents(f"{nom}").lower()
    if not re.search(r"\beaux?\b", t) and "primaqua" not in sans_accents(marque).lower():
        return False
    exclus = (r"verre|service|carafe|pichet|distributeur|geranium|senteur|aromatis|atomiseur|demineralis|bouillotte|micellaire"
              r"|fruit|citron|poire|pomme|peche|menthe|fraise|ananas|deli.?o|^consigne|avec consigne")
    return not re.search(exclus, t) and trouver_marque(marque, nom) is not None


def fmt_affiche(litres):
    return f"{int(round(litres * 1000))} ml" if litres < 1 else f"{litres:g} L"


def telecharger_image(url):
    if not url:
        return None
    ext = Path(url.split("?")[0]).suffix.lower() or ".jpg"
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        ext = ".jpg"
    nom = hashlib.md5(url.encode()).hexdigest()[:12] + ext
    dest = IMG_AUTO / nom
    if not dest.exists():
        try:
            dest.write_bytes(http_get(url, timeout=30))
        except Exception as e:
            print(f"  ! image {url}: {e}", file=sys.stderr)
            return None
    return f"assets/img/produits/{nom}"


# ---------------------------------------------------------------- Carrefour
CARREFOUR_GQL = "https://www.carrefour.tn/graphql"
CARREFOUR_EAUX = 'category_uid:{eq:"Mzc1Nw=="}'
CARREFOUR_MIN_MAGASINS = 10  # moins de magasins lus = relevé refusé (source en panne)


CARREFOUR_NOMS = {}   # 07/11/2026 (« mon Carrefour ») : code du magasin -> son nom, rempli par carrefour()


def carrefour_gql(q, magasin=None):
    q = re.sub(r"\s+", " ", q)  # le pare-feu de Carrefour rejette les requêtes multi-lignes
    h = {"Store": magasin} if magasin else None
    return json.loads(http_get(CARREFOUR_GQL, {"query": q}, headers=h))["data"]


def carrefour():
    """Carrefour : le catalogue « par défaut » de l'API (63 eaux) n'est PAS un magasin : c'est la liste de
    tous les produits possibles. Chaque vrai magasin (≈ 39 : Carrefour Market, hypers, « Livraison »)
    n'en vend que 5 à 12, et un produit absent de ses rayons n'apparaît tout simplement pas.
    23/10/2026 (Ahmed) : Aqualine 1,5 L affichée chez Carrefour à 0,630 alors qu'elle était indisponible
    dans son magasin -> on lit CHAQUE magasin : une eau vendue dans aucun magasin n'a pas de prix
    Carrefour (« non disponible » sur le site) ; sinon prix le plus courant + nombre de magasins."""
    q = f"""{{products(filter:{{{CARREFOUR_EAUX}}},pageSize:200){{items{{
        name sku url_key short_description{{html}}
        small_image{{url}}
        price_range{{minimum_price{{final_price{{value}} regular_price{{value}}}}}}}}}}}}"""
    items = carrefour_gql(q)["products"]["items"]
    (RAW_DIR / "carrefour.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    # 07/11/2026 (« mon Carrefour », choix d'Ahmed) : on garde aussi le NOM de chaque magasin et le prix de chaque eau DANS chaque
    # magasin qui l'a en stock (« par_mag ») : le visiteur choisit son Carrefour et voit son prix et son stock
    liste = carrefour_gql("{availableStores{store_code store_name}}")["availableStores"]
    magasins = [m["store_code"] for m in liste if m["store_code"] != "default"]
    CARREFOUR_NOMS.clear()
    CARREFOUR_NOMS.update({m["store_code"]: (m.get("store_name") or m["store_code"]).strip() for m in liste if m["store_code"] != "default"})
    q_mag = f"""{{products(filter:{{{CARREFOUR_EAUX}}},pageSize:200){{items{{
        sku stock_status price_range{{minimum_price{{final_price{{value}}}}}}}}}}}}"""
    prix_mag, par_mag, lus, rate = {}, {}, 0, []
    for code in magasins:
        try:
            its = carrefour_gql(q_mag, code)["products"]["items"]
        except Exception as e:
            rate.append(f"{code} ({e})")
            continue
        lus += 1
        for it in its:
            if it.get("stock_status") == "IN_STOCK":
                v = it["price_range"]["minimum_price"]["final_price"]["value"]
                prix_mag.setdefault(it["sku"], []).append(v)
                par_mag.setdefault(it["sku"], {})[code] = v
        time.sleep(0.3)
    if lus < max(CARREFOUR_MIN_MAGASINS, 0.66 * len(magasins)):
        raise RuntimeError(f"magasins Carrefour illisibles : {lus} lus sur {len(magasins)} ({'; '.join(rate[:3])})")
    if rate:
        print(f"  Carrefour : {len(rate)} magasin(s) illisible(s) ignoré(s)")
    out = []
    for it in items:
        nom = it["name"].strip()
        prix = prix_mag.get(it["sku"])
        if not prix:  # au catalogue mais vendu dans aucun magasin
            continue
        desc = re.sub(r"<[^>]+>", " ", it["short_description"]["html"] or "")
        m = re.search(r"(?:minerale|gazeifiee|source)\s+(.+?)(?:\s+\d.*)?$", sans_accents(nom), re.I)
        marque = m.group(1) if m else nom
        marque = trouver_marque(re.sub(r"\b(avec|sans) consigne\b", "", marque, flags=re.I), nom)
        if not marque or not est_eau(nom, marque):
            continue
        vol, nb = parse_volume(nom, desc)
        courant = min(set(prix), key=lambda v: (-prix.count(v), v))  # prix le plus courant (égalité : le plus bas)
        out.append({
            "enseigne": "carrefour", "marque": marque, "nom": nom,
            "volume_l": vol, "nb_unites": nb, "type": type_eau(nom, desc),
            "prix": courant, "magasins": [len(prix), lus], "par_mag": par_mag.get(it["sku"], {}),
            "image_src": it["small_image"]["url"],
        })
    return out


# ---------------------------------------------------------------- Géant
# Magasins Géant Drive lus (idée 61, « fais » d'Ahmed, 25/12/2026) : le 1er est le magasin PRINCIPAL (Géant en panne s'il est illisible) ;
# les suivants complètent (à Djerba, 4 eaux absentes de Tunis City le 25/12). Un magasin complémentaire illisible ou vide = ignoré ce jour-là.
# 02/01/2027 (idée 71, accord d'Ahmed) : Azur City (Ben Arous), 8 jours de comparaison : mêmes prix que Tunis City, 3 eaux de plus.
GEANT_MAGASINS = ("tunis-city", "bourgo-mall", "azur-city")


def geant():
    """Eaux en stock dans les magasins Géant lus. Prix = celui du magasin principal, sinon celui du magasin qui l'a ;
    « magasins » = [N, M] (« dans N magasins sur M » sous le prix), « par_mag » = prix de chaque magasin."""
    lus = {}
    for i, code in enumerate(GEANT_MAGASINS):
        if i:
            time.sleep(1)  # règle commune : 1 s entre deux pages d'un même site
        try:
            offres = geant_magasin(code)
            if not offres:
                raise RuntimeError("aucune eau en stock")
            lus[code] = offres
        except Exception as e:
            if i == 0:
                raise
            print(f"! Géant {code} en échec, ignoré ce jour : {e}", file=sys.stderr)
    out = {}
    for code, offres in lus.items():
        for o in offres:
            # même eau = même marque, type, format (sans marque ou format reconnus : le nom, pour ne rien confondre)
            cle = (o["marque"], o["type"], o["volume_l"], o["nb_unites"],
                   None if o["marque"] and o["volume_l"] else (o["nom"], o["prix"]))
            g = out.setdefault(cle, {**o, "par_mag": {}})
            v = g["par_mag"].get(code)
            g["par_mag"][code] = o["prix"] if v is None else min(v, o["prix"])
            if not g.get("image_src"):
                g["image_src"] = o["image_src"]
    for g in out.values():
        g["prix"] = next(iter(g["par_mag"].values()))  # magasins dans l'ordre de GEANT_MAGASINS : le principal d'abord
        g["magasins"] = [len(g["par_mag"]), len(lus)]
    return list(out.values())


def geant_magasin(code):
    """Eaux en stock d'UN magasin Géant Drive (page du rayon « Eaux »)."""
    h = http_get(f"https://www.geantdrive.tn/{code}/11-eaux?resultsPerPage=100").decode("utf-8", errors="replace")
    (RAW_DIR / f"geant-{code}.html").write_text(h, encoding="utf-8", newline="\n")
    out = []
    for bloc in h.split('<article class="product-miniature')[1:]:
        g = lambda pat: (re.search(pat, bloc, re.S) or [None, None])[1]
        nom = html.unescape(g(r'itemprop="name"><a[^>]*>([^<]+)</a>') or "").strip()
        marque = html.unescape(g(r'class="manufacturer_product[^"]*">\s*([^<]+?)\s*</p>') or "")
        desc = re.sub(r"<[^>]+>", " ", g(r'itemprop="description"[^>]*>(.*?)</div>') or "")
        desc = html.unescape(re.sub(r"\s+", " ", desc)).strip()
        prix = parse_prix(g(r'class="price">([^<]+)<'))
        # Géant n'affiche que les produits en stock, avec la quantité (champ caché « quantity_product ») :
        # par sécurité, une quantité 0 ou négative = produit non disponible (23/10/2026)
        stock = g(r'value="(-?\d+)" class="[^"]*quantity_product')
        if stock is not None and int(stock) <= 0:
            continue
        if not nom or prix is None or not est_eau(nom, marque):
            continue
        vol, nb = parse_volume(nom, desc)
        out.append({
            "enseigne": "geant", "marque": trouver_marque(marque, nom), "nom": nom,
            "volume_l": vol, "nb_unites": nb, "type": type_eau(nom, desc),
            "prix": prix,
            "image_src": g(r'data-full-size-image-url="([^"]+)"') or g(r'<img[^>]+src="([^"]+)"'),
        })
    return out


# ---------------------------------------------------------------- Aziza (via Glovo, 28/11/2026)
AZIZA_GLOVO = "https://glovoapp.com/fr/tn/gabes/stores/magasins-aziza-gbs?content=eaux-c.50827073"
# enseignes lues sur Glovo (un seul magasin) : mention affichée sur le site, jamais « non disponible »
# (un produit absent de CE magasin ne dit rien des autres magasins de l'enseigne)
VIA_GLOVO = {"Aziza": {"site": "Glovo", "lieu": "Gabès", "url": "https://glovoapp.com/fr/tn/gabes/stores/magasins-aziza-gbs"},
             "Monoprix": {"site": "Glovo", "lieu": "Sfax", "url": "https://glovoapp.com/fr/tn/sfax/stores/monoprix-sfx"}}
# Monoprix (22/12/2026, idée 53, « fais » d'Ahmed) : magasin de SFAX (7-8 eaux chaque jour pendant l'essai), sinon TUNIS
MONOPRIX_GLOVO = (("Sfax", "https://glovoapp.com/fr/tn/sfax/stores/monoprix-sfx", "eaux-plates-c.37013312"),
                  ("Tunis", "https://glovoapp.com/fr/tn/tunis/stores/monoprix-tis", "eaux-plates-c.37011387"))


def tuiles_glovo(page):
    """Produits d'une page de magasin Glovo : [{nom, prix, image, rupture}] (données JSON de la page).
    prix = prix payé (promotion comprise), rupture = « isOutOfStock » de Glovo."""
    s = page.replace('\\"', '"')
    out, vus = [], set()
    for bloc in s.split('"type":"PRODUCT_TILE","data":')[1:]:
        g = lambda pat: (re.search(pat, bloc) or [None, None])[1]
        nom = g(r'"name":"([^"]+)"')
        prix = g(r'"price":([\d.]+)')
        if not nom or prix is None or nom in vus:
            continue
        vus.add(nom)
        promo = re.search(r'"promotions":\[\{[^\]]*?"price":([\d.]+)', bloc)
        out.append({"nom": " ".join(html.unescape(nom).split()),
                    "prix": float(promo.group(1) if promo else prix),
                    "image": g(r'"imageUrl":"([^"]+)"'),
                    "rupture": g(r'"isOutOfStock":"(\w+)"') == "true"})
    return out


AZIZA_SOIR = ROOT / "tools" / "essai" / "aziza-soir.json"
MONOPRIX_SOIR = ROOT / "tools" / "essai" / "monoprix-sfax-soir.json"


def tuiles_du_soir(fichier, aujourdhui=None):
    """07/12/2026 : le magasin Aziza de Gabès est FERMÉ sur Glovo le matin (page sans aucun produit), à l'heure où
    passe ce robot ; le robot du soir (essai_glovo.py, magasin ouvert) garde ses tuiles dans tools/essai/aziza-soir.json.
    Reprises seulement si elles datent d'aujourd'hui ou d'hier ; sinon [] (l'enseigne passe en échec, comme avant)."""
    aujourdhui = aujourdhui or date.today()
    try:
        d = json.loads(fichier.read_text(encoding="utf-8"))
        if 0 <= (aujourdhui - date.fromisoformat(d["date"])).days <= 1:
            return d.get("tuiles") or []
    except Exception:
        pass
    return []


def aziza():
    page = http_get(AZIZA_GLOVO, headers={"Accept-Language": "fr"}).decode("utf-8", errors="replace")
    (RAW_DIR / "aziza-glovo.html").write_text(page, encoding="utf-8", newline="\n")
    tuiles = tuiles_glovo(page)
    if not tuiles:
        tuiles = tuiles_du_soir(AZIZA_SOIR)
        print(f"  Aziza : magasin sans produit sur Glovo à cette heure (fermé) -> relevé du soir : {len(tuiles)} produits")
    return offres_glovo("aziza", tuiles)


def offres_glovo(cle, tuiles):
    """Offres d'une enseigne lue sur Glovo : eaux EN STOCK seulement."""
    out = []
    for t in tuiles:
        if t["rupture"] or not est_eau(t["nom"]):
            continue
        vol, nb = parse_volume(t["nom"])
        out.append({
            "enseigne": cle, "marque": trouver_marque("", t["nom"]), "nom": t["nom"],
            "volume_l": vol, "nb_unites": nb, "type": type_eau(t["nom"]),
            # photos Glovo NON reprises : ce sont souvent des lots de 12 à 18 bouteilles alors que le prix est celui
            # d'UNE bouteille (Royal, Vivian, 28/11/2026) -> photo trompeuse ; la marque garde sa photo de magasin ou libre
            "prix": t["prix"], "image_src": None,
        })
    return out


def monoprix():
    """Monoprix sur Glovo : Sfax en direct, sinon relevé du soir de Sfax (hier au plus), sinon Tunis en direct.
    Le magasin vraiment lu est noté dans VIA_GLOVO (« lieu ») : la mention sous le prix dit toujours vrai."""
    def direct(lieu, url, rayon):
        try:
            page = http_get(f"{url}?content={rayon}", headers={"Accept-Language": "fr"}).decode("utf-8", errors="replace")
        except Exception as e:
            print(f"  Monoprix {lieu} : page illisible ({e})")
            return []
        (RAW_DIR / f"monoprix-glovo-{lieu.lower()}.html").write_text(page, encoding="utf-8", newline="\n")
        return tuiles_glovo(page)
    sfax, tunis = MONOPRIX_GLOVO
    for (lieu, url, _), comment, lire in ((sfax, "en direct", lambda: direct(*sfax)),
                                          (sfax, "relevé du soir", lambda: tuiles_du_soir(MONOPRIX_SOIR)),
                                          (tunis, "en direct", lambda: direct(*tunis))):
        out = offres_glovo("monoprix", lire())
        print(f"  Monoprix {lieu} ({comment}) : {len(out)} eaux en stock")
        if len(out) >= 3:
            VIA_GLOVO["Monoprix"] = {"site": "Glovo", "lieu": lieu, "url": url}
            return out
    return []


# ---------------------------------------------------------------- images choisies à la main
def images_curated():
    """{préfixe de nom de fichier -> chemin} des photos de assets/img (hors produits/)."""
    return {f.stem: f for f in IMG_CURATED.glob("*.jpg")}


def find_img_curated(imgs, brand_id, litres):
    stem_prefix = IMG_STEMS.get(brand_id, brand_id).replace("-", "_")
    lit_tag = None
    if litres:
        lit_tag = ("%g" % litres).replace(".", "") + "l" if litres >= 1 else ("0" + ("%g" % litres).replace(".", "") + "l")
    cands = []
    for stem in imgs:
        if not stem.startswith(stem_prefix):
            continue
        score = 3 if (lit_tag and lit_tag in stem.replace("95l", "095l")) else 0
        cands.append((score, stem))
    if not cands:
        return None
    cands.sort(reverse=True)
    return "assets/img/" + cands[0][1] + ".jpg"


def garder_anciennes_photos(brands, ancien):
    """Marque sans photo aujourd'hui (ex. Hayet, absente du relevé du 11/10/2026) :
    elle garde la dernière photo de magasin connue (fichier toujours présent), plutôt que de rester sans image."""
    avant = {b.get("id"): b.get("img") for b in (ancien or {}).get("brands", [])}
    for b in brands:
        img = avant.get(b["id"])
        if not b.get("img") and img and not img.startswith("assets/img/libres/") and (ROOT / img).exists():
            b["img"] = img


def appliquer_photos_libres(brands):
    """Marques SANS photo (ni choisie à la main, ni d'enseigne) : photo libre de data/photos_libres.json,
    avec son crédit (img_credit). Une photo de magasin, si elle existe, reste toujours prioritaire."""
    try:
        libres = json.loads(PHOTOS_LIBRES.read_text(encoding="utf-8")).get("photos", {})
    except (OSError, ValueError):
        return
    racine = PHOTOS_LIBRES.parent.parent
    for b in brands:
        b.pop("img_credit", None)
        if (b.get("img") or "").startswith("assets/img/libres/"):  # déjà appliquée : on la réévalue
            b["img"] = None
        ph = libres.get(b["id"])
        if b.get("img") or not ph or not (racine / ph["img"]).exists():
            continue
        b["img"] = ph["img"]
        b["img_credit"] = {k: ph[k] for k in ("credit", "source", "page", "licence", "licence_url")}


# ---------------------------------------------------------------- reprise en cas de panne
def anciennes_offres(ancien, enseignes_cibles):
    """Offres des enseignes données, reconstruites depuis un eaux.json précédent."""
    inv = {v: k for k, v in ENSEIGNES.items()}
    out = []
    for b in ancien.get("brands", []):
        marque = next((k for k, m in META.items() if m["name"] == b["name"]), norm_marque(b["name"]))
        for p in b["products"]:
            for store, prix in p["prices"].items():
                ens = inv.get(store)
                if ens in enseignes_cibles:
                    out.append({
                        "enseigne": ens, "marque": marque, "nom": f"{b['name']} {p['format']}",
                        "volume_l": p["liters"], "nb_unites": 1, "type": p["category"],
                        "prix": prix, "image_src": None, "image_locale": p.get("img"),
                        **({"par_mag": p["par_mag"][store]} if (p.get("par_mag") or {}).get(store) else {}),
                    })
    return out


# ---------------------------------------------------------------- assemblage
def main():
    IMG_AUTO.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    ancien = json.loads(OUT_JSON.read_text(encoding="utf-8")) if OUT_JSON.exists() else None
    aujourdhui = date.today()
    # État de chaque source : date du dernier relevé réussi + nombre d'offres trouvées.
    # (au premier passage, on suppose que le relevé précédent était réussi)
    # seulement les enseignes suivies : une enseigne retirée (Otrity, 23/10/2026) disparaît du statut
    statut = {k: v for k, v in ((ancien or {}).get("statut_sources") or {}).items() if k in SUIVIES}
    if ancien and not statut:
        statut = {k: {"dernier_ok": ancien.get("updated"), "nb": 0} for k in SUIVIES}
    offres = []
    lues = set()  # enseignes lues EN DIRECT ce jour (pas les reprises) : un produit absent chez elles = « non disponible »
    sources = (("Carrefour", carrefour, "carrefour"), ("Géant", geant, "geant"), ("Aziza", aziza, "aziza"),
               ("Monoprix", monoprix, "monoprix"))
    for nom, f, cle_src in sources:
        prec = statut.get(cle_src) or {}
        try:
            res = f()
            if not res:
                raise RuntimeError("aucune offre trouvée")
            # site modifié : prix écrits autrement (millimes…), marques méconnaissables…
            valides = [o for o in res if o.get("marque") and o.get("volume_l") and o.get("prix")
                       and 0.25 <= o["prix"] / (o["volume_l"] * (o.get("nb_unites") or 1)) <= 2.5]
            if len(valides) < 0.5 * len(res):
                raise RuntimeError(f"données incohérentes : seulement {len(valides)} offres "
                                   f"plausibles sur {len(res)}")
            # site modifié qui ne renvoie plus qu'une partie des produits : on ne s'y fie pas
            # (Carrefour : lu magasin par magasin depuis le 23/10/2026, beaucoup moins d'offres qu'avant : normal)
            if prec.get("nb") and (cle_src != "carrefour" or prec.get("par_magasin")) and len(res) < 0.3 * prec["nb"]:
                raise RuntimeError(f"résultat suspect : {len(res)} offres contre {prec['nb']} au dernier relevé réussi")
            if len(res) < MINIMUM_OFFRES.get(cle_src, 0):
                raise RuntimeError(f"presque rien lu : {len(res)} offres (au moins {MINIMUM_OFFRES[cle_src]} attendues)")
            print(f"{nom}: {len(res)} offres")
            offres += res
            lues.add(cle_src)
            statut[cle_src] = {"dernier_ok": aujourdhui.isoformat(), "nb": len(res)}
            if cle_src == "carrefour":
                statut[cle_src]["par_magasin"] = True
        except Exception as e:
            print(f"! {nom} en échec : {e}", file=sys.stderr)
            # Source en panne : on reprend ses prix du dernier relevé réussi, mais JAMAIS
            # plus de MAX_JOURS_REPRISE jours (au-delà, ses prix disparaissent du site)
            dernier = prec.get("dernier_ok")
            age = (aujourdhui - date.fromisoformat(dernier)).days if dernier else None
            if ancien and age is not None and age <= MAX_JOURS_REPRISE:
                repris = anciennes_offres(ancien, {cle_src})
                print(f"  -> reprise de {len(repris)} offres du relevé du {dernier} ({age} j)")
                offres += repris
            else:
                print(f"  -> dernier relevé réussi : {dernier or 'jamais'} — prix {nom} retirés du site")
    # Même si TOUTES les sources échouent, on écrit le fichier : les prix trop vieux
    # disparaissent et le site affiche un avertissement (voir statut_sources dans app.js)

    # Monoprix en panne : ses anciens prix gardent la mention du magasin où ils ont été lus
    via = dict(VIA_GLOVO)
    if "monoprix" not in lues:
        via["Monoprix"] = ((ancien or {}).get("via") or {}).get("Monoprix") or via["Monoprix"]

    # Regroupe les offres bouteille (les packs sont écartés) par marque + type + volume
    produits = {}
    for o in offres:
        if not o["marque"] or o["volume_l"] is None or o["nb_unites"] != 1:
            continue
        cle = (o["marque"], o["type"], o["volume_l"])
        p = produits.setdefault(cle, {"offres": {}, "images": {}, "magasins": {}, "par_mag": {}, "vus": set()})
        p["vus"].add(o["enseigne"])
        cur = p["offres"].get(o["enseigne"])
        if cur is None or o["prix"] < cur:
            p["offres"][o["enseigne"]] = o["prix"]
            if o.get("magasins"):
                p["magasins"][o["enseigne"]] = o["magasins"]
            if o.get("par_mag"):
                p["par_mag"][o["enseigne"]] = o["par_mag"]
            if o.get("image_src"):
                p["images"][o["enseigne"]] = o["image_src"]
            elif o.get("image_locale"):
                p["images"].setdefault("locale", o["image_locale"])

    # Prix aberrants (packs vendus comme bouteilles unitaires, erreurs de saisie)
    PRIX_LITRE_MIN, PRIX_LITRE_MAX = 0.25, 2.5
    for cle, p in list(produits.items()):
        litres = cle[2]
        ok = {e: v for e, v in p["offres"].items() if PRIX_LITRE_MIN <= v / litres <= PRIX_LITRE_MAX}
        if ok:
            mini = min(ok.values())
            ok = {e: v for e, v in ok.items() if v <= 2 * mini}
        for e, v in p["offres"].items():
            if e not in ok:
                print(f"  ? prix aberrant écarté : {e} {cle[0]} {litres}L {v} DT")
        if ok:
            p["offres"] = ok
        else:
            del produits[cle]

    # Construit les marques au format du site
    imgs = images_curated()
    brands = {}
    for (marque, typ, litres), p in sorted(produits.items()):
        meta = META.get(marque) or {"name": marque.title(), "company": None, "source": None, "depuis": None, "note": None}
        b = brands.setdefault(meta["name"], {
            "id": slug(meta["name"]), "name": meta["name"],
            "company": meta["company"], "source": meta["source"],
            "depuis": meta.get("depuis"), "note": meta["note"],
            "img": None, "types": [], "products": [],
        })
        img = find_img_curated(imgs, b["id"], litres)
        if not img:  # pas de photo choisie à la main : celle de l'enseigne (Carrefour d'abord)
            for e in SUIVIES:
                if p["images"].get(e):
                    img = telecharger_image(p["images"][e])
                    if img:
                        break
        if not img and p["images"].get("locale") and (ROOT / p["images"]["locale"]).exists():
            img = p["images"]["locale"]
        prod = {
            "liters": litres, "format": fmt_affiche(litres), "category": typ, "flavor": None,
            "img": img,
            "prices": {ENSEIGNES[e]: round(v, 4) for e, v in sorted(p["offres"].items(), key=lambda x: x[1])},
        }
        # vendu dans une partie des magasins seulement (Carrefour, Géant) : [nombre de magasins, magasins lus]
        partiel = {ENSEIGNES[e]: m for e, m in p["magasins"].items() if e in p["offres"] and m[0] < m[1]}
        if partiel:
            prod["magasins"] = partiel
        # prix et stock de chaque magasin (« mon Carrefour ») : {enseigne: {code magasin: prix}}, seulement les magasins qui l'ont en stock
        pm = {ENSEIGNES[e]: {c: round(v, 4) for c, v in sorted(m.items())} for e, m in p["par_mag"].items() if e in p["offres"] and m}
        if pm:
            prod["par_mag"] = pm
        # enseignes lues aujourd'hui qui ne vendent pas ce format : « non disponible » sur le site (23/10/2026)
        absentes = [ENSEIGNES[e] for e in SUIVIES if e in lues and e not in p["vus"] and ENSEIGNES[e] not in VIA_GLOVO]
        if absentes:
            prod["non_dispo"] = absentes
        b["products"].append(prod)

    out_brands = []
    for name in sorted(brands):
        b = brands[name]
        b["types"] = sorted({p["category"] for p in b["products"]})
        b["img"] = next((p["img"] for p in b["products"] if p["img"] and abs(p["liters"] - 1.5) < .01 and p["category"] == "plate"),
                        next((p["img"] for p in b["products"] if p["img"]), None))
        out_brands.append(b)

    # Marques connues du marché tunisien sans prix relevé aujourd'hui :
    # affichées quand même sur le site (composition + « prix non disponible »)
    deja = {b["name"] for b in out_brands}
    for meta in META.values():
        if meta["name"] in deja:
            continue
        bid = slug(meta["name"])
        out_brands.append({
            "id": bid, "name": meta["name"],
            "company": meta["company"], "source": meta["source"],
            "depuis": meta.get("depuis"), "note": meta["note"],
            "img": find_img_curated(imgs, bid, None),
            "types": meta.get("types", ["plate"]),
            "products": [],
        })
    out_brands.sort(key=lambda b: b["name"])
    garder_anciennes_photos(out_brands, ancien)
    appliquer_photos_libres(out_brands)

    data = {
        "updated": date.today().isoformat(),
        "currency": "DT",
        "stores": [ENSEIGNES[e] for e in SUIVIES],
        "sources": [
            {"name": "Carrefour Tunisie", "url": "https://www.carrefour.tn"},
            {"name": "Géant Drive Tunisie", "url": "https://www.geantdrive.tn"},
            {"name": "Aziza (prix vus sur Glovo, magasin de Gabès)", "url": VIA_GLOVO["Aziza"]["url"]},
            {"name": f"Monoprix (prix vus sur Glovo, magasin de {via['Monoprix']['lieu']})", "url": via["Monoprix"]["url"]},
            {"name": "Wikipédia — Eaux minérales en Tunisie", "url": "https://fr.wikipedia.org/wiki/Eaux_min%C3%A9rales_en_Tunisie"},
        ],
        "brands": out_brands,
        "statut_sources": statut,
        "via": via,
    }
    # noms des magasins Carrefour lus aujourd'hui (sinon ceux du dernier relevé) : liste « Mon Carrefour » du site
    noms = dict(CARREFOUR_NOMS) or dict((ancien or {}).get("magasins_carrefour") or {})
    if noms:
        data["magasins_carrefour"] = dict(sorted(noms.items(), key=lambda x: x[1].lower()))

    OUT_JS.write_text("window.EAUX_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8", newline="\n")
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")

    n_prod = sum(len(b["products"]) for b in out_brands)
    n_off = sum(len(p["prices"]) for b in out_brands for p in b["products"])
    print(f"\nmarques: {len(out_brands)} | produits: {n_prod} | offres prix: {n_off} -> {OUT_JSON}")
    for b in out_brands:
        print(f"  {b['name']:14} {len(b['products'])} produits, img={'oui' if b['img'] else 'NON'}")


if __name__ == "__main__":
    main()

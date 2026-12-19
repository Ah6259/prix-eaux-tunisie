# -*- coding: utf-8 -*-
"""Récupère les produits 'eaux' de Géant Drive (geantdrive.tn) -> tools/geant_products.json"""
import re, json, html, pathlib, ssl, urllib.error, urllib.request
# § 94 (19/12/2026) : adresse avec accents / arabe / espaces encodée avant la lecture (urllib refuse le non-ASCII).
# Bloc commun : outils communs/envoi-robot/porte94.py ; vérifié par controle_robots.py --local.
import urllib.request as _ur94  # noqa: E402
if not getattr(_ur94.Request, "_ascii94", False):
    from urllib.parse import quote as _q94

    def _req94(self, url, *a, _init=_ur94.Request.__init__, **k):
        _init(self, url if not isinstance(url, str) or url.isascii() else _q94(url, safe=":/?&=%#+,;~()!*@$[]'"), *a, **k)
    _ur94.Request.__init__ = _req94
    _ur94.Request._ascii94 = True

HERE = pathlib.Path(__file__).parent
URL = "https://www.geantdrive.tn/tunis-city/11-eaux?resultsPerPage=100"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36"}

def uopen(req, timeout=60):
    try:
        return urllib.request.urlopen(req, timeout=timeout)
    except urllib.error.URLError as e:
        if "CERTIFICATE_VERIFY_FAILED" not in str(e):
            raise
        # la chaîne TLS de certains sites .tn est incomplète : Windows la complète tout
        # seul, pas Linux (GitHub Actions) — repli sans vérification du certificat
        return urllib.request.urlopen(req, timeout=timeout, context=ssl._create_unverified_context())

req = urllib.request.Request(URL, headers=UA)
txt = uopen(req).read().decode("utf-8", errors="ignore")

blocks = txt.split("product-miniature js-product-miniature")[1:]
out = []
for b in blocks:
    def g(pat, flags=0):
        m = re.search(pat, b, flags)
        if not m:
            return None
        return html.unescape(re.sub(r"<[^>]+>", " ", m.group(1)).replace(" ", " ")).strip()
    fmt = g(r"product-description-short-\d+[^>]*>(.*?)</div>", re.S)
    url = g(r'href="(https://[^"]+\.html)"')
    out.append({
        "brand": g(r"manufacturer_product[^>]*>\s*(.*?)</p>", re.S),
        "format": re.sub(r"\s+", " ", fmt).strip() if fmt else None,
        "price_dt": g(r'itemprop="price"[^>]*>([^<]+)<'),
        "category": "gazeuse" if url and "gazeifiees" in url else "plate",
        "img": g(r'src="(https://cdn\.geantdrive\.tn/[^"]+)"'),
        "url": url,
    })

dest = HERE / "geant_products.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
print(f"{len(out)} produits -> {dest}")

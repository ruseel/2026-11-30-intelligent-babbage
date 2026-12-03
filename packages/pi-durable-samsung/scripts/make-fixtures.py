"""Trim real captured responses (research/live, research/samples) into small offline test fixtures (test/fixtures)."""
import json, os
R = "research"; OUT = "test/fixtures"; os.makedirs(OUT, exist_ok=True)
def load(p): return json.load(open(os.path.join(R, p)))
def dump(name, obj): json.dump(obj, open(os.path.join(OUT, name), "w"), indent=1)

def slim_static(sd, keep):
    """Keep only what the library reads from staticData (relation exclusivity, review flags, content-fragment footnotes)."""
    def cf(c):
        c = json.loads(json.dumps(c))
        for it in c["items"]:
            for k in ("galleryInfo", "actualSizePath", "galleryImagesCount"): it.pop(k, None)
        return c
    out = {"currency": sd.get("currency"),
           "relation": {k: v for k, v in sd["relation"].items() if k in ("applicableSKUsExclusiveColor", "exclusiveColorText", "exclusiveColorSubCopy", "outOfStock")},
           "features": {k: sd["features"].get(k) for k in ("enablePreorderReviews", "disableReviews", "rewardTiers")},
           "skuTaxonomyMapping": {k: v for k, v in sd["skuTaxonomyMapping"].items() if k in keep},
           "taxonomyLevelData": [{"taxonomy_path": t["taxonomy_path"], "skuList": [x for x in t["skuList"] if x in keep], "contentFragment": cf(t["contentFragment"])} for t in sd["taxonomyLevelData"]]}
    out["contentFragment"] = out["taxonomyLevelData"][0]["contentFragment"]
    return out

def buy_page(nd_file, keep, out, static=False):
    d = load(nd_file); pp = d["props"]["pageProps"]
    pd = pp["productData"]
    pd["products"] = [p for p in pd["products"] if p["modelCode"] in keep]
    for p in pd["products"]:
        p["paymentOptions"] = p["paymentOptions"][:1]; p["gallery"] = p["gallery"][:1]
    pd.pop("paymentsInfo", None)
    pp["staticData"] = slim_static(pp["staticData"], keep) if static else {"currency": pp["staticData"].get("currency")}
    for k in ("ssrFeatureBenefits", "multiStoreInfo", "productInfo"): pp.pop(k, None)
    r = pp.get("initialReviewsData")
    if r:
        for k in ("reviewsData", "photosData"):
            r[k]["reviews"] = r[k]["reviews"][:2]
            for rv in r[k]["reviews"]: rv["photos"] = rv["photos"][:1]
    html = ('<!DOCTYPE html><html><head><title>fixture</title></head><body><div id="__next"></div>'
            '<script id="__NEXT_DATA__" type="application/json">' + json.dumps(d) + "</script></body></html>")
    open(os.path.join(OUT, out), "w").write(html)

S26 = ["SM-S948UZVEXAA", "SM-S948UZKAXAA", "SM-S948ULBAATT"]
FLIP = ["SM-F776ULGAXAA"]
buy_page("live/smartphones_galaxy_s26_ultra_buy___NEXT_DATA__.json", S26, "buy-galaxy-s26-ultra.html")
buy_page("live/smartphones_galaxy_z_flip8_buy___NEXT_DATA__.json", FLIP, "buy-galaxy-z-flip8.html")

FOLD = ["SM-F976UDGAXAA", "SM-F976UDGEXAA", "SM-F976UDGFXAA", "SM-F976UZKAATT"]
A57 = ["SM-A576UDBAATT", "SM-A576UDBAXAA", "SM-A576UDBFXAA"]
F = "filtering/"
buy_page(F + "fold8-NEXT_DATA.json", FOLD, "buy-galaxy-z-fold8-ultra.html", static=True)
buy_page(F + "a57-NEXT_DATA.json", A57, "buy-galaxy-a57-5g.html", static=True)
def ecom(f, keep, out):
    d = load(f); d["data"] = [x for x in d["data"] if x["sku"] in keep]
    for x in d["data"]: x["paymentOptions"] = x["paymentOptions"][:2]
    dump(out, d)
ecom("live/galaxy-s26-ultra__ecom-data.json", S26, "ecom-data-579584.json")
ecom("live/galaxy-z-flip8__ecom-data.json", FLIP, "ecom-data-600309.json")

def specs(f, keep, out): dump(out, [x for x in load(f) if x["modelCode"] in keep])
specs("live/galaxy-s26-ultra__bridge-data_Specs.json", S26, "specs-579584.json")
specs("live/galaxy-z-flip8__bridge-data_Specs.json", FLIP, "specs-600309.json")

dump("featurebenefits-579584.json", load("live/galaxy-s26-ultra__bridge-data_FeatureBenefits.json"))

o = load("live/galaxy-s26-ultra__bridge-data_Offer+ExchangeDevices.json")
ids = set(o["Offer"]["skuOfferIdMapping"]["SM-S948UZVEXAA"][:8])
o["Offer"]["offers"] = [x for x in o["Offer"]["offers"] if x["offer_id"] in ids]
for x in o["Offer"]["offers"]:
    x["multistores"] = [m for m in x.get("multistores", []) if m in ("us", "us_education")]
    if "bundlePricing" in x: x["bundlePricing"] = [b for b in x["bundlePricing"] if b.get("modelCode") in S26]
    for dd in x.get("discount_description", []) or []:
        if isinstance(dd, dict) and "skus" in dd: dd["skus"] = [s for s in dd["skus"] if s in S26]
o["Offer"]["skuOfferIdMapping"] = {k: v for k, v in o["Offer"]["skuOfferIdMapping"].items() if k in S26}
for b in o["ExchangeDevices"]:
    for t in b["tradeIn"]: t["devices"] = t["devices"][:3]
dump("offer-exchange-579584.json", o)

ecom(F + "fold8-ecom-data.json", FOLD, "ecom-data-600251.json")
specs(F + "fold8-specs.json", FOLD + ["SM-F976UZKACCT"], "specs-600251.json")  # one non-US SKU: must be ignored
specs(F + "a57-specs.json", A57, "specs-584976.json")

# Fold8 offers: the 24 offers mapped to the 512GB Green Shadow SKU (public, campaign-gated, microsegment, trade-in).
fo = load(F + "fold8-offer.json")
ids = set(fo["Offer"]["skuOfferIdMapping"]["SM-F976UDGEXAA"])
fo["Offer"]["offers"] = [x for x in fo["Offer"]["offers"] if x["offer_id"] in ids]
for x in fo["Offer"]["offers"]:
    x["multistores"] = [m for m in x.get("multistores", []) if m in ("us", "us_education")]
    for k in ("bundlePricing", "disclaimer", "familyInfo", "bundleInfo", "bundleSkus", "bundles", "nationalSkuMappings"): x.pop(k, None)
    for dd in x.get("discount_description", []) or []:
        if isinstance(dd, dict) and "skus" in dd: dd["skus"] = [q for q in dd["skus"] if q in FOLD]
    if x["type"] == "TradeIn":  # keep the 6 largest device credits (+ one cracked) so max credit (800) survives
        top = sorted(((k, v) for k, v in x["price"].items() if not k.endswith("-CRACKED")), key=lambda kv: -kv[1])[:6]
        x["price"] = {**dict(top), **{top[0][0] + "-CRACKED": x["price"][top[0][0] + "-CRACKED"]}}
fo["Offer"]["skuOfferIdMapping"] = {"SM-F976UDGEXAA": fo["Offer"]["skuOfferIdMapping"]["SM-F976UDGEXAA"]}
for b in fo["ExchangeDevices"]:
    for t in b["tradeIn"]: t["devices"] = t["devices"][:2]
dump("offer-exchange-600251.json", fo)

# Compare JSON: four devices.
cj = load(F + "configurator-features-smartphones.json")
want = ("galaxy-z-fold8-ultra", "galaxy-a57", "galaxy-s26-ultra", "-galaxy-s26+")
cj["devices"] = [d for d in cj["devices"] if d["id"] in want]
cj["deviceOrdering"] = {k: v for k, v in cj["deviceOrdering"].items() if k in want}
dump("compare-features-smartphones.json", cj)

# Landing page: FAQPage JSON-LD of the Fold8 Ultra landing page, trimmed to the Q&As the tests use.
import re
land = open(os.path.join(R, F, "fold8-landing.html"), encoding="utf8").read()
blocks = [json.loads(m.group(1)) for m in re.finditer(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', land, re.S)]
faq = next(b for b in blocks if isinstance(b, dict) and b.get("@type") == "FAQPage")
faq["mainEntity"] = [q for q in faq["mainEntity"] if re.search(r"S Pen|colors|storage options", q["name"], re.I)][:6]
open(os.path.join(OUT, "landing-galaxy-z-fold8-ultra.html"), "w").write(
    '<!DOCTYPE html><html><head><title>landing fixture</title><script type="application/ld+json">' + json.dumps(faq) + "</script></head><body></body></html>")

# Trade-in page: FAQ JSON-LD (3 Q&A), the Fold8 Ultra promo line and the footnotes.
ti = open("research/impl/tradein.html", encoding="utf8").read()
tblocks = [json.loads(m.group(1)) for m in re.finditer(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', ti, re.S)]
tfaq = next(b for b in tblocks if isinstance(b, dict) and b.get("@type") == "FAQPage")
tfaq["mainEntity"] = [q for q in tfaq["mainEntity"] if re.search(r"currently use|change my mind|declined", q["name"], re.I)]
promo = re.findall(r'<h2 class="home-kv-carousel__headline" data-desktop-headline-text="Galaxy Z Fold8 Ultra"[^>]*></h2>\s*<p class="home-kv-carousel__desc".*?</p>', ti, re.S)[0]
notes = re.findall(r"<p><sup>[^<]{1,6}</sup>[\s\S]*?</p>", ti)
notes = [n for n in notes if re.search(r"charged back|Fold8 Ultra device", n)]
open(os.path.join(OUT, "trade-in.html"), "w").write(
    '<!DOCTYPE html><html><head><script type="application/ld+json">' + json.dumps(tfaq) + "</script></head><body>" + promo + "".join(notes) + "</body></html>")

pp = load("live/galaxy-s26-ultra__bridge-data_PricingPromotion.json")
dump("pricingpromotion-579584.json", [x for x in pp if x["modelCode"] in S26])
dump("bv-statistics.json", load("samples/bv-statistics_SM-L715UZKAXAA.json"))
rv = load("samples/bv-reviews_SM-L715UZKAXAA.json"); rv["reviews"] = rv["reviews"][:2]; dump("bv-reviews.json", rv)
open(os.path.join(OUT, "im-sitemap.xml"), "w").write(
    '<?xml version="1.0"?><urlset>' + "".join(f"<url><loc>https://www.samsung.com/us/smartphones/{u}</loc></url>" for u in [
        "galaxy-s26-ultra/offers/", "galaxy-s26-ultra/buy/galaxy-s26-ultra-512gb-unlocked-sku-sm-s948uzvexaa/", "galaxy-z-flip8/offers/",
        "galaxy-a37-5g/", "galaxy-s26/buy/", "galaxy-s26-fe/buy/", "all-smartphones/"]) + "</urlset>")
open(os.path.join(OUT, "sitemap.xml"), "w").write(
    '<sitemapindex><sitemap><loc>https://www.samsung.com/us/b2c-sitemap.xml</loc></sitemap></sitemapindex>')
open(os.path.join(OUT, "b2c-sitemap.xml"), "w").write(
    '<sitemapindex><sitemap><loc>https://www.samsung.com/us/im-sitemap.xml</loc></sitemap></sitemapindex>')
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)))

# --- S26 group (groupId 580878): one buy page serves S26, S26+ and S26 FE whatever slug is asked (captured 2026-11-25) ---
G = "research/live-s26-group/"
S26G = ["SM-S942ULBEXAA", "SM-S942UZKEXAA", "SM-S942ULBFXAA", "SM-S947ULBAXAA", "SM-S947UZKEXAA", "SM-S741ULGAXAA", "SM-S741ULGEXAA"]
pp = json.load(open(G + "s26-group-pageProps.json"))
pd = pp["productData"]
pd["products"] = [p for p in pd["products"] if p["modelCode"] in S26G]
for p in pd["products"]:
    p["paymentOptions"] = p["paymentOptions"][:1]; p["gallery"] = p["gallery"][:1]
pd.pop("paymentsInfo", None)
pp["staticData"] = {"currency": pp["staticData"].get("currency")}
for k in ("ssrFeatureBenefits", "multiStoreInfo", "productInfo"): pp.pop(k, None)
r = pp.get("initialReviewsData")
if r:
    for k in ("reviewsData", "photosData"):
        r[k]["reviews"] = r[k]["reviews"][:2]
        for rv in r[k]["reviews"]: rv["photos"] = rv["photos"][:1]
nd = {"props": {"pageProps": pp}}
open(os.path.join(OUT, "buy-galaxy-s26.html"), "w").write('<!DOCTYPE html><html><head><title>fixture</title></head><body><div id="__next"></div><script id="__NEXT_DATA__" type="application/json">' + json.dumps(nd) + "</script></body></html>")
d = json.load(open(G + "ecom-data.json")); d["data"] = [x for x in d["data"] if x["sku"] in S26G]
for x in d["data"]: x["paymentOptions"] = x["paymentOptions"][:2]
dump("ecom-data-580878.json", d)
sp = json.load(open(G + "specs-SM-S942ULBEXAA.json"))
dump("specs-580878.json", [x for x in sp if x["modelCode"] in S26G])

# --- Samsung Galaxy Card (captured 2026-12-03): landing page legal block + the two support answers (Benefits & Cash Rewards, Application & Issuance) ---
land = open("research/impl/galaxy-card.html", encoding="utf8").read()
legal = re.search(r'<div class="text-editor__column description-text-size--small">(.*?)</div>', land, re.S).group(1)
vip = re.search(r"<p[^>]*>[^<]*Enjoy 20% off Samsung VIP Advantage.*?</p>", land, re.S).group(0)
apply_link = re.search(r'<a[^>]*href="https://card\.samsung\.com/application"[^>]*>', land).group(0)
open(os.path.join(OUT, "galaxy-card.html"), "w").write(
    '<!DOCTYPE html><html><head><title>Samsung Galaxy Card | Samsung US</title></head><body>' + vip + apply_link + 'Pre-qualify now</a>'
    '<p>with no impact to your credit score</p><div class="text-editor__column description-text-size--small">' + legal + "</div></body></html>")
for src, dst, pat in (("galaxy-card-benefits.html", "galaxy-card-benefits.html", r"What rewards do I earn|How do I redeem my cash rewards\?"),
                      ("galaxy-card-apply.html", "galaxy-card-apply.html", r"Do I need a Samsung device|How long does it take")):
    s = open("research/impl/" + src, encoding="utf8").read()
    title = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1).strip()
    items = [m for m in re.finditer(r'<div class="article-accordian-main-split-acc">\s*<h2>(.*?)</h2>.*?<div class="article-accordian-main-split-text ?">(.*?)</div>', s, re.S) if re.search(pat, m.group(1))]
    body = "".join(f'<div class="article-accordian-main-split-acc"><h2>{m.group(1)}</h2></div><div class="article-accordian-main-split-text ">{m.group(2)}</div>' for m in items)
    open(os.path.join(OUT, dst), "w").write(f'<!DOCTYPE html><html><body><h1 class="su-article-hero-wrap-content-title-headline">{title}</h1>{body}</body></html>')

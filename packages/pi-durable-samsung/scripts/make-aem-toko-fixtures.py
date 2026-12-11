#!/usr/bin/env python3
"""Trim saved samsung.com/jp and samsung.com.cn responses into small offline fixtures for test/aem-toko.test.ts.

usage: python3 scripts/make-aem-toko-fixtures.py PAGES_DIR RAW_DIR
  PAGES_DIR  holds jp/galaxy-z-flip8_buy.html and cn/galaxy-z-flip8_buy.html (full buy pages, several MB each)
  RAW_DIR    holds GET responses: jp-simple.json, cn-simple.json (products?fields=SIMPLE_INFO), jp-stock.json,
             cn-stock.json (products/stockinfo), jp-mixed.json (one unknown + one real code), and
             jp-sku-devices-SM-F776QLGASJP.json (p1.ecom .../jpn/trade-in/sku-devices/jp/SM-F776QLGASJP)

BC_GROUP keeps every product with its native fields, minus per-product buyingOptions/optionGallery and all but the
first skuOptions entry; option items and services keep a few fields. Real values are never edited.
"""
import json, os, sys

pages, raw = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), "..", "test", "fixtures", "aem-toko")
os.makedirs(out, exist_ok=True)

def bc_group(html):
    i = html.index("var BC_GROUP = ") + len("var BC_GROUP = ")
    return json.JSONDecoder().raw_decode(html, i)[0]

GROUP_KEYS = ["displayYn", "groupId", "groupName", "storeType", "tradeinUse", "presetModel", "preSelectedSkuList", "templateType",
              "groupCategoryType", "groupCategoryName", "categoryTypeCode", "categorySubTypeCode", "buyingOptions", "services", "products"]
ITEM_KEYS = ["itemId", "displayName", "englishName", "modelCode", "price", "promotionPrice", "priceCurrency", "stockLevelStatus"]
SKU_OPTION_KEYS = ["optionType", "optionTitle", "optionDesc"]

def trim_group(g):
    g = {k: g[k] for k in GROUP_KEYS if k in g}
    g["buyingOptions"] = [{**{k: o[k] for k in ("typeCode", "displayName")}, "optionItems": [{k: i[k] for k in ITEM_KEYS if k in i} for i in o["optionItems"]]} for o in g["buyingOptions"]]
    g["services"] = [{**{k: s[k] for k in ("serviceType", "displayName", "carrierYn", "leaseYn") if k in s}, "optionItems": [{k: i[k] for k in ("title", "description") if k in i} for i in s.get("optionItems", [])[:2]]} for s in g["services"][:1]]
    products = {}
    for code, src in g["products"].items():
        p = {k: v for k, v in src.items() if k not in ("buyingOptions", "optionGallery", "skuOptions")}
        if src.get("skuOptions"):
            p["skuOptions"] = [{k: src["skuOptions"][0][k] for k in SKU_OPTION_KEYS if k in src["skuOptions"][0]}]
        products[code] = p
    g["products"] = products
    return g

for site in ("jp", "cn"):
    html = open(os.path.join(pages, site, "galaxy-z-flip8_buy.html"), encoding="utf-8", errors="ignore").read()
    body = json.dumps(trim_group(bc_group(html)), ensure_ascii=False, separators=(",", ":"))
    # The real page declares it inside an inline script after other vars, on one line, followed by more code.
    page = f'<!DOCTYPE html><html><head><title>fixture</title></head><body><script>\n\tvar pageUrlPath = getPageUrlPath();\n\n\t\tvar BC_GROUP = {body};\n\t\tvar BC_PRODUCTS = {{}};\n</script></body></html>\n'
    open(os.path.join(out, f"{site}-buy-galaxy-z-flip8.html"), "w", encoding="utf-8").write(page)

def load(name):
    return json.load(open(os.path.join(raw, name), encoding="utf-8"))

def dump(name, value):
    open(os.path.join(out, name), "w", encoding="utf-8").write(json.dumps(value, ensure_ascii=False, indent=1) + "\n")

for name in ("jp-simple.json", "cn-simple.json"):
    dump(name.replace("simple", "products-simple-info"), [{**e, "availableCoupons": e.get("availableCoupons", [])[:2]} for e in load(name)])
dump("jp-products-stockinfo.json", load("jp-stock.json"))
dump("cn-products-stockinfo.json", load("cn-stock.json"))
dump("jp-products-unknown-and-known.json", load("jp-mixed.json"))
devices = load("jp-sku-devices-SM-F776QLGASJP.json")
pick = [next(d for d in devices if d["brand"] == "Samsung"), next(d for d in devices if d["brand"] == "Apple"), next(d for d in devices if d["category"] == "Watch")]
dump("jp-sku-devices-SM-F776QLGASJP.json", pick)
for f in sorted(os.listdir(out)):
    print(f, os.path.getsize(os.path.join(out, f)))

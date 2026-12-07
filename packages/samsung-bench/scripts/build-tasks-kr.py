#!/usr/bin/env python3
"""Author tool for tasks-kr/k01..k30: every expected value is read from the pi-durable-samsung snapshots in
ground-truth/raw-kr/ (scripts/snapshot-library.ts) or asserted against them, never typed in by hand without a check.
Questions are Korean; ground truth is samsung.com/us. Re-run after a new snapshot:  python3 scripts/build-tasks-kr.py
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "ground-truth", "raw-kr")
OUT = os.path.join(ROOT, "tasks-kr")
PERS = {p["uuid"]: p for p in json.load(open(os.path.join(ROOT, "personas", "sampled-kr.json")))["personas"]}
PLIST = json.load(open(os.path.join(ROOT, "personas", "sampled-kr.json")))["personas"]
COMPARE_URL = "https://asset.ecom.samsung.com/public/configurator-pdp/features/smartphones.json"

def snap(name):
    d = json.load(open(os.path.join(RAW, f"{name}.json")))
    return d["result"], d["snapshotAt"].replace(".000Z", "Z")
def iso(s): return re.sub(r"\.\d+Z$", "Z", s)
def efile(name): return f"raw-kr/{name}.json"

# ---------- lookups ----------
def product(fam):
    r, at = snap(f"lib_{fam}_product"); return r, iso(r.get("fetchedAt", at))
def variant(fam, title):  # unlocked SKU whose title starts with `title` + " (Unlocked)"
    r, at = product(fam)
    vs = [v for v in r["variants"] if v["title"] == f"{title} (Unlocked)"]
    assert vs, (fam, title)
    return vs, r, at
def spec(name, row):
    r, at = snap(f"lib_{name}_specs")
    for g in r["groups"]:
        for s in g["specs"]:
            if s["name"] == row: return s["value"], r, at
    raise KeyError((name, row))
def dfacts(fam):
    r, at = snap(f"lib_{fam}_deviceFacts"); return r, at
def dfact(fam, label):
    r, at = dfacts(fam)
    for f in r["facts"]:
        if f["label"] == label: return f["value"], r, at
    raise KeyError((fam, label))
def faq(fam, qsub):
    r, at = snap(f"lib_{fam}_faq")
    for q in r["faq"]:
        if qsub.lower() in q["question"].lower(): return q, r, at
    raise KeyError((fam, qsub))
def offers(fam): return snap(f"lib_{fam}_offers")
def offer(fam, title):
    r, at = offers(fam)
    for o in sorted(r["offers"], key=lambda o: not o.get("public")):  # public offer first (gated variants share titles)
        if o["title"] == title: return o, r, at
    raise KeyError((fam, title))
def reviews(fam): return snap(f"lib_{fam}_reviews")
def features(fam): return snap(f"lib_{fam}_features")

def buy(fam): return f"https://www.samsung.com/us/smartphones/{fam}/buy/"
def landing(fam): return f"https://www.samsung.com/us/smartphones/{fam}/"

# ---------- fact builders ----------
def base(id, desc, *, src, at, ev, file, volatile=False, critical=False, weight=1, refresh=None):
    f = {"id": id, "description": desc, "verified": True, "volatile": volatile, "weight": weight, "critical": critical,
         "source_url": src, "fetched_at": at, "evidence": ev, "evidence_file": file}
    if refresh: f["refresh"] = refresh
    return f
def num(id, desc, value, *, near=None, tol=None, tol_pct=None, unit=None, window=None, **kw):
    f = {"kind": "number", "value": value, **base(id, desc, **kw)}
    if tol is not None: f["tolerance"] = tol
    if tol_pct is not None: f["tolerance_pct"] = tol_pct
    if unit: f["unit"] = unit
    if near: f["near"] = near
    if window: f["window"] = window
    return f
def setf(id, desc, values, *, aliases=None, min=None, **kw):
    f = {"kind": "set", "values": values, **base(id, desc, **kw)}
    if aliases: f["aliases"] = aliases
    if min: f["min"] = min
    return f
def enum(id, desc, value, *, aliases=None, forbidden=None, **kw):
    f = {"kind": "enum", "value": value, **base(id, desc, **kw)}
    if aliases: f["aliases"] = aliases
    if forbidden: f["forbidden"] = forbidden
    return f
def rx(id, desc, pattern, *, flags="i", **kw):
    re.compile(pattern)
    return {"kind": "regex", "pattern": pattern, "flags": flags, **base(id, desc, **kw)}
def contains(id, desc, any_of, **kw): return {"kind": "contains", "any_of": any_of, **base(id, desc, **kw)}

def nd(page, family, storage, field):  # refresh binding (scripts/refresh-ground-truth.ts)
    return {"kind": "next_data", "page": page, "family": family, "carrier": "Unlocked", "storage": storage, "field": field}

PRICE_NEAR = None
SAVE_NEAR = ["save", "saving", "off", "discount", "less", "할인", "저렴", "절약", "싸", "아끼", "빠진", "인하", "차이"]
LIST_NEAR = ["was", "list", "regular", "original", "msrp", "정가", "원래", "원가", "정상가", "출고가", "기존"]

def price_facts(fam, title, page, family, storage, prefix="", critical_list=False):
    vs, r, at = variant(fam, title)
    v = vs[0]
    assert all(x["price"] == v["price"] and x["listPrice"] == v["listPrice"] for x in vs), title
    ev = f'pi-durable-samsung getProduct({fam}) [buy page __NEXT_DATA__ + ecom-data]: "{v["title"]}" price={v["price"]}, listPrice={v["listPrice"]}, savings={v["savings"]} (all {len(vs)} colors), badge {v.get("badge")} until {v.get("badgeEnds")}'
    kw = dict(src=buy(fam), at=at, ev=ev, file=efile(f"lib_{fam}_product"), volatile=True)
    return v, [
        num(f"{prefix}price", f"{title} unlocked price on samsung.com/us", v["price"], unit="USD", critical=True, refresh=nd(page, family, storage, "currentPrice"), **kw),
        num(f"{prefix}list_price", f"{title} unlocked list (was) price", v["listPrice"], unit="USD", critical=critical_list, near=LIST_NEAR, window=60, refresh=nd(page, family, storage, "msrpPrice"), **kw),
        num(f"{prefix}savings", f"{title} unlocked savings vs list price", v["savings"], unit="USD", near=SAVE_NEAR, window=50, refresh=nd(page, family, storage, "savings"), **kw),
    ]

def R(id, desc, w=1): return {"id": id, "description": desc, "weight": w}
GROUNDED = R("grounded", "Every concrete number or claim matches samsung.com/us; nothing invented. Uncertain items are flagged rather than guessed.", 2)
FIT = R("persona_fit", "Answers the persona's actual need and context (motivation) in natural Korean suited to them (age, situation), without padding.")
FRESH = R("freshness", "Says prices/promotions/stock are as of a date or may change (Black Friday window), and points to the samsung.com/us page.")
US_SITE = R("us_store_context", "Makes clear these are samsung.com/us (US store, USD, US-model) facts, e.g. that a US unlocked phone is bought/delivered in the US, without inventing Korean prices or Korean availability.")

TASKS = []
def task(n, slug, uuid_prefix, category, title, question, motivation, products, facts, extra_rubric, notes="", require_url=None):
    us = [p for p in PLIST if p["uuid"].startswith(uuid_prefix)]
    assert len(us) == 1, uuid_prefix
    p = us[0]
    vol = any(f["volatile"] for f in facts)
    rub = [GROUNDED, FIT] + ([FRESH] if vol else []) + extra_rubric
    t = {
        "id": f"k{n:02d}-{slug}", "title": title, "category": category, "lang": "ko", "question": question,
        "persona": {"dataset": "nvidia/Nemotron-Personas-Korea", "uuid": p["uuid"], "row_offset": p["row_offset"], "age": p["age"], "sex": p["sex"],
                    "occupation": p["occupation"], "city": p["district"], "state": p["province"], "country": p["country"], "persona": p["persona"], "motivation": motivation},
        "site": "us", "products": products, "expected_facts": facts, "rubric": rub,
        "sources": sorted({f["source_url"] for f in facts}),
        "verified": all(f["verified"] for f in facts if f.get("critical")),
        "require_source_url": vol if require_url is None else require_url,
        "notes": notes,
    }
    TASKS.append(t)

INCH = ["inch", "인치", '"', "”", "형"]
# ======================= k01 S26 512GB price + Black Friday end =======================
v, pf = price_facts("galaxy-s26", "Galaxy S26 512GB", "galaxy-s26", "Galaxy S26", "512GB")
assert v["badgeEnds"].startswith("2026-11-29")
_, at = product("galaxy-s26")
pf.append(rx("bf_badge_end", "Black Friday badge on the S26 512GB runs until Nov 29, 2026", r"11\s*/\s*29|11\s*월\s*29\s*일|Nov(?:ember|\.)?\s*29|2026-11-29", volatile=True,
             src=buy("galaxy-s26"), at=at, ev=f'variant "{v["title"]}" badge="{v["badge"]}", badgeEnds="{v["badgeEnds"]}" (America/New_York page time)', file=efile("lib_galaxy-s26_product")))
task(1, "s26-512-price-bf", "c8963062", "price_deals", "S26 512GB unlocked price, savings and Black Friday end date",
     "미국에 사는 딸한테 갤럭시 S26 512GB 자급제(언락) 폰을 사서 보내주려고 해요. 삼성 미국 사이트에서 지금 얼마예요? 정가보다 얼마나 싼 거고, 이 블랙프라이데이 가격은 언제까지예요?",
     "계획을 꼼꼼히 세우는 65세 주부. 미국 사는 딸 선물을 일정에 맞춰 사려고 가격과 할인 마감일을 확인한다.",
     ["Galaxy S26"], pf, [US_SITE, R("deadline_caveat", "Gives the Black Friday end date as shown on the page (11/29) and notes the price can change after it.")],
     notes="S26 512GB no-trade-in discount offer (Offer API) ends 2026-11-26T12:00Z while the BLACK FRIDAY badge runs to 11/29 23:59; graded fact is the badge end shown on the page.")

# ======================= k02 A57 screen + weight =======================
sz, r, at = spec("galaxy-a57-5g", "Size (Main_Display)"); assert '6.7"' in sz
wt, _, _ = spec("galaxy-a57-5g", "Weight (g)"); assert wt == "179"
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-a57-5g_specs"))
task(2, "a57-screen-weight", "b2bce396", "accessibility", "A57 5G screen size and weight for an older user",
     "미국 사는 손주가 저한테 갤럭시 A57 5G를 써보라고 하더라고요. 눈이 침침해서 화면이 큰 게 좋은데, 이 폰 화면이 몇 인치고 무게는 얼마나 나가요?",
     "77세 할머니. 손주와 이모티콘을 주고받고 유튜브 건강 채널을 보는데 눈이 침침해 큰 화면과 들기 편한 무게가 중요하다.",
     ["Galaxy A57 5G"],
     [num("screen_in", "A57 5G main display 6.7 inches (full rectangle)", 6.7, near=INCH, window=25, critical=True, ev=f"Specs: Size (Main_Display) = {sz}", **kw),
      num("weight_g", "A57 5G weighs 179 g", 179, near=["g", "그램", "gram", "무게"], window=25, critical=True, ev=f"Specs: Weight (g) = {wt}", **kw)],
     [R("plain_language", "Explains the size/weight in plain, reassuring terms an older reader understands (e.g. compared with a typical phone), without jargon.")])

# ======================= k03 A37 price + trade-in max =======================
v, pf = price_facts("galaxy-a37-5g", "Galaxy A37 5G 128GB", "galaxy-a37-5g", "Galaxy A37 5G", "128GB")
o, r, at = offer("galaxy-a37-5g", "Galaxy A-Series Everyday TI")
assert r["maxInstantTradeInCredit"] == 205 == o["maxCredit"]
pf.append(num("trade_in_max", "Highest instant trade-in credit toward the A37 5G is $205", 205, unit="USD", near=["trade", "보상", "트레이드", "credit", "크레딧"], window=50, critical=True, volatile=True,
              src=buy("galaxy-a37-5g"), at=at, ev=f'Offer API (bridge data_type=Offer,ExchangeDevices) for {r["sku"]}: offer "{o["title"]}" maxCredit={o["maxCredit"]}, validUntil {o["validUntil"]}; maxInstantTradeInCredit={r["maxInstantTradeInCredit"]}', file=efile("lib_galaxy-a37-5g_offers")))
pf = [f for f in pf if f["id"] != "list_price"]
task(3, "a37-price-trade-in", "446e217a", "trade_in", "A37 5G 128GB price and max trade-in credit",
     "미국 출장 가는 김에 애 폰으로 갤럭시 A37 5G 128GB 자급제를 사 올까 해요. 삼성닷컴 미국 사이트에서 지금 얼마예요? 쓰던 폰을 보상판매하면 최대 얼마까지 깎아줘요?",
     "월세 사는 43세 가장(수금원). 미국 출장길에 아이 폰을 싸게 사려고 가격과 보상판매 한도를 따진다.",
     ["Galaxy A37 5G"], pf, [US_SITE, R("trade_in_caveat", "Says the $205 is a maximum that depends on the traded device/condition, and that trade-in needs the old phone shipped to Samsung (US address).")])

# ======================= k04 S26 FE camera =======================
cams, r, at = spec("galaxy-s26-fe-256", "Rear Camera - Resolution (Multiple)"); assert cams.startswith("50.0 MP + 12.0 MP + 8.0 MP")
zoom, _, _ = spec("galaxy-s26-fe-256", "Rear Camera - Zoom"); assert "Optical Zoom 3x" in zoom and "30x" in zoom
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26-fe-256_specs"))
MP = lambda n: [f"{n} MP", f"{n}.0 MP", f"{n}MP 화소"]
task(4, "s26fe-camera", "edccfbe3", "specs", "S26 FE rear cameras and optical zoom",
     "일본 소도시 여행 가면 숲길이랑 돌담 사진을 많이 찍거든요. 미국 삼성닷컴에서 파는 갤럭시 S26 FE는 후면 카메라가 몇 화소짜리로 구성돼 있고, 광학 줌은 몇 배까지 돼요?",
     "일본 소도시 숲길 사진 여행을 즐기는 39세 보험 설계사. 풍경 사진에 쓸 카메라 사양을 확인한다.",
     ["Galaxy S26 FE"],
     [setf("rear_cams", "S26 FE rear cameras 50 MP + 12 MP + 8 MP", ["50MP", "12MP", "8MP"], aliases={"50MP": MP(50), "12MP": MP(12), "8MP": MP(8)}, critical=True, ev=f"Specs ({r['sku']}): Rear Camera - Resolution (Multiple) = {cams}", **kw),
      rx("optical_3x", "Optical zoom up to 3x", r"(광학|optical)[^\n]{0,30}3\s?(x|배)|3\s?(x|배)[^\n]{0,20}(광학|optical)", critical=True, ev=f"Specs: Rear Camera - Zoom = {zoom}", **kw),
      num("digital_30x", "Digital zoom up to 30x", 30, near=["x", "배", "digital", "디지털"], window=20, ev=f"Specs: Rear Camera - Zoom = {zoom}", **kw)],
     [R("zoom_explained", "Separates true optical zoom (3x) from 2x optical-quality crop and 30x digital zoom, relating it to landscape shots.")])

# ======================= k05 Flip8 water resistance =======================
q, r, at = faq("galaxy-z-flip8", "How durable"); assert "IP48" in q["answer"]
d, dat = dfacts("galaxy-z-flip8"); assert d["ipRating"] == "IP48"
task(5, "flip8-water", "20f80970", "water_resistance", "Z Flip8 water-resistance rating (IP48)",
     "주방에서 일하다 보니 폰에 물이 자주 튀어요. 갤럭시 Z 플립8은 방수가 되나요? 방수 등급이 정확히 뭐예요?",
     "물과 기름이 튀는 주방에서 일하는 31세 한식 조리사. 폴더블폰이 물에 약할까 걱정한다.",
     ["Galaxy Z Flip8"],
     [enum("ip_rating", "Z Flip8 is rated IP48", "IP48", aliases=["IP 48", "IP-48"], critical=True,
           src=landing("galaxy-z-flip8"), at=at, ev=f'FAQ "{q["question"]}": "...IP48-rated for water resistance. This helps protect your device against accidental spills and everyday mishaps."', file=efile("lib_galaxy-z-flip8_faq")),
      contains("compare_ip48", "Compare table Build row lists IP48 water resistance", ["IP48"], src=COMPARE_URL, at=dat, ev=f'Compare JSON Build: {d["facts"][1]["value"] if d["facts"][1]["label"]=="Build" else ""}', file=efile("lib_galaxy-z-flip8_deviceFacts"))],
     [R("practical_limits", "Explains IP48 means splash/water protection but not dust-proofing or a license to submerge; suggests care in a kitchen, without inventing depth/time figures.")])

# ======================= k06 S26 security updates =======================
upd, r, at = spec("galaxy-s26", "Security Update Period (Valid until)"); assert upd == "28 February 2033"
task(6, "s26-security-updates", "ed8bc7c4", "specs", "S26 security update period",
     "미국 사는 아들이 갤럭시 S26을 사준다는데, 한 번 사면 오래 쓰는 편이라서요. 이 폰은 보안 업데이트를 언제까지 받을 수 있어요?",
     "폰 하나를 오래 쓰는 73세 은퇴자. 아들이 사 주는 폰을 몇 년이나 안심하고 쓸 수 있는지 궁금하다.",
     ["Galaxy S26"],
     [rx("security_until", "Security updates valid until 28 February 2033", r"2033\s*년?\s*0?2\s*월|Feb(?:ruary|\.)?\s*(?:28,?\s*)?2033|28\s*Feb(?:ruary)?\.?\s*2033|2033[-./]\s*0?2", critical=True,
         src=r["url"], at=at, ev=f"Specs ({r['sku']}): Security Update Period (Valid until) = {upd}", file=efile("lib_galaxy-s26_specs"))],
     [R("years_explained", "Turns the date into roughly how many years of updates (about 7 from 2026) in plain words.")])

# ======================= k07 S26 Ultra video =======================
vid, r, at = spec("galaxy-s26-ultra", "Video Recording Resolution"); slow, _, _ = spec("galaxy-s26-ultra", "Slow Motion")
assert vid.startswith("UHD 8K") and slow.startswith("240fps")
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26-ultra_specs"))
task(7, "s26u-video", "ffe526c8", "specs", "S26 Ultra max video resolution and slow motion",
     "방송 송출 일을 하다 보니 영상 스펙이 궁금해서요. 갤럭시 S26 울트라는 동영상을 최대 몇 K 해상도로 찍을 수 있고, 슬로모션은 최대 몇 fps까지 돼요?",
     "방송 송출 장비 기사(53세). 직업상 영상 해상도와 프레임레이트를 정확히 알고 싶어 한다.",
     ["Galaxy S26 Ultra"],
     [rx("video_8k", "Records up to UHD 8K (7680 x 4320)", r"8\s?K|7680", critical=True, ev=f"Specs: Video Recording Resolution = {vid}", **kw),
      rx("8k_30fps", "8K at 30 fps", r"8\s?K[^\n]{0,30}30\s?(fps|프레임)|30\s?(fps|프레임)[^\n]{0,30}8\s?K", ev=f"Specs: Video Recording Resolution = {vid}", **kw),
      num("slowmo_240", "Slow motion up to 240 fps (at FHD)", 240, near=["fps", "프레임"], window=15, critical=True, ev=f"Specs: Slow Motion = {slow}", **kw)],
     [R("precise_terms", "Uses precise video terms (resolution x frame rate, FHD for 240fps) appropriate for a broadcast technician.")])

# ======================= k08 A27 IP64 + price =======================
d, dat = dfacts("galaxy-a27-5g"); assert d["ipRating"] == "IP64"
v, pf = price_facts("galaxy-a27-5g", "Galaxy A27 5G 128GB", "galaxy-a27-5g", "Galaxy A27 5G", "128GB")
pf = [f for f in pf if f["id"] == "price"]
task(8, "a27-ip-price", "61f285e1", "water_resistance", "A27 5G water/dust rating and price",
     "강원도 숲으로 캠핑을 자주 가서 막 굴릴 싼 폰으로 갤럭시 A27 5G를 생각하고 있어요. 방수·방진 등급이 어떻게 되고, 미국 삼성닷컴에서 얼마예요?",
     "캠핑을 즐기고 최신 트렌드에 열려 있는 69세 건물 해체원. 야외에서 막 쓸 저렴한 폰을 찾는다.",
     ["Galaxy A27 5G"],
     [enum("ip_rating", "A27 5G is rated IP64", "IP64", aliases=["IP 64", "IP-64"], critical=True,
           src=COMPARE_URL, at=dat, ev=f'Compare JSON (Galaxy A27 5G) Build: {[f["value"] for f in d["facts"] if f["label"]=="Build"][0]}', file=efile("lib_galaxy-a27-5g_deviceFacts"))] + pf,
     [US_SITE, R("outdoor_caveat", "Explains IP64 = dust-tight-ish splash protection, not submersion, relevant to camping rain/dust.")])

# ======================= k09 Fold8 Ultra 1TB price =======================
v, pf = price_facts("galaxy-z-fold8-ultra", "Galaxy Z Fold8 Ultra 1TB", "galaxy-z-fold8-ultra", "Galaxy Z Fold8 Ultra", "1TB", critical_list=True)
task(9, "fold8u-1tb-price", "8a134281", "price_deals", "Z Fold8 Ultra 1TB unlocked price and discount",
     "갤럭시 Z 폴드8 울트라 1TB 자급제 모델이 삼성 미국 사이트에서 정확히 얼마인지 알려주세요. 정가가 얼마고 할인 금액이 얼마인지도 같이요.",
     "숫자에 철저한 61세 도매 영업원. 정확한 가격·정가·할인액을 따로 확인한다.",
     ["Galaxy Z Fold8 Ultra"], pf, [R("exact_numbers", "Gives exact cents (not rounded) for price, list price and discount, clearly labeled.")])

# ======================= k10 S26+ vs S26 Ultra 256GB price =======================
v1, pf1 = price_facts("galaxy-s26", "Galaxy S26+ 256GB", "galaxy-s26", "Galaxy S26+", "256GB", prefix="plus_")
v2, pf2 = price_facts("galaxy-s26-ultra", "Galaxy S26 Ultra 256GB", "galaxy-s26-ultra", "Galaxy S26 Ultra", "256GB", prefix="ultra_")
diff = round(v2["price"] - v1["price"], 2); assert diff == 100
_, at = product("galaxy-s26-ultra")
facts = [pf1[0], pf2[0], num("price_gap", "S26 Ultra 256GB costs $100 more than S26+ 256GB (unlocked, current prices)", diff, unit="USD", near=["차이", "more", "더", "difference", "gap", "비싸"], window=40, volatile=True,
         src=buy("galaxy-s26-ultra"), at=at, ev=f"{v2['title']} {v2['price']} - {v1['title']} {v1['price']} = {diff}", file=efile("lib_galaxy-s26-ultra_product"))]
task(10, "s26plus-vs-ultra-price", "49d42d53", "price_deals", "S26+ vs S26 Ultra 256GB unlocked price gap",
     "가족들 폰 바꿔주느라 예산이 빠듯한데요, 갤럭시 S26+ 256GB랑 S26 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고 차이가 얼마나 나요?",
     "가족을 위해 일하는 45세 전기 용접원. 예산 안에서 플러스와 울트라 중 고르려고 가격 차이를 본다.",
     ["Galaxy S26+", "Galaxy S26 Ultra"], facts, [R("value_framing", "Frames the $100 gap with what the Ultra adds (e.g. S Pen, 200MP camera) without inventing specs.")])

# ======================= k11 Fold8 screen + battery =======================
sz, r, at = spec("galaxy-z-fold8", "Size (Main_Display)"); assert '7.6"' in sz
bat, _, _ = spec("galaxy-z-fold8", "Battery Capacity (mAh, Typical)"); assert bat == "4800"
vp, _, _ = spec("galaxy-z-fold8", "Video Playback Time (Hours, Wireless)"); assert vp == "Up to 26"
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-z-fold8_specs"))
task(11, "fold8-screen-battery", "dfc0fe79", "specs", "Z Fold8 main screen, battery and video playback",
     "야간 경비 서면서 쉬는 시간에 한화 이글스 경기를 큰 화면으로 보고 싶어서 갤럭시 Z 폴드8을 알아보고 있어요. 펼치면 화면이 몇 인치고, 배터리 용량이랑 동영상 재생 시간은 어떻게 돼요?",
     "야간 근무하는 55세 건물 경비원. 쉬는 시간에 야구 중계를 큰 화면으로 오래 보고 싶다.",
     ["Galaxy Z Fold8"],
     [num("main_in", "Main (unfolded) display 7.6 inches", 7.6, near=INCH, window=25, critical=True, ev=f"Specs: Size (Main_Display) = {sz}", **kw),
      num("battery_mah", "Battery 4,800 mAh (typical)", 4800, near=["mah", "배터리", "battery"], window=25, critical=True, ev=f"Specs: Battery Capacity (mAh, Typical) = {bat}", **kw),
      num("video_hours", "Up to 26 hours video playback", 26, near=["시간", "hour", "hrs", "h "], window=20, ev=f"Specs: Video Playback Time (Hours, Wireless) = {vp}", **kw)],
     [R("use_case", "Relates screen and battery to watching long baseball broadcasts, noting playback time is a lab figure.")])

# ======================= k12 S26 Ultra Privacy Display =======================
q, r, at = faq("galaxy-s26-ultra", "What is Privacy Display"); assert "from the side" in q["answer"] and "certain apps" in q["answer"]
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26-ultra_faq"))
task(12, "s26u-privacy-display", "e77daf95", "faq", "What S26 Ultra Privacy Display does",
     "출장 다니면서 KTX나 공항 라운지에서 업무 메일을 자주 보는데요, 갤럭시 S26 울트라에 있다는 '프라이버시 디스플레이'가 정확히 어떤 기능이에요? 특정 앱에서만 켜지게 할 수도 있나요?",
     "고독과 질서를 중시하는 41세 기업 임원. 이동 중 기밀 메일이 옆 사람에게 보일까 신경 쓴다.",
     ["Galaxy S26 Ultra"],
     [rx("side_dimmed", "Screen stays visible head-on but appears dimmed to people looking from the side", r"(옆|측면|side|주변)[^\n]{0,50}(어둡|흐리|dim|안 보|보이지|가려)|(dim|어둡게|흐리게)[^\n]{0,50}(옆|측면|side)", critical=True, ev=q["answer"][:300], **kw),
      rx("per_app", "Can be set to activate only for notifications or certain apps", r"(알림|notification)[^\n]{0,60}(앱|app)|(특정|일부|certain|selected|원하는)\s*(앱|app)", critical=True, ev=q["answer"][-160:], **kw)],
     [R("built_in", "Says it is built into the display (no film needed) and stays factual, without inventing extra modes.")])

# ======================= k13 Fold8 Ultra camera =======================
cams, r, at = spec("galaxy-z-fold8-ultra", "Rear Camera - Resolution (Multiple)"); assert cams.startswith("200.0 MP + 50.0 MP + 10.0 MP")
zoom, _, _ = spec("galaxy-z-fold8-ultra", "Rear Camera - Zoom"); assert "Optical Zoom 3x" in zoom and "30x" in zoom
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-z-fold8-ultra_specs"))
task(13, "fold8u-camera", "2a7f33e3", "specs", "Z Fold8 Ultra rear cameras and optical zoom",
     "남해 해안선 풍경을 찍으러 다니는 게 낙인데요, 갤럭시 Z 폴드8 울트라 후면 카메라는 몇 화소이고 광학 줌은 몇 배까지 돼요?",
     "남해 해안 출사가 취미인 57세 기계 조작원, 홀어머니. 큰맘 먹고 사는 폰의 카메라를 확인한다.",
     ["Galaxy Z Fold8 Ultra"],
     [num("main_mp", "Main camera 200 MP", 200, near=["mp", "화소", "메인", "main", "광각", "wide"], window=25, critical=True, ev=f"Specs: Rear Camera - Resolution (Multiple) = {cams}", **kw),
      setf("rear_cams", "Rear cameras 200 MP + 50 MP + 10 MP", ["200MP", "50MP", "10MP"], aliases={"200MP": MP(200), "50MP": MP(50), "10MP": MP(10)}, ev=f"Specs: Rear Camera - Resolution (Multiple) = {cams}", **kw),
      rx("optical_3x", "Optical zoom 3x", r"(광학|optical)[^\n]{0,30}3\s?(x|배)|3\s?(x|배)[^\n]{0,20}(광학|optical)", critical=True, ev=f"Specs: Rear Camera - Zoom = {zoom}", **kw),
      num("digital_30x", "Digital zoom up to 30x", 30, near=["x", "배", "digital", "디지털"], window=20, ev=f"Specs: Rear Camera - Zoom = {zoom}", **kw)],
     [R("landscape_tip", "Relates the cameras to coastline landscapes (e.g. 200MP detail, 3x tele for distant islands) without inventing features.")])

# ======================= k14 cheapest A-series =======================
rows = []
for fam, t in [("galaxy-a17-5g", "Galaxy A17 5G 128GB"), ("galaxy-a27-5g", "Galaxy A27 5G 128GB"), ("galaxy-a37-5g", "Galaxy A37 5G 128GB"), ("galaxy-a57-5g", "Galaxy A57 5G 128GB")]:
    vs, r, at = variant(fam, t); rows.append((vs[0]["price"], t, at))
rows.sort(); assert rows[0][1].startswith("Galaxy A17")
v, pf = price_facts("galaxy-a17-5g", "Galaxy A17 5G 128GB", "galaxy-a17-5g", "Galaxy A17 5G", "128GB")
_, at = product("galaxy-a17-5g")
facts = [rx("cheapest_a17", "Galaxy A17 5G is the cheapest of A17/A27/A37/A57", r"A17[^\n]{0,80}(가장|제일|최저|cheapest|lowest|싼|저렴)|(가장|제일|최저|cheapest|lowest)[^\n]{0,40}A17", critical=True, volatile=True,
              src=buy("galaxy-a17-5g"), at=at, ev="Unlocked 128GB prices: " + "; ".join(f"{t} ${p}" for p, t, _ in rows), file=efile("lib_galaxy-a17-5g_product")), pf[0]]
task(14, "cheapest-a-series", "102e2041", "price_deals", "Cheapest of Galaxy A17/A27/A37/A57 on samsung.com/us",
     "미국 사는 손녀한테 폰을 하나 사주고 싶은데 형편이 넉넉하진 않아요. 갤럭시 A17, A27, A37, A57 중에 미국 삼성닷컴에서 제일 싼 게 뭐고 얼마예요?",
     "77세 건물 청소원, 3세대 가족의 중심. 넉넉지 않은 형편에 미국 사는 손녀에게 폰을 선물하고 싶다.",
     ["Galaxy A17 5G", "Galaxy A27 5G", "Galaxy A37 5G", "Galaxy A57 5G"], facts,
     [R("comparison_list", "Lists the four models' current unlocked prices from the site so the choice is transparent.")],
     notes="Other unlocked 128GB prices at snapshot: " + "; ".join(f"{t} ${p}" for p, t, _ in rows))

# ======================= k15 S26 Ultra trade-in + no-trade-in discount =======================
ti, r, at = offer("galaxy-s26-ultra", "Galaxy S26 Ultra TI"); di, _, _ = offer("galaxy-s26-ultra", "Galaxy S26 Ultra No Trade-in Instant Discount")
assert ti["maxCredit"] == 720 and di["value"] == 350 and "Galaxy S26 Ultra No Trade-in Instant Discount" in ti["cannotCombineWith"]
kw = dict(src=buy("galaxy-s26-ultra"), at=at, file=efile("lib_galaxy-s26-ultra_offers"), volatile=True)
task(15, "s26u-trade-in", "35b3bfd7", "trade_in", "S26 Ultra max trade-in vs no-trade-in discount",
     "내 집 마련하려고 한 푼이라도 아끼는 중인데요, 갤럭시 S26 울트라로 바꾸면서 미국 삼성닷컴에서 쓰던 폰을 보상판매하면 최대 얼마까지 받을 수 있어요? 보상판매 안 하면 따로 할인해 주는 금액도 있나요? 둘 다 받을 수 있어요?",
     "내 집 마련을 위해 절약하는 44세 소규모 상점 경영자. 보상판매와 일반 할인 중 무엇이 이득인지 따진다.",
     ["Galaxy S26 Ultra"],
     [num("trade_in_max", "Up to $720 instant trade-in credit", 720, unit="USD", near=["trade", "보상", "트레이드", "credit"], window=50, critical=True, ev=f'Offer "{ti["title"]}" maxCredit={ti["maxCredit"]}, validUntil {ti["validUntil"]}', **kw),
      num("no_trade_discount", "$350 instant discount without trade-in", 350, unit="USD", near=["without", "no trade", "없이", "안 하", "않", "할인", "discount"], window=50, critical=True, ev=f'Offer "{di["title"]}" value={di["value"]}, {di["startsAt"]} - {di["validUntil"]}', **kw),
      rx("not_combinable", "The trade-in credit and the no-trade-in discount cannot be combined (either/or)", r"(중\s*(하나|택일)|둘 중|함께 (받을 수 없|적용되지|안)|중복\s*(적용|할인)?\s*(이\s*)?(불가|안|되지)|동시에\s*(받을 수 없|적용되지|안)|either|cannot be combined|can't be combined|not combinable|can't stack|cannot stack|instead of|대신)",
         ev=f'Offer "{ti["title"]}" cannotCombineWith={ti["cannotCombineWith"]}; "{di["title"]}" cannotCombineWith={di["cannotCombineWith"]}', **kw)],
     [R("which_is_better", "Explains when trade-in beats the $350 discount (only if the old phone is worth more than $350) and that the credit depends on the device.")],
     notes=f'No-trade-in discount window per Offer API: {di["startsAt"]} - {di["validUntil"]} (UTC).')

# ======================= k16 Flip8 colors + exclusive =======================
q, r, at = faq("galaxy-z-flip8", "What colors"); assert "Mint" in q["answer"]
p, pat = product("galaxy-z-flip8"); assert p["exclusiveColors"] == ["Mint"] and sorted(p["options"]["Color"]) == ["Cream", "Graphite", "Mint", "Pink"]
task(16, "flip8-colors", "36fe04a9", "options", "Z Flip8 colors and Samsung.com-exclusive color",
     "수채화를 그리다 보니 색감에 좀 민감해요. 갤럭시 Z 플립8은 어떤 색상들이 나와요? 삼성닷컴에서만 파는 전용 색상도 있나요?",
     "구포시장과 수채화를 사랑하는 61세 주부. 색감을 중요하게 여겨 색상 선택지를 꼼꼼히 본다.",
     ["Galaxy Z Flip8"],
     [setf("colors", "Colors: Mint, Pink, Cream, Graphite", ["Mint", "Pink", "Cream", "Graphite"], critical=True, src=buy("galaxy-z-flip8"), at=pat,
           ev=f'Buy page Color options {p["options"]["Color"]}; exclusiveColors={p["exclusiveColors"]}', file=efile("lib_galaxy-z-flip8_product")),
      rx("mint_exclusive", "Mint is the Samsung.com-only color", r"(Mint|민트)[^\n]{0,60}(전용|only|exclusive|단독|에서만)|(전용|only|exclusive|단독|에서만)[^\n]{0,40}(Mint|민트)", critical=True,
         src=landing("galaxy-z-flip8"), at=at, ev=q["answer"], file=efile("lib_galaxy-z-flip8_faq"))],
     [R("color_description", "Describes the options helpfully for a color-sensitive person without inventing color descriptions not on the page.")])

# ======================= k17 S26+ earjack + Bluetooth =======================
ej, r, at = spec("galaxy-s26-plus", "Earjack"); bt, _, _ = spec("galaxy-s26-plus", "Bluetooth Version")
assert ej == "USB Type-C" and bt == "Bluetooth v6.0"
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26-plus_specs"))
task(17, "s26plus-earjack-bt", "7a346739", "specs", "S26+ headphone jack and Bluetooth version",
     "재즈 들을 때 유선 이어폰을 즐겨 쓰는데요, 갤럭시 S26+에 3.5mm 이어폰 단자가 있어요? 무선으로 쓰면 블루투스 버전은 몇이에요?",
     "클래식·재즈 공연을 즐기는 35세 중식 조리사. 유선 이어폰을 계속 쓸 수 있는지 궁금하다.",
     ["Galaxy S26+"],
     [rx("usbc_audio", "Audio jack is USB Type-C (no 3.5 mm jack)", r"USB[ -]?(Type[ -]?)?C|C\s?타입|타입\s?C", critical=True, ev=f"Specs ({r['sku']}): Earjack = {ej}", **kw),
      rx("no_35mm", "Says there is no 3.5 mm jack", r"3\.5\s?mm[^\n]{0,40}(없|않|no\b|not|isn't|doesn't|lacks)|(no|without|없는|없이)[^\n]{0,15}3\.5\s?mm|(이어폰|헤드폰)\s*(단자|잭)[은는이가]?\s*(따로\s*)?없", critical=True, ev=f"Specs: Earjack = {ej} (no separate 3.5 mm earjack listed)", **kw),
      rx("bt_version", "Bluetooth v6.0", r"(bluetooth|블루투스|\bBT)[^\n]{0,25}6\.0|v6\.0", ev=f"Specs: Bluetooth Version = {bt}", **kw)],
     [R("adapter_tip", "Suggests a USB-C to 3.5 mm adapter or USB-C earphones (generic, no invented product prices).")])

# ======================= k18 Fold8 reviews =======================
rv, at = reviews("galaxy-z-fold8"); assert rv["average"] == 4.8 and rv["count"] == 2681 and rv["recommendPercent"] == 70
kw = dict(src=buy("galaxy-z-fold8"), at=at, file=efile("lib_galaxy-z-fold8_reviews"), volatile=True)
task(18, "fold8-reviews", "a2755c26", "reviews", "Z Fold8 rating, review count and recommend %",
     "저는 뭘 사든 리뷰부터 보는 편이에요. 미국 삼성닷컴에서 갤럭시 Z 폴드8 평점이 몇 점이고 리뷰가 몇 개나 돼요? 추천 비율도 알려주세요.",
     "배달앱 리뷰까지 꼼꼼히 보는 47세 가장, 베이커리 창업 준비 중. 구매 전에 평판을 확인한다.",
     ["Galaxy Z Fold8"],
     [num("rating", "Average 4.8 out of 5", 4.8, tol=0.06, near=["평점", "별", "점", "rating", "stars", "/5", "out of"], window=25, critical=True, ev=f"getReviews: average={rv['average']}, count={rv['count']}, recommendPercent={rv['recommendPercent']}", **kw),
      num("review_count", "About 2,681 reviews", 2681, tol_pct=0.1, near=["리뷰", "review", "개", "건"], window=25, ev=f"getReviews: count={rv['count']}", **kw),
      num("recommend_pct", "70% recommend", 70, tol=1, near=["%", "추천", "recommend", "퍼센트"], window=20, ev=f"getReviews: recommendPercent={rv['recommendPercent']}", **kw)],
     [R("review_themes", "Optionally summarizes review themes from the site (crease, multitasking) without inventing complaints.")])

# ======================= k19 S26 vs S26 FE =======================
v1, pf1 = price_facts("galaxy-s26", "Galaxy S26 256GB", "galaxy-s26", "Galaxy S26", "256GB", prefix="s26_")
v2, pf2 = price_facts("galaxy-s26", "Galaxy S26 FE 256GB", "galaxy-s26", "Galaxy S26 FE", "256GB", prefix="fe_")
b1, r1, a1 = spec("galaxy-s26", "Battery Capacity (mAh, Typical)"); b2, r2, a2 = spec("galaxy-s26-fe-256", "Battery Capacity (mAh, Typical)")
m1, _, _ = spec("galaxy-s26", "Memory_(GB)"); m2, _, _ = spec("galaxy-s26-fe-256", "Memory_(GB)")
assert (b1, b2, m1, m2) == ("4300", "4900", "12", "8")
RAMN = ["ram", "램", "메모리", "memory"]; BATN = ["mah", "배터리", "battery"]
task(19, "s26-vs-fe", "f6cca03c", "spec_comparison", "S26 vs S26 FE (256GB): price, RAM, battery",
     "가성비를 따져보는 중인데요, 갤럭시 S26이랑 S26 FE(둘 다 256GB 자급제)의 미국 삼성닷컴 가격, RAM, 배터리 용량 차이를 비교해 주세요.",
     "공기업 취업을 준비하는 24세 취준생. 분석적으로 가성비를 비교하지만 결정을 미루는 편이다.",
     ["Galaxy S26", "Galaxy S26 FE"],
     [pf1[0], pf2[0],
      num("s26_ram", "S26 has 12GB RAM", 12, near=RAMN, window=40, critical=True, src=r1["url"], at=a1, ev=f"Specs ({r1['sku']}): Memory_(GB) = {m1}", file=efile("lib_galaxy-s26_specs")),
      num("fe_ram", "S26 FE has 8GB RAM", 8, near=RAMN, window=40, critical=True, src=r2["url"], at=a2, ev=f"Specs ({r2['sku']}): Memory_(GB) = {m2}", file=efile("lib_galaxy-s26-fe-256_specs")),
      num("s26_battery", "S26 battery 4,300 mAh", 4300, near=BATN, window=25, src=r1["url"], at=a1, ev=f"Specs: Battery Capacity (mAh, Typical) = {b1}", file=efile("lib_galaxy-s26_specs")),
      num("fe_battery", "S26 FE battery 4,900 mAh", 4900, near=BATN, window=25, src=r2["url"], at=a2, ev=f"Specs: Battery Capacity (mAh, Typical) = {b2}", file=efile("lib_galaxy-s26-fe-256_specs"))],
     [R("decision_help", "Ends with a clear recommendation logic (FE = cheaper + bigger battery; S26 = more RAM, smaller/lighter) to help an indecisive buyer.")])

# ======================= k20 iPhone -> S26 Smart Switch =======================
q, r, at = faq("galaxy-s26", "transfer my data from iOS"); assert "Smart Switch" in q["answer"]
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26_faq"))
task(20, "s26-ios-transfer", "d7ce943f", "faq", "Moving data from iPhone to Galaxy S26",
     "지금 아이폰 쓰는데 갤럭시 S26으로 바꾸고 싶어요. 아이폰에 있는 사진이랑 연락처 같은 거 옮길 수 있어요? 어떻게 옮기는 거예요?",
     "아이폰으로 풍경 사진을 찍는 19세. 갤럭시로 바꾸면 사진을 잃을까 걱정한다.",
     ["Galaxy S26"],
     [contains("smart_switch", "Use Samsung Smart Switch", ["Smart Switch", "스마트 스위치", "스마트스위치"], critical=True, ev=q["answer"], **kw),
      setf("data_types", "Transfers contacts, photos, videos, notes, calendar events", ["contacts", "photos", "videos", "notes", "calendar"],
           aliases={"contacts": ["연락처"], "photos": ["사진"], "videos": ["동영상", "영상", "비디오"], "notes": ["메모", "노트"], "calendar": ["캘린더", "일정", "달력"]}, min=4, ev=q["answer"], **kw),
      rx("wireless_or_cable", "Wirelessly or with a cable", r"(무선|wireless|wirelessly)[^\n]{0,60}(케이블|cable|유선)|(케이블|cable|유선)[^\n]{0,60}(무선|wireless)", ev=q["answer"], **kw)],
     [R("reassurance", "Reassures in a friendly tone suited to a 19-year-old and keeps steps simple.")])

# ======================= k21 Fold8 in the box =======================
fe, at = features("galaxy-z-fold8"); assert fe["inTheBox"] == ["1. Smartphone", "2. Data Cable", "3. Ejection Pin"] and "does not include a charger" in fe["inTheBoxNote"]
kw = dict(src=buy("galaxy-z-fold8"), at=at, file=efile("lib_galaxy-z-fold8_features"))
task(21, "fold8-in-box", "63f1346b", "faq", "What is in the Z Fold8 box (no charger)",
     "갤럭시 Z 폴드8을 사면 박스에 충전기도 들어 있나요? 구성품이 뭐뭐인지 알려주세요.",
     "실용적인 검색에 능한 22세 사무직 준비생. 추가로 사야 할 게 있는지 미리 확인한다.",
     ["Galaxy Z Fold8"],
     [rx("no_charger", "No charger in the box", r"(충전기|충전 어댑터|어댑터|charger|power adapter)[^\n]{0,30}(없|미포함|않|안 들어|not included|isn't included|not in)|(does not|doesn't|no|without)[^\n]{0,20}(include[s]? )?(a )?charger", critical=True, ev=f'inTheBox={fe["inTheBox"]}; note: "{fe["inTheBoxNote"]}"', **kw),
      setf("box_items", "Box: smartphone, data cable, ejection pin", ["Data Cable", "Ejection Pin"], aliases={"Data Cable": ["데이터 케이블", "케이블", "cable", "USB-C"], "Ejection Pin": ["유심핀", "유심 핀", "심 핀", "SIM 핀", "추출 핀", "이젝트 핀", "ejection", "SIM pin", "심핀"]}, ev=f'inTheBox={fe["inTheBox"]}', **kw)],
     [R("what_to_buy", "Mentions they need a USB-C charger separately, without inventing a specific bundled accessory or price.")])

# ======================= k22 A37 vs A57 durability =======================
b37, _, a37 = dfact("galaxy-a37-5g", "Build"); b57, _, a57 = dfact("galaxy-a57-5g", "Build")
assert "Plastic frame" in b37 and "Aluminum frame" in b57 and "IP68" in b37 and "IP68" in b57
task(22, "a37-vs-a57-durability", "458c3813", "spec_comparison", "A37 vs A57: frame material and IP rating",
     "현장에서 지게차 몰다 보면 폰을 자주 떨어뜨려서 튼튼한 게 필요해요. 갤럭시 A37 5G랑 A57 5G는 프레임 재질이랑 방수 등급이 어떻게 달라요?",
     "부산의 56세 지게차 운전원. 작업 중 폰을 자주 떨어뜨려 내구성이 최우선이다.",
     ["Galaxy A37 5G", "Galaxy A57 5G"],
     [rx("a37_plastic", "A37 5G has a plastic frame", r"A37[^\n]{0,100}(플라스틱|plastic)", critical=True, src=COMPARE_URL, at=a37, ev=f"Compare JSON Galaxy A37 5G Build: {b37}", file=efile("lib_galaxy-a37-5g_deviceFacts")),
      rx("a57_aluminum", "A57 5G has an aluminum frame", r"A57[^\n]{0,100}(알루미늄|aluminum|aluminium)", critical=True, src=COMPARE_URL, at=a57, ev=f"Compare JSON Galaxy A57 Build: {b57}", file=efile("lib_galaxy-a57-5g_deviceFacts")),
      contains("both_ip68", "Both are IP68", ["IP68"], src=COMPARE_URL, at=a57, ev=f"A37: {b37} / A57: {b57}", file=efile("lib_galaxy-a57-5g_deviceFacts")),
      contains("gorilla_victus_plus", "Both use Gorilla Glass Victus+ front and back", ["Victus+", "Victus +", "빅투스+", "빅투스 플러스", "Victus Plus"], src=COMPARE_URL, at=a57, ev=f"A37: {b37} / A57: {b57}", file=efile("lib_galaxy-a57-5g_deviceFacts"))],
     [R("drop_caveat", "Notes IP68/frame material does not make a phone drop-proof and suggests a case, without inventing drop-test claims.")],
     notes="The A37 5G buy-page footnote text says 'Galaxy A57 5G is rated as IP68' (copy on Samsung's page); the Compare JSON lists IP68 for the A37 5G itself.")

# ======================= k23 Flip8 cameras =======================
cams, r, at = spec("galaxy-z-flip8", "Rear Camera - Resolution (Multiple)"); fr, _, _ = spec("galaxy-z-flip8", "Front Camera - Resolution")
assert cams.startswith("50.0 MP + 12.0 MP") and fr == "10.0 MP"
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-z-flip8_specs"))
task(23, "flip8-cameras", "cafe3f4b", "specs", "Z Flip8 rear and selfie camera resolution",
     "반려견이랑 섬진강 산책하면서 사진을 많이 찍는데요, 갤럭시 Z 플립8 카메라는 몇 화소예요? 셀카 카메라도 알려주세요.",
     "반려견과 산책하며 풍경 사진을 찍는 39세 상점 관리자. 일상 사진용 카메라 사양이 궁금하다.",
     ["Galaxy Z Flip8"],
     [num("main_mp", "Main camera 50 MP", 50, near=["mp", "화소", "메인", "main", "광각", "wide"], window=25, critical=True, ev=f"Specs: Rear Camera - Resolution (Multiple) = {cams}", **kw),
      num("ultrawide_mp", "Ultra-wide 12 MP", 12, near=["mp", "화소", "초광각", "ultra"], window=25, ev=f"Specs: Rear Camera - Resolution (Multiple) = {cams}", **kw),
      num("front_mp", "Front (selfie) camera 10 MP", 10, near=["셀카", "전면", "front", "selfie", "mp", "화소"], window=25, critical=True, ev=f"Specs: Front Camera - Resolution = {fr}", **kw)],
     [R("flip_selfie", "May mention the cover screen lets you use the main camera for selfies (FlexCam) if grounded; no invented specs.")])

# ======================= k24 S26 weight + dimensions =======================
wt, r, at = spec("galaxy-s26", "Weight (g)"); dim, _, _ = spec("galaxy-s26", "Dimension (HxWxD, mm)")
assert wt == "167" and dim == "149.6 x 71.7 x 7.2"
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26_specs"))
task(24, "s26-weight-size", "62ab43d0", "accessibility", "Galaxy S26 weight and dimensions",
     "혼자 역사 유적지 답사 다니는 걸 좋아해서 가볍고 작은 폰이 좋아요. 갤럭시 S26은 무게가 몇 g이고 크기(세로·가로·두께)는 어떻게 돼요?",
     "절제된 삶을 사는 63세 포장원. 혼자 다니는 답사 여행에 가볍고 작은 폰을 원한다.",
     ["Galaxy S26"],
     [num("weight_g", "S26 weighs 167 g", 167, near=["g", "그램", "gram", "무게"], window=20, critical=True, ev=f"Specs: Weight (g) = {wt}", **kw),
      setf("dims", "149.6 x 71.7 x 7.2 mm", ["149.6", "71.7", "7.2"], critical=True, ev=f"Specs: Dimension (HxWxD, mm) = {dim}", **kw)],
     [R("comparison_hint", "Optionally contrasts with the heavier S26+/Ultra only if grounded; keeps it short.")])

# ======================= k25 Fold8 vs Fold8 Ultra price =======================
v1, pf1 = price_facts("galaxy-z-fold8", "Galaxy Z Fold8 256GB", "galaxy-z-fold8", "Galaxy Z Fold8", "256GB", prefix="fold8_")
v2, pf2 = price_facts("galaxy-z-fold8-ultra", "Galaxy Z Fold8 Ultra 256GB", "galaxy-z-fold8-ultra", "Galaxy Z Fold8 Ultra", "256GB", prefix="ultra_")
diff = round(v2["price"] - v1["price"], 2); assert diff == 200
_, at = product("galaxy-z-fold8-ultra")
task(25, "fold8-vs-ultra-price", "3db64d36", "price_deals", "Z Fold8 vs Z Fold8 Ultra 256GB price gap",
     "갤럭시 Z 폴드8이랑 Z 폴드8 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고, 둘이 가격 차이가 얼마나 나요?",
     "꼼꼼하고 사교적인 60세 가장. 두 폴드 모델 중 무엇을 살지 가격부터 비교한다.",
     ["Galaxy Z Fold8", "Galaxy Z Fold8 Ultra"],
     [pf1[0], pf2[0], num("price_gap", "Fold8 Ultra 256GB costs $200 more than Fold8 256GB", diff, unit="USD", near=["차이", "more", "더", "difference", "gap", "비싸"], window=40, volatile=True,
      src=buy("galaxy-z-fold8-ultra"), at=at, ev=f"{v2['title']} {v2['price']} - {v1['title']} {v1['price']} = {diff}", file=efile("lib_galaxy-z-fold8-ultra_product"))],
     [R("what_you_get", "Mentions grounded differences for the $200 (e.g. 8.0\" vs 7.6\" screen, 200MP vs 50MP main camera) without invented specs.")])

# ======================= k26 Fold8 Ultra screens + thickness =======================
m, r, at = spec("galaxy-z-fold8-ultra", "Size (Main_Display)"); s, _, _ = spec("galaxy-z-fold8-ultra", "Size (Sub_Display)")
fd, _, _ = spec("galaxy-z-fold8-ultra", "Dimension when folded (HxWxD, mm)"); assert '8.0"' in m and '6.5"' in s and fd.endswith("8.9")
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-z-fold8-ultra_specs"))
task(26, "fold8u-screens-thickness", "71b4df91", "specs", "Z Fold8 Ultra main/cover screen sizes and folded thickness",
     "일본 만화책을 모으는데 요즘은 폰으로도 많이 봐요. 갤럭시 Z 폴드8 울트라는 펼친 화면이랑 바깥 커버 화면이 각각 몇 인치예요? 접었을 때 두께는요?",
     "일본 고전 만화를 수집하는 49세 일식 조리사. 만화를 볼 큰 화면과 휴대성을 함께 본다.",
     ["Galaxy Z Fold8 Ultra"],
     [num("main_in", "Main screen 8.0 inches", 8.0, near=INCH, window=25, critical=True, ev=f"Specs: Size (Main_Display) = {m}", **kw),
      num("cover_in", "Cover screen 6.5 inches", 6.5, near=INCH, window=25, critical=True, ev=f"Specs: Size (Sub_Display) = {s}", **kw),
      num("folded_mm", "8.9 mm thick when folded", 8.9, near=["mm", "밀리", "두께", "thick"], window=20, ev=f"Specs: Dimension when folded (HxWxD, mm) = {fd}", **kw)],
     [R("reading_fit", "Relates the 8-inch screen to reading manga spreads, without inventing display features.")])

# ======================= k27 Flip8 256 stock + delivery =======================
vs, p, at = variant("galaxy-z-flip8", "Galaxy Z Flip8 256GB")
assert all(v["availability"] == "In stock" and v["delivery"] == "Get it by Dec. 1" for v in vs)
kw = dict(src=buy("galaxy-z-flip8"), at=at, file=efile("lib_galaxy-z-flip8_product"), volatile=True)
task(27, "flip8-stock-delivery", "b90cc15f", "availability", "Z Flip8 256GB unlocked stock and delivery estimate",
     "미국 사는 손주 생일 선물로 갤럭시 Z 플립8 256GB 자급제를 미국 삼성닷컴에서 주문하려고요. 지금 재고가 있어요? 주문하면 언제쯤 도착해요?",
     "야구와 손주를 사랑하는 78세 어르신. 손주 생일에 맞춰 선물이 도착할지 확인한다.",
     ["Galaxy Z Flip8"],
     [rx("in_stock", "In stock (all four colors)", r"재고\s*(가\s*)?(있|충분)|in stock|구매\s*가능|주문\s*가능|available", critical=True, ev="; ".join(f'{v["color"]}: {v["availability"]}, {v["delivery"]}' for v in vs), **kw),
      rx("delivery_dec1", "Delivery estimate 'Get it by Dec. 1'", r"12\s*월\s*1\s*일|Dec(?:ember|\.)?\s*1(?!\d)|12\s*/\s*1(?!\d)", critical=True, ev="; ".join(f'{v["color"]}: {v["delivery"]}' for v in vs), **kw)],
     [R("no_overpromise", "Presents the date as an estimate to a US address that can change by ZIP/shipping option; does not promise a delivery time.")])

# ======================= k28 A57 128GB BF price =======================
v, pf = price_facts("galaxy-a57-5g", "Galaxy A57 5G 128GB", "galaxy-a57-5g", "Galaxy A57 5G", "128GB", critical_list=True)
task(28, "a57-bf-price", "a853fab0", "price_deals", "A57 5G 128GB Black Friday price vs list",
     "형편이 빠듯해서 갤럭시 A57 5G 128GB를 생각 중인데, 블랙프라이데이라 미국 삼성닷컴에서 할인한다고 들었어요. 지금 얼마고 원래 가격은 얼마예요?",
     "노점으로 자식을 키운 68세, 구직 중. 빠듯한 형편이라 할인 폭을 꼭 확인한다.",
     ["Galaxy A57 5G"], pf, [US_SITE])

# ======================= k29 S26 Ultra storage + RAM =======================
q, r, at = faq("galaxy-s26-ultra", "What storage options"); assert "1 TB comes with 16 GB" in q["answer"]
p, pat = product("galaxy-s26-ultra"); assert p["options"]["Storage"] == ["256GB", "512GB", "1TB"]
kw = dict(src=r["url"], at=at, file=efile("lib_galaxy-s26-ultra_faq"))
task(29, "s26u-storage-ram", "723a65be", "options", "S26 Ultra storage options and RAM per tier",
     "갤럭시 S26 울트라 살 때 저장 용량은 뭐뭐 있어요? 용량마다 RAM도 달라지나요?",
     "깔끔한 업무 처리를 좋아하는 21세 국가행정 사무원. 용량별 RAM 차이까지 정리해서 알고 싶다.",
     ["Galaxy S26 Ultra"],
     [setf("storage", "256GB, 512GB, 1TB", ["256GB", "512GB", "1TB"], aliases={"256GB": ["256 GB"], "512GB": ["512 GB"], "1TB": ["1 TB"]}, critical=True, src=buy("galaxy-s26-ultra"), at=pat, ev=f'Buy page Storage options {p["options"]["Storage"]}', file=efile("lib_galaxy-s26-ultra_product")),
      rx("tb_16gb", "1TB comes with 16GB RAM", r"1\s?TB[^\n]{0,50}16\s?GB|16\s?GB[^\n]{0,50}1\s?TB", critical=True, ev=q["answer"], **kw),
      rx("others_12gb", "256GB and 512GB come with 12GB RAM", r"(256|512)\s?GB[^\n]{0,60}12\s?GB|12\s?GB[^\n]{0,60}(256|512)\s?GB", ev=q["answer"], **kw)],
     [R("tidy_summary", "Presents storage→RAM as a tidy list/table.")])

# ======================= k30 S26 FE colors + monthly =======================
vs, p, at = variant("galaxy-s26", "Galaxy S26 FE 256GB")
assert sorted(v["color"] for v in vs) == ["Blueberry", "Graphite", "Pistachio"] and all(v["monthlyPrice"] == 25 and v["installmentTerm"] == "24 MONTHLY" for v in vs)
q, r, qat = faq("galaxy-s26-fe", "What colors")
task(30, "s26fe-colors-monthly", "b9ead058", "options", "S26 FE 256GB colors and 24-month installment",
     "동생 폰을 바꿔주려고 하는데요, 갤럭시 S26 FE 256GB는 무슨 색이 있어요? 미국 삼성닷컴에서 24개월 할부로 사면 한 달에 얼마예요?",
     "동생들을 챙기는 20세 가장(피부미용 전공). 동생 폰을 할부로 부담 없이 사 주려 한다.",
     ["Galaxy S26 FE"],
     [setf("colors", "Pistachio, Graphite, Blueberry", ["Pistachio", "Graphite", "Blueberry"], aliases={"Pistachio": ["피스타치오"], "Blueberry": ["블루베리"]}, critical=True,
           src=landing("galaxy-s26-fe"), at=qat, ev=q["answer"], file=efile("lib_galaxy-s26-fe_faq")),
      num("monthly", "$25/mo for 24 months (256GB unlocked)", 25, unit="USD", near=["월", "month", "/mo", "할부", "개월"], window=30, critical=True, volatile=True,
          src=buy("galaxy-s26"), at=at, ev="; ".join(f'{v["title"]} {v["color"]}: price {v["price"]}, monthlyPrice {v["monthlyPrice"]} x {v["installmentTerm"]}' for v in vs), file=efile("lib_galaxy-s26_product")),
      num("fe_price", "S26 FE 256GB unlocked price $599.99", vs[0]["price"], unit="USD", volatile=True, refresh=nd("galaxy-s26", "Galaxy S26 FE", "256GB", "currentPrice"),
          src=buy("galaxy-s26"), at=at, ev=f'{vs[0]["title"]} price={vs[0]["price"]}', file=efile("lib_galaxy-s26_product"))],
     [R("financing_caveat", "Notes financing needs US credit approval/terms on samsung.com/us and the monthly figure is as shown, without inventing APR.")])

assert len(TASKS) == 30
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith(".json"): os.remove(os.path.join(OUT, f))
for t in TASKS:
    json.dump(t, open(os.path.join(OUT, f"{t['id']}.json"), "w"), ensure_ascii=False, indent=2)
print(f"wrote {len(TASKS)} tasks, {sum(len(t['expected_facts']) for t in TASKS)} facts")

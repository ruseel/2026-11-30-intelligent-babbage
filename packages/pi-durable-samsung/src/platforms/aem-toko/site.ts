/**
 * An AEM storefront that sells through Toko Commerce (SAP Hybris). The values come from the buy page's hidden inputs:
 * `siteCode`, the Toko host the buying tool calls (COMMONMETADATA.hyblisStoreDomain) and, on GPV trade-in sites,
 * `gpvStoreDomain` with `countryIsoCode` (see `tradeIn`).
 */
import { tokoBase } from "./toko.ts";
import { skuDevicesBase } from "./exchange-api.ts";

/**
 * Whether the storefront has a trade-in quote tool, as a discriminated union so the absence is explicit: a market
 * declares `none` with the checked reason instead of omitting a field, so "checked and absent" cannot be confused
 * with "not checked yet" and a market that forgets the declaration fails to compile (`tradeIn` is required and
 * `AEM_TOKO_SITES` is `as const satisfies Record<string, AemTokoSite>`). The union is open to other capabilities
 * later (e.g. whether an online store exists at all); only trade-in is modelled now.
 * `exchange-api`: the `/v1/exchange/` sku-devices price map (`country` is countryIsoCode lower-cased).
 * `none`: no public GET endpoint quotes a device; `reason` records the check (the newHybrisGpvTradein list and the
 * GPV 404s).
 */
export type TradeInSupport =
  | { readonly kind: "none"; readonly reason: string }
  | { readonly kind: "exchange-api"; readonly origin: string; readonly country: string };
/** An ExchangeAPI trade-in site's support, narrowed from TradeInSupport. */
export type ExchangeTradeInSupport = Extract<TradeInSupport, { kind: "exchange-api" }>;

export type AemTokoSite = {
  siteCode: string;
  /** Root of the AEM pages (sitemaps, home page, /buy/ pages). JP, CA, DE and UK pages live under /jp/, /ca/, /de/ and /uk/; CN pages have no site prefix. */
  pageRoot: string;
  /** Toko Commerce origin. JP, CA, DE and UK: api.shop.samsung.com; CN: newBcStoreDomain. */
  tokoOrigin: string;
  /**
   * The Toko store code, when it differs from the AEM `siteCode`: the shared North Africa AEM site is `n_africa`
   * but its Toko store is Morocco's (`ma`) — `…/v2/n_africa/products` is a 503 DNS failure while `…/v2/ma/products`
   * answers 200. Every other market leaves it unset and uses `siteCode`.
   */
  tokoSiteCode?: string;
  /** Trade-in quote support: GPV on the sites in the page's newHybrisGpvTradein list, `none` (with the checked reason) everywhere else. Required, so every market declares it. */
  tradeIn: TradeInSupport;
  /** Child sitemaps to read besides b2c-sitemap and im-sitemap, relative to pageRoot. CA, DE and UK list their family /buy/ pages only in top_sitemap.xml. */
  extraSitemaps?: readonly string[];
};

/**
 * Checked by GET on 2026-12-11: Toko products/stockinfo answer on both hosts; sku-devices answers for jpn/jp (gbr/jp is a 404).
 * CA, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ca; ca is not in the buying tool's
 * newHybrisGpvTradein list and sku-devices for can/ca is a 404 (TradeInDeviceNotFound). CA trade-in values only come
 * from servicesv2, which robots.txt disallows, so CA has no exchange entry.
 * CA_FR, checked 2026-12-13: the French mirror of the same Canadian store as /ca/ (samsung.com/ca_fr/, lang fr-CA,
 * siteCode ca_fr), not a separate store: the same model codes (all ...XAC), the same CAD prices and the same Toko
 * data — Toko products/stockinfo answer on api.shop.samsung.com/…/v2/ca_fr identically to …/v2/ca for the same codes
 * (Flip8 Menthe 256 GB 1,549.99 CAD, S26 256 GB 1,399.99 CAD, A57 Navy 128 GB 779.99 CAD, A17 Black 128 GB 379.99 CAD;
 * only formattedValue and service names are localised), so no tokoSiteCode override is needed. Toko taxInfos are
 * empty (prices are CAD before sales tax; tax depends on the province). ca_fr is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); GPV sku-devices can/ca_fr and gbr/ca_fr are 404s (StorePromoDetailsNotFound). The buy
 * pages only carry headline maxima ("Éco. jusqu’à 738 $ sur le Galaxy Z Flip8", "Éco. jusqu’à 888$ sur le Galaxy
 * S26+ (512 Go)", "Éco. jusqu’à 1 153.00 $ sur le Galaxy S26 Ultra") in the trade-in service, so ca_fr has no
 * exchange entry. The Flip8 / S26 / S26 Ultra / Fold8 / Fold8 Ultra family buy pages are listed only in
 * top_sitemap.xml; the A57 and A17 have no family buy page (404) and their per-SKU pages are listed in
 * im-sitemap.xml; the S26 FE is an OPT-015 model option of the galaxy-s26 page. Option axes are Appareil/Stockage/
 * Couleur (storage written "256 GB", not Go); colour names are French. Akamai intermittently 403s individual ca_fr
 * URLs (home, Fold8 buy page, A57/A17/Flip9 buy pages); a retry with a browser User-Agent answers 200.
 * DE, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/de; de is not in the newHybrisGpvTradein list;
 * sku-devices deu/de is a 404 (TradeInDeviceNotFound) and gbr/de a 404 (StorePromoDetailsNotFound). DE trade-in values only
 * come from servicesv2, so DE has no exchange entry.
 * FR, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/fr; fr is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices fra/fr is a 404 (TradeInDeviceNotFound) and gbr/fr a 404 (StorePromoDetailsNotFound).
 * FR trade-in values only come from servicesv2, so FR has no exchange entry. Toko taxInfos carry fr-vat-tax 20.
 * IL, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/il; il is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices isr/il is a 404 and gbr/il a 404 (StorePromoDetailsNotFound). IL trade-in values
 * only come from servicesv2, so IL has no exchange entry. Toko taxInfos carry il-vat-tax 18. The A57 buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) exists and is listed in im-sitemap.xml; the A17 5G has no family buy page and
 * no online price (per-SKU pages carry a schema.org Product with no offer, Toko lists no SM-A175F code). Akamai
 * intermittently 403s individual IL URLs (the A57 buy page); a retry answers 200.
 * IN, checked 2026-12-12: the buy pages' Toko host is the CDN p1-smi-api-cdn.shop.samsung.com (hidden input newBcStoreDomain;
 * api.shop.samsung.com/…/v2/in is a 403). products/stockinfo answer 200 there, in full, for the S26, A17 and A57 codes
 * (price, promotionPrice, stock, taxInfos in-gst-tax 18). The Galaxy Z Flip8 is the exception: its BC_GROUP carries no
 * price at all, and Toko answers skeleton entries (no code, price or stock) for all eight of its variant SKUs, while its
 * base code SM-F776B answers outOfStock with no price — so no per-SKU Flip8 price is obtainable from the store. in is
 * not in the newHybrisGpvTradein list; sku-devices ind/in is a 404 (TradeInDeviceNotFound) and gbr/in a 404
 * (StorePromoDetailsNotFound). IN trade-in values only come from servicesv2, so IN has no exchange entry.
 * IT, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/it; it is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices ita/it is a 404 (TradeInDeviceNotFound) and gbr/it a 404 (StorePromoDetailsNotFound).
 * IT trade-in values only come from servicesv2, so IT has no exchange entry. Toko taxInfos carry it-vat-tax 22.
 * The IT b2c-sitemap.xml answered 403 to a bare curl without a browser User-Agent on 2026-12-12; with one it answers 200.
 * TH, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/th (the buy pages' newBcStoreDomain is
 * shop.samsung.com, like SA; p1-smi-api-cdn.shop.samsung.com/…/v2/th is a 400 InvalidResourceError). th is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices tha/th and gbr/th are 404s (Resource not found).
 * TH trade-in values only come from servicesv2, so TH has no exchange entry. Toko taxInfos carry th-vat-tax 7. The
 * site's default language is Thai (th-TH). The Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml;
 * the A57 family buy page (/smartphones/galaxy-a57/buy/) is in im-sitemap.xml and carries prices (unlike ID); A17 has
 * no family buy page (404) and its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms.
 * Akamai intermittently 403s individual TH URLs (the home page to a bare curl); a retry with a browser User-Agent answers 200.
 * KZ, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/kz (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; bcNewHyvStoreDomain is the p1-smn3 CDN host, which answers Toko identically, while
 * p1-smi-api-cdn.shop.samsung.com/…/v2/kz is a 400 InvalidResourceError). The AEM siteCode in the page JSON is kz_ru
 * but the Toko store code is kz: /v2/kz_ru/products answers identically to /v2/kz/products, and GPV names Store_id: kz,
 * so the site entry uses siteCode "kz" with pageRoot /kz_ru/. kz is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices kaz/kz is a 404 (TradeInDeviceNotFound) and gbr/kz a 404
 * (StorePromoDetailsNotFound). KZ trade-in values only come from servicesv2, so KZ has no exchange entry. Toko taxInfos
 * carry kz-vat-tax 16. The site's default language is Russian (ru-KZ; the Kazakh mirror lives at /kz_kz/ and carries
 * identical data, so the service does not use it). The Flip8 / S26 / S26 Ultra family buy pages are only in
 * top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml under the
 * galaxy-a series. The Flip8 has no online price anywhere (BC_GROUP carries no price for any of its 8 SKUs; Toko
 * answers skeleton entries for all 8). The S26 FE per-SKU pages carry no schema.org Product at all. Akamai
 * intermittently 403s individual KZ URLs (an A57 per-SKU page, an S26 FE per-SKU page); a retry answers 200.
 * HR, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/hr (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/…/v2/hr is a 400). hr is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices hrv/hr and gbr/hr are 404s (Resource not found). HR trade-in values only
 * come from servicesv2, so HR has no exchange entry. Toko taxInfos carry hr-vat-tax 25. The site's default language
 * is Croatian (hr-HR). The Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml; the A57 family buy
 * page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml under the galaxy-a series. There is no
 * promotion price anywhere: BC_GROUP promotionPrice equals the list price and Toko carries no promotionPrice field,
 * and no checked SKU carries a lowestInstallmentAmount. Pricing is partial: Flip8 Ružičasta, S26 512 GB, S26+
 * Cobalt Violet / Sky Blue 256 GB and all 512 GB, S26 FE except Grafitna 128 GB / Borovnica, Grafitna and Pistacija
 * 256 GB / Grafitna 512 GB, S26 Ultra except Black 256 GB and Black 1 TB, and A57 Lilac 256 GB and all 512 GB have
 * no page price and no Toko entry (codeless entries, not ARCHIVED). The A57 Navy 128 GB is the one priced SKU with
 * no Toko entry (page 579 €, live undefined). The A17 (both 5G SM-A176B and LTE SM-A175F) has no family buy page
 * and its per-SKU pages embed no schema.org offer, so it has no online price at all. The S26 Ultra groupName is
 * GR_M3, shared with Greece. Akamai intermittently 403s individual HR URLs (a Toko batch, a per-SKU page); a retry
 * answers 200.
 * UA, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ua (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/…/v2/ua is a 400 InvalidResourceError). The AEM siteCode and the
 * Toko store code are both ua. ua is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices ukr/ua
 * and gbr/ua are 404s (StorePromoDetailsNotFound). UA trade-in values only come from servicesv2, so UA has no exchange
 * entry. Toko taxInfos carry ua-vat-tax 20. The site's default language is Ukrainian (uk-UA). The Flip8 / S26 / S26 Ultra
 * family buy pages are only in top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in
 * im-sitemap.xml under the galaxy-a series. The Flip8 is not sold online: its /buy/ page is a 404 (three tries; top_sitemap
 * still lists it), its family page carries no buy link, there are no Flip8 phone per-SKU pages in im-sitemap.xml, and Toko
 * answers skeleton entries for its variant codes. The Flip7 /buy/ is a 404 too and Fold7's /buy/ 301-redirects to Fold8.
 * The Flip9 is not sold: its /buy/ is a 404 and it appears in no sitemap. The A17 has no family buy page (404) but its
 * per-SKU pages DO carry a schema.org Product with an offer (9,899 ₴ Black 128 GB, 16,199 ₴ Gray 256 GB, both outOfStock;
 * Toko lists both PURCHASABLE). The S26 FE per-SKU pages also carry a Product with an offer (the promotion price). Akamai
 * intermittently 403s individual UA URLs (sitemap.xml, an A57 per-SKU page, an A17 per-SKU page, the A57 buy page, the
 * Flip8 family page); a retry answers 200 (Flip7's 403 flaked into a 404).
 * SI, checked 2026-12-13: products/stockinfo answer on api.shop.samsung.com/…/v2/si (the buy pages' bcNewHyvStoreDomain is
 * api.shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/…/v2/si is a 400 InvalidResourceError). si is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices svn/si is a 404 (Resource not found) and gbr/si a 404
 * (StorePromoDetailsNotFound). SI trade-in values only come from servicesv2, so SI has no exchange entry. Toko taxInfos
 * carry si-vat-tax 22 on every priced SKU found, and no SI SKU carries a promotion price (promotionPriceDisplay on the
 * buy pages equals the list price). The default language is Slovenian (sl-SI); there is no other mirror. The S26 / S26
 * Ultra / Flip8 / Fold8 / Fold8 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 and S26 FE per-SKU
 * pages; A17 5G/4G has no family buy page (404, per-SKU pages only, schema.org Product with sku but no offer, Toko
 * codeless for all 10 codes) and the S26 FE has none either (sold as an OPT-015 option of the galaxy-s26 page and through
 * per-SKU product pages whose offer price is the list price, 899 € inStock for 256 GB). S26/S26+ 512 GB, S26 Ultra 512 GB
 * and most 1 TB colours, Flip8 Pink, Fold8 Lavender 512 GB, Fold8 Ultra Cream 256 GB / 512 GB / Black 1 TB, A57 Violet
 * 256 GB|8 GB and all A57 512 GB|12 GB have no page price and Toko carries no entry for them at all (a codeless entry,
 * not ARCHIVED), so a "no online price" fact must be framed as "no price on the buy page". The Flip9 is not sold in
 * Slovenia at all (landing and buy pages are 404s, no sitemap entry). One A57 per-SKU fetch 403'd once (Akamai flake);
 * a retry answered 200. * AU, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/au; au is not in the newHybrisGpvTradein list
 * BG, checked 2026-12-13: products/stockinfo answer on api.shop.samsung.com/…/v2/bg (the buy pages' newBcStoreDomain is
 * https://p1-smn3-api-cdn.shop.samsung.com, which answers Toko identically, while p1-smi-api-cdn.shop.samsung.com/…/v2/bg
 * is a 403). The AEM siteCode and the Toko store code are both bg. bg is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices bgr/bg is a 404 (UnknownResourceError) and gbr/bg a 404
 * (StorePromoDetailsNotFound). Toko taxInfos carry bg-vat-tax 20. The site's default language is Bulgarian (bg-BG).
 * The Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml under the galaxy-a series. The Flip8 Mint 256 GB
 * has no page price and no Toko entry; every other Flip8 SKU is priced. The S26 FE has no family buy page (404) and
 * is sold as an OPT-015 model option of the galaxy-s26 page; its per-SKU pages carry a schema.org Product with an
 * Offer. A17 has no family buy page (404) and is sold only through per-SKU pages; the 256 GB Black page has a
 * schema.org Product with a sku but no offers, and Toko has no entry for it. Akamai intermittently 403s individual
 * BG URLs (the S26/S26 Ultra buy pages, an A17 per-SKU page, one Toko chunk); a retry answers 200.
 * (uk, ie, jp, be, be_fr, nl); sku-devices aus/au is a 404 (TradeInDeviceNotFound) and gbr/au a 404
 * (StorePromoDetailsNotFound). AU trade-in values only come from servicesv2, so AU has no exchange entry. Toko taxInfos
 * carry au-gst-tax 10. The AU im-sitemap lists the A57 family buy page (/smartphones/galaxy-a57/buy/, not under the
 * galaxy-a series) and the A17 per-SKU pages, but the Flip8 / S26 / S26 Ultra family buy pages are only in
 * top_sitemap.xml. Akamai intermittently 403s individual AU URLs (sitemap.xml, an A17 /buy/ page); a retry answers 200.
 * ES, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/es; es is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices esp/es is a 404 (TradeInDeviceNotFound) and gbr/es a 404 (Resource not found).
 * ES trade-in values only come from servicesv2, so ES has no exchange entry. Toko taxInfos carry es-vat-tax 21.
 * The ES buy pages answered 403 to a bare curl now and then on 2026-12-12 (bot protection); with a browser User-Agent and a
 * retry they answer 200.
 * MX, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/mx; mx is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices mex/mx is a 404 (TradeInDeviceNotFound) and gbr/mx a 404 (StorePromoDetailsNotFound).
 * MX trade-in values only come from servicesv2, so MX has no exchange entry. Toko taxInfos carry mx-vat-tax 16. The MX
 * sitemap.xml and some buy pages answer 403 to a bare curl without a browser User-Agent (Akamai); with one they answer 200,
 * though occasional 403s still occur and need a retry. There is no galaxy-a57-5g family buy page in Mexico (404); the A57
 * and A17 are sold from per-SKU pages only, whose schema.org Product has a sku but no offer.
 * UK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/uk; uk IS in the buying tool's
 * newHybrisGpvTradein list (["uk", "ie", "jp", "be", "be_fr", "nl"], countryIsoCode GBR) and sku-devices for gbr/uk answers
 * (359 devices for SM-F776BZKGEUB, GBP). UK discount_range is {min, max}, not JP's {recycle, fair, good, upto}, and
 * exchange_discount is {min, max} too; see exchange-api.ts.
 * SG, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/sg; the p1-smi CDN host answers 400.
 * sg is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices sgp/sg and gbr/sg are 404s
 * (Resource not found). SG trade-in values only come from servicesv2, so SG has no exchange entry. Toko taxInfos carry
 * sg-gst-tax-9. The A57 buy page (/smartphones/galaxy-a57/buy/) is listed in im-sitemap.xml, like AU; the Flip8 / S26 /
 * S26 Ultra family buy pages are in top_sitemap.xml. The home page answers 200 to a Windows UA (a Linux UA once got a
 * 403); the sitemap.xml chain is b2c-sitemap.xml (im, assorted, vd, memory, da) + top_sitemap.xml + business + support.
 * TR, checked 2026-12-12: products/stockinfo answer on the p1-smi CDN host (the buy pages' newBcStoreDomain;
 * api.shop.samsung.com/…/v2/tr answers too, but the store declares the CDN host, so the service uses it, like IN).
 * tr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices tur/tr and gbr/tr are 404s
 * (TradeInDeviceNotFound). TR trade-in values only come from servicesv2, so TR has no exchange entry. Toko taxInfos carry
 * tr-vat-tax 20. The A57 buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) exists but is listed in no sitemap and not
 * linked from the home page, so the shared crawler cannot find the family; A17 has no family buy page (404). The TR
 * b2c-sitemap.xml answered 200 to a bare curl, unlike IT's 403.
 * ID, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/id (the buy pages' newBcStoreDomain;
 * p1-smi-api-cdn.shop.samsung.com/…/v2/id is a 400 InvalidResourceError). id is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices idn/id is a 404 (TradeInDeviceNotFound) and gbr/id a 404
 * (StorePromoDetailsNotFound). ID trade-in values only come from servicesv2, so ID has no exchange entry. Toko taxInfos
 * carry id-vat-tax 11. The Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a57/buy/) is in im-sitemap.xml but its BC_GROUP carries no prices at all, so A57 prices only come
 * from Toko through the per-SKU pages; A17 has no family buy page (404) and its per-SKU pages embed a schema.org Product
 * with a sku but no offer and no Toko entry. Akamai intermittently 403s individual ID URLs (im-sitemap.xml, an S26 Ultra
 * /buy/ page, an A17 SKU page); a retry answers 200.
 * SA, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/sa (bcNewHyvStoreDomain on the buy
 * pages; newBcStoreDomain is shop.samsung.com). sa is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices sau/sa and gbr/sa are 404s (Resource not found / StorePromoDetailsNotFound). SA trade-in values only come
 * from servicesv2, so SA has no exchange entry. Toko taxInfos carry sa-vat-tax 15. The site's default language is
 * Arabic (ar-SA; the English mirror lives at /sa_en/ and the service does not use it). The Flip8 / S26 family buy
 * pages are listed in top_sitemap.xml and the A57 buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) in
 * im-sitemap.xml; A17 has no family buy page (404). The SA b2c-sitemap.xml is a sitemap index (im, da, assorted, vd)
 * and answers 403 to a bare curl, 200 with a browser User-Agent, like IT's.
 * SA_EN, checked 2026-12-12: the English mirror of the Saudi store at /sa_en/, with its own Toko store code: products/stockinfo
 * answer on api.shop.samsung.com/…/v2/sa_en (200, same prices/stock/tax as /v2/sa for every probed code). A programmatic diff of all
 * 75 buy-page SKUs (code, price, promo, currency, stock) between /sa_en/ and /sa/ found 0 differences; only the display language,
 * the per-locale groupId and the siteCode hidden input (sa_en vs sa) differ. sa_en is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices sau/sa_en and gbr/sa_en are 404s (Resource not found / StorePromoDetailsNotFound), so
 * SA_EN has no exchange entry, like SA. Toko taxInfos carry sa-vat-tax 15. The Flip8 / S26 family buy pages are listed in
 * top_sitemap.xml and the A57 buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) in im-sitemap.xml; A17 has no family buy page (404).
 * NL, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/nl; the p1-smi CDN host answers 400
 * InvalidResourceError for /v2/nl (unlike IN/TR). nl IS in the buy pages' newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl) and sku-devices for nld/nl answers 200 (379 devices for SM-F776BZKGEUB, EUR; gbr/nl is a 404
 * StorePromoDetailsNotFound). NL discount_range is {min, max} like UK, but exchange_discount is a single amount
 * (exchange_discount.total.amount, €0 for all 379 devices), not a range like UK's. Toko taxInfos carry nl-vat-tax 21
 * (21% VAT included) plus nl-copy-tax 5.7 (absolute, EUR). The A57 family buy page is listed in im-sitemap.xml; A17 5G
 * has no family buy page (404, per-SKU pages only). S26+ 256 GB, S26+ 512 GB Pink Gold and A57 512 GB Awesome Lilac have
 * no page price but Toko lists them as ARCHIVED (with a price), so a "no online price" fact must be framed as "no price
 * on the buy page". BC_GROUP groupName values are store codes (NL_B8, NL_M1/M2, NL_A57), not model names. Akamai
 * intermittently 403s individual NL URLs; a retry answers 200.
 * PL, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/pl (the buy pages' newBcStoreDomain
 * is https://api.shop.samsung.com, currency PLN, countryIsoCode POL). pl is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices pol/pl and gbr/pl are 404s (TradeInDeviceNotFound, checked 2026-12-12).
 * PL trade-in values only come from servicesv2, so PL has no exchange entry; the buy pages only carry a general
 * Program Odkup notice (up to 3 000 zł). Toko taxInfos carry pl-vat-tax 23. Family buy pages are listed in
 * top_sitemap.xml; the A57 buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml instead,
 * and A17 has no family buy page (404) — it is sold only from per-SKU pages. The PL sitemap.xml answered 200 to a
 * bare curl.
 * CH, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ch; the p1-smi CDN host answers 400.
 * ch is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices che/ch is a 404
 * (TradeInDeviceNotFound) and gbr/ch a 404 (StorePromoDetailsNotFound). CH trade-in values only come from servicesv2, so
 * CH has no exchange entry. Toko taxInfos carry ch-vat-tax 8.1 plus the absolute ch-weee-tax 0.19 and ch-copy-tax 4.56.
 * The site default is German (de-CH) at /ch/; the French mirror is /ch_fr/ and /ch_de/ and /ch_it/ are 404s. Family buy
 * pages are listed in top_sitemap.xml (Flip8, S26) and the A57 buy page in im-sitemap.xml; A17 has no family buy page
 * (404). The A57 128 GB per-SKU pages carry stray JSON-LD offers (320.93–419 CHF) with an empty list price while BC_GROUP
 * and Toko have no price for those SKUs.
 * BE, checked 2026-12-12: the Dutch storefront lives at https://www.samsung.com/be/ (lang nl-BE; the French
 * variant is /be_fr/, now its own baseline, see BE_FR below). products/stockinfo answer on api.shop.samsung.com/…/v2/be; the
 * p1-smi CDN host was not checked for be (NL answers 400 there). be IS in the buy pages' newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl) and sku-devices for bel/be answers 200 (379 devices for SM-F776BZKGEUB, EUR;
 * gbr/be is a 404 StorePromoDetailsNotFound). BE discount_range is {min, max} like UK, but exchange_discount is a
 * single amount (exchange_discount.amount, €0 for all 379 devices), not a range like UK's. Toko taxInfos carry
 * be-vat-tax 21 (21% VAT included) plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08
 * (Flip8) / 0.18 (S26, A57, A17), all absolute EUR. The A57 family buy page is listed in im-sitemap.xml; A17 5G
 * has no family buy page (404, per-SKU pages only). S26+ 256 GB, S26+ 512 GB Pink Gold and A57 512 GB Awesome
 * Lilac have no page price but Toko lists them as ARCHIVED (with a price), so a "no online price" fact must be
 * framed as "no price on the buy page". The A57 512 GB Awesome Lilac Toko price is €739 (NL: €549). BC_GROUP
 * groupName values are store codes (BE_B8, BE_M1/M2, BE_A57), not model names. The BE im-sitemap lists no
 * plain-S26 per-SKU pages; the S26+ ones use galaxy-s26-plus slugs. Akamai intermittently 403s individual BE
 * URLs (s26 buy page, b2c-sitemap.xml); a retry answers 200.
 * BE_FR, checked 2026-12-12: the French storefront of the same Belgian store at https://www.samsung.com/be_fr/
 * (lang fr-BE, siteCode be_fr, countryIsoCode BEL, cart shop.samsung.com/be_fr/cart/). There is no standalone
 * Luxembourg site (samsung.com/lu/ is a 404), so be_fr is the reference storefront for Luxembourg. Same SKUs and
 * same prices as BE (Flip8 256 GB 1.299 € / 512 GB 1.499 €, all eight SKUs priced and inStock; S26 256 GB 1.099 €,
 * 512 GB 1.299 €; S26+ 512 GB 1.549 €; S26 FE 128 GB 799 € / 256 GB 899 €; A57 128 GB 579 € / 256 GB 659 €; A17 5G
 * per-SKU pages 299 €), same unpriced SKUs (S26+ 256 GB, A57 512 GB Awesome Lilac, ARCHIVED in Toko), same Toko
 * taxInfos (be-vat-tax 21, be-copy-tax 4.3, be-environmental-tax 0.12, be-battery-tax 0.08 Flip8 / 0.18 S26, A57,
 * A17). Only the BC_GROUP group names differ (BE_FR_B8, BE_FR_M1/M2, BE_FR_A57) and the option labels are French
 * (Modèle, Stockage, Go for GB); colour names stay English (Mint, Awesome Gray). products/stockinfo answer on
 * api.shop.samsung.com/…/v2/be_fr (a bare curl intermittently 403s; a retry answers 200). be_fr IS in the buy
 * pages' newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl), but GPV sku-devices bel/be_fr is a 404
 * (StorePromoDetailsNotFound) and gbr/be_fr is a 404 too, so be_fr has no exchange entry: the Belgian price map is
 * served only under bel/be. The buy page shows a general reprise notice (tradeInText, no headline
 * tradeInDiscountPrice) and a /be_fr/reprise/ page. Family buy pages are listed in top_sitemap.xml; the A57 buy
 * page is listed in im-sitemap.xml instead. A17 5G has no family buy page (404, per-SKU pages only, listed in
 * im-sitemap.xml); the Flip9 buy page is a 404 (not sold). The home page (https://www.samsung.com/be_fr/) once
 * answered 403 and then 200: Akamai flake, retry.
 * SE, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/se (the buy pages' hybrisStoreDomain;
 * the p1-smi CDN host is not used). se is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices swe/se and gbr/se are 404s (TradeInDeviceNotFound). SE trade-in values only come from servicesv2, so SE
 * has no exchange entry. Toko taxInfos carry se-vat-tax 25 (plus se-weee-tax, se-chemical-tax and se-copyfee-tax at 0)
 * and Toko shippingETA is empty for SE SKUs. The A57 buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in
 * im-sitemap.xml; A17 has no family buy page (its per-SKU pages are in im-sitemap.xml). The S26 FE has no family buy
 * page and no per-SKU /buy/ URLs: it is sold as an OPT-015 model option of the galaxy-s26 buy page. The SE
 * b2c-sitemap.xml answered 200 to a bare curl, like TR's.
 * AE, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ae (bcNewHyvStoreDomain on the buy
 * pages; newBcStoreDomain is shop.samsung.com). ae is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices are/ae and gbr/ae are 404s. AE trade-in values only come from servicesv2, so AE has no exchange entry.
 * Toko taxInfos carry ae-vat-tax 5. The site's default language is English (en-AE). The Flip8 / S26 family buy
 * im-sitemap.xml; A17 has no family buy page (404). The AE b2c-sitemap.xml is a sitemap index (vd, memory, im, da,
 * assorted) and answers 200 to a bare curl.
 * AT, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/at; the p1-smi CDN host answers 400
 * InvalidResourceError for /v2/at (like NL). at is not in the buy pages' newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices aut/at is a 404 (TradeInDeviceNotFound) and gbr/at a 404. AT trade-in values
 * only come from servicesv2, so AT has no exchange entry, and the checked buy pages carry no tradeInText at all.
 * Toko taxInfos carry at-gst-tax 20 (20% VAT included). A promotion is running: Toko promotionPrice is below the list
 * price on every checked SKU. The A57 family buy page is listed in im-sitemap.xml (like NL); A17 5G has no family buy
 * page (404) and no online price (per-SKU pages carry no schema.org offer; Toko answers skeleton entries). The S26 FE
 * is an OPT-015 model option of the galaxy-s26 buy page. S26+ 256 GB SKUs mostly have no page price (Pink Gold and
 * Silver Shadow are priced) and Toko answers skeleton entries for the unpriced ones, so a "no online price" fact is
 * framed as "no price on the buy page". BC_GROUP groupName values are store codes (AT_B8, AT_M1/M2, AT_A57, AT_M3),
 * not model names.
 * NO, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/no (p1-smi-api-cdn.shop.samsung.com
 * answers 400 InvalidResourceError for /v2/no). no is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices nor/no and gbr/no are 404s (TradeInDeviceNotFound). NO trade-in values only come from servicesv2, so NO
 * has no exchange entry. Toko taxInfos carry no-vat-tax 25. The Flip8 / S26 / S26 Ultra family buy pages are listed
 * only in top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in
 * im-sitemap.xml, which also lists the A17 per-SKU pages; A17 has no family buy page (404). Akamai intermittently 403s
 * or 404s individual NO buy pages (the Flip8 page answered 403, then 404, then 200 within minutes); a retry answers 200.
 * PH, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ph; ph is not in the newHybrisGpvTradein
 * list (uk, ie, jp, be, be_fr, nl); sku-devices phl/ph is a 404 (TradeInDeviceNotFound) and gbr/ph a 404
 * (StorePromoDetailsNotFound). PH trade-in values only come from servicesv2, so PH has no exchange entry. Toko taxInfos
 * carry ph-vat-tax 12. The A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the galaxy-a series page,
 * like AU) and is listed in im-sitemap.xml; the Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml.
 * A17 has no family buy page (404) but its per-SKU pages do carry online prices (Black 128 GB ₱16,490, inStock).
 * Many page SKUs have no price at all (Flip8 Mint 256 GB and Graphite/Cream 512 GB; every S26/S26+ SKU except Silver
 * Shadow 512 GB; A57 Navy/Icyblue/Gray 512 GB, Navy/Gray 128 GB and Icyblue 256 GB) and Toko returns skeletons for them, so the
 * unpriced SKUs are genuinely not sold online at a listed price, not a transient variant (a re-fetch agrees).
 * VN, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/vn; the p1-smi CDN host answers 400
 * InvalidResourceError for /v2/vn (like NL). vn is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices vnm/vn is a 404 (Resource not found) and gbr/vn a 404 (StorePromoDetailsNotFound). VN trade-in values only
 * come from servicesv2, so VN has no exchange entry. Toko taxInfos carry vn-vat-tax-new-8% 8 (8% VAT included). The A57
 * family buy page (/smartphones/galaxy-a57/buy/) is listed in im-sitemap.xml; A17 5G has no family buy page (404,
 * per-SKU pages only, schema.org offers: 128 GB 5.189.000 ₫ outOfStock, Blue 256 GB 7.490.000 ₫, Gray 256 GB
 * 10.190.000 ₫ outOfStock) and Toko lists no A17 code. S26 256 GB Vàng Hồng / Bạc Shadow, S26+ 512 GB except Bạc
 * Shadow, S26 FE 512 GB Graphite and every A57 256 GB 12 GB RAM SKU have no page price and no Toko entry (skeleton
 * entries, not ARCHIVED with a price). Akamai intermittently 403s individual VN URLs; a retry answers 200.
 * MY, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/my; the p1-smi CDN host answers 400
 * for /v2/my (like SG). my is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices mys/my and
 * gbr/my are 404s (Resource not found). MY trade-in values only come from servicesv2, so MY has no exchange entry.
 * Toko taxInfos carry my-gst-tax 0. The Flip8 / S26 / S26 Ultra family buy pages are listed in top_sitemap.xml and the
 * A57 buy page (/smartphones/galaxy-a57/buy/) in im-sitemap.xml; A17 has no family buy page and its per-SKU pages embed
 * a schema.org Product with a sku but no offer and no Toko entry (like ID). The site's language is English (en-MY).
 * Akamai intermittently 403s individual MY Toko calls; a retry answers 200.
 * HK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/hk (bcNewHyvStoreDomain on the buy
 * pages; newBcStoreDomain is shop.samsung.com). hk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices hkg/hk and gbr/hk are 404s. HK trade-in values only come from servicesv2, so HK has no exchange entry.
 * Toko taxInfos carry hk-gst-tax 0 (Hong Kong levies no sales tax). The site's default language is Traditional Chinese
 * (zh-HK; the English mirror lives at /hk_en/ and the service does not use it). The Flip8 / S26 / S26 Ultra family buy
 * pages are listed in top_sitemap.xml and the A57 buy page (/smartphones/galaxy-a57-5g/buy/) in im-sitemap.xml; A17 has
 * no family buy page (404, per-SKU pages only). There is no Galaxy S26 FE in Hong Kong: no buy page (404), no sitemap
 * entry, and it is not an OPT-015 option of the galaxy-s26 page. The HK b2c-sitemap.xml is a sitemap index (assorted,
 * vd, im, da). Akamai intermittently 403s individual HK URLs, and curl answers 200 with an empty body for the A57 buy
 * page and the sitemaps; node fetch answers 200 with the real body, and a retry answers 200.
 * HK_EN, checked 2026-12-12: the English mirror of the Hong Kong store (samsung.com/hk_en/). Same store and same data
 * as /hk/: the buy pages carry the same SKUs at the same HKD prices (Flip8 Mint/Pink 512 GB HK$11,098, S26 256 GB
 * HK$7,798 / 512 GB HK$9,398, A57 256 GB HK$5,398 / 512 GB Navy HK$6,598, A17 5G 128 GB HK$2,498), verified live on the
 * English pages and through Toko. products/stockinfo answer on api.shop.samsung.com/…/v2/hk_en (its own Toko site code;
 * /v2/hk answers the same entries). hk_en is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * sku-devices hkg/hk_en and gbr/hk_en are 404s. HK_EN trade-in values only come from servicesv2, so HK_EN has no
 * exchange entry. Toko taxInfos carry hk-gst-tax 0 (Hong Kong levies no sales tax). The site's language is English
 * (en-HK). The Flip8 / S26 / S26 Ultra family buy pages are listed in top_sitemap.xml and the A57 buy page
 * (/smartphones/galaxy-a57-5g/buy/) in im-sitemap.xml; A17 has no family buy page (404, per-SKU pages only). There is
 * no Galaxy S26 FE in Hong Kong: no buy page (404), no sitemap entry, and it is not an OPT-015 option of the
 * galaxy-s26 page. The hk_en sitemap.xml answers 403 from Akamai for curl (like the HK sitemap flakiness); node fetch
 * and a retry answer 200.
 * ZA, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/za (bcNewHyvStoreDomain on the buy
 * pages; newBcStoreDomain is shop.samsung.com); the p1-smi CDN host answers the same entries. za is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices zaf/za is a 404 (Resource not found) and gbr/za a
 * 404 (StorePromoDetailsNotFound). ZA trade-in values only come from servicesv2, so ZA has no exchange entry. Toko
 * taxInfos carry za-vat-tax 15. The Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml; the A57 buy
 * page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml; A17 5G has no family buy page (404, one
 * per-SKU page only, Black 128 GB). The b2c-sitemap.xml is a sitemap index (im, da, assorted, vd), like SA's. The
 * S26 FE Graphite 256 GB SKU has no page price but Toko lists it (R17,999 / promotion R16,499, inStock), while its
 * per-SKU page's JSON-LD says outOfStock at R16,499.
 * RO, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ro (p1-smi-api-cdn.shop.samsung.com
 * answers 400 InvalidResourceError for /v2/ro, like NO). ro is not in the newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl); sku-devices rou/ro and gbr/ro are 404s (TradeInDeviceNotFound / StorePromoDetailsNotFound). RO trade-in
 * values only come from servicesv2, so RO has no exchange entry. Toko taxInfos carry ro-vat-tax 21 (Romania raised
 * standard VAT from 19 % to 21 % in Aug 2025) plus ro-weee-tax 0.1 (absolute, RON). The Flip8 / S26 / S26 Ultra family
 * buy pages are listed only in top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is
 * listed in im-sitemap.xml, which also lists the A17 per-SKU pages; A17 has no family buy page (404). Unlike NO, the
 * A17 per-SKU pages embed a price for 128 GB (1.599 lei) and the A57 per-SKU pages embed a price too, and the S26 FE
 * and A57 both have a 512 GB version in RO. The S26 Ultra groupName is "PT_M3" (shared with Portugal), not "RO_M3".
 * Akamai intermittently 403s individual RO URLs (sitemaps, Toko, per-SKU pages); a retry answers 200. Bare curl
 * returns 200 with a 0-byte body for AEM pages (gzip); use --compressed with a browser User-Agent.
 * PK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/pk (the buy pages' bcNewHyvStoreDomain;
 * EG, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/eg (the buy pages' bcNewHyvStoreDomain;
 * p1-smi-api-cdn.shop.samsung.com/…/v2/eg answers 403 Access Denied, unlike the 400 other markets see). eg is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices egy/eg is a 404 (UnknownResourceError) and gbr/eg a 403,
 * and p1.ecom.samsung.com/v1/exchange/api/egy/trade-in/sku-devices/eg answers 404 TradeInDeviceNotFound. EG trade-in values
 * only come from servicesv2, so EG has no exchange entry. Toko taxInfos carry eg-vat-tax 14 on every priced SKU found, and
 * no EG SKU carries a promotion price (promotionPriceDisplay on the buy pages equals the list price). The default language
 * is Arabic (ar-EG, RTL); there is no English mirror (/eg_en/ is a 403). The S26 / S26 Ultra family buy pages are listed
 * only in top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml,
 * which also lists the A17 per-SKU pages; A17 5G has no family buy page (404, per-SKU pages only, 256 GB only at 23.850 EGP)
 * and the S26 FE has none either (sold as an OPT-015 option of the galaxy-s26 page and through per-SKU product pages whose
 * offer price is the list price, 45.950 EGP inStock). S26 256 GB Cobalt Violet, A57 Navy 256 GB|8 GB and 256 GB|12 GB, Gray
 * 256 GB|8 GB and Violet 256 GB|8 GB, Fold8 Lavender/Cream 1 TB and Fold8 Ultra 512 GB (all colours) have no page price and
 * Toko carries no entry for them at all (a codeless entry, not ARCHIVED), so a "no online price" fact must be framed as "no
 * price on the buy page". The Flip8 is not sold in Egypt at all (no family page, no buy page, no sitemap entry; the Flip5
 * buy page answers 200 but every SKU is unpriced, the Flip6 buy page is a 404 and its one per-SKU page carries no price)
 * and neither is the Flip9. Akamai intermittently 403s individual EG URLs (a buy page, two A17 per-SKU pages); a retry
 * answers 200.
 * p1-smi-api-cdn.shop.samsung.com/…/v2/pk answers identically). pk is not in the newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl); sku-devices pak/pk and gbr/pk are 404s. PK trade-in values only come from servicesv2, so PK has no exchange
 * entry. Toko taxInfos carry pk-gst-tax 17 where present, but the field is empty on many SKUs (all A57 SKUs and a subset of
 * the S26/S26+/S26 Ultra SKUs). The Flip8 is not sold in Pakistan at all (no family page, no buy page, no sitemap entry;
 * the newest Flip sold is the Flip6) and neither is the Flip9. The A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/)
 * is listed in im-sitemap.xml; A17 5G has no family buy page (404, per-SKU pages only, 256 GB only at 104.999 PKR) and the
 * S26 FE has none either (sold as an OPT-015 option of the galaxy-s26 page and through per-SKU pages whose offer price is the
 * promotion price). S26 256 GB Pink Gold and Silver Shadow, S26 Ultra 512 GB Black and Silver Shadow and A57 Navy 256 GB|12 GB
 * have no page price but Toko lists them as ARCHIVED (with a price), so a "no online price" fact must be framed as "no price
 * on the buy page\". Every priced S26/S26+/S26 FE/S26 Ultra/A57 SKU carries a promotion price. Akamai intermittently 403s
 * individual PK URLs (an A17 per-SKU page); a retry answers 200.
 * TW, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/tw (bcNewHyvStoreDomain on the buy
 * pages; newBcStoreDomain is shop.samsung.com); the p1-smi host does not answer /v2/tw (the connection fails). tw is not
 * in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices twn/tw is a 404 (TradeInDeviceNotFound)
 * and gbr/tw a 404 (StorePromoDetailsNotFound). (The Toko products/sku-devices endpoint answers 200 with a skeleton
 * product entry — exchangeableQuantity 0, no devices — but that is not a trade-in quote.) TW trade-in values only come
 * from servicesv2, so TW has no exchange entry.
 * Toko taxInfos carry tw-vat-tax 5 (5% VAT included); no SKU carries a promotion price. The Flip8 / S26 / S26 Ultra
 * family buy pages are listed in top_sitemap.xml; the S26+ and S26 FE have no family buy page (they are OPT-015 options
 * of the galaxy-s26 page) and the A57/A17 have none either (per-SKU pages only, listed in im-sitemap.xml). The
 * b2c-sitemap.xml is a sitemap index (vd, im, memory, assorted, da). The site's default language is Traditional Chinese
 * (zh-TW). The Flip8 Mint (薄荷綠) has no 256 GB SKU; the S26 FE sells only 256 GB|8 GB.
 * DK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/dk (p1-smi-api-cdn.shop.samsung.com
 * answers 400 InvalidResourceError for /v2/dk, like NO). dk is not in the newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl); sku-devices dnk/dk and gbr/dk are 404s (Resource not found). DK trade-in values only come from
 * servicesv2, so DK has no exchange entry. Toko taxInfos carry dk-vat-tax 25. The Flip8 / S26 / S26 Ultra family buy
 * pages are listed only in top_sitemap.xml; the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is
 * listed in im-sitemap.xml, which also lists the A17 per-SKU pages; A17 has no family buy page (404). Unlike NO, the
 * S26 and S26 Ultra carry running promotion prices (S26 256 GB 4.999 kr instead of 8.799 kr, 512 GB 6.499 kr instead
 * of 10.299 kr; S26 Ultra 256 GB 7.499 kr instead of 12.299 kr, 512 GB 8.999 kr instead of 13.799 kr) while the S26+
 * and S26 FE have none. The b2c-sitemap.xml is a sitemap index (da, im, memory, assorted, vd). Akamai intermittently
 * 403s individual DK URLs (the Flip8 buy page once, an S26 FE per-SKU page once); a retry answers 200.
 * FI, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/fi (the buy pages' bcNewHyvStoreDomain;
 * p1-smi-api-cdn.shop.samsung.com/…/v2/fi answers 400 InvalidResourceError, like NL). fi is not in the newHybrisGpvTradein
 * list (uk, ie, jp, be, be_fr, nl); GPV sku-devices fin/fi answers 404 (TradeInDeviceNotFound; an Akamai 403 block page
 * was observed intermittently earlier on 2026-12-12), so FI trade-in values only come from servicesv2 and FI has no
 * headline (tradeInDiscountPrice 872 € on Flip8, 725 € on S26; tradeInNoTitle "Älä missaa vaihtoalennusta"). Toko
 * taxInfos carry fi-vat-tax 25.5 (the only tax line). The site's default language is Finnish (fi-FI). The Flip8 / S26 /
 * S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 per-SKU pages; A17 has
 * no family buy page (404) but its per-SKU pages do carry an online price for 128 GB (299 €, inStock; Black lowStock with
 * 1 unit). The S26 FE is an OPT-015 model option of the galaxy-s26 page. Unpriced SKUs have no page price and Toko
 * returns skeleton entries for them (not ARCHIVED with a price): Flip8 Mint 512 GB, S26/S26+ Pink Gold and Silver Shadow
 * at both storages, S26 White 512 GB, S26 Ultra Pink Gold / Silver Shadow / White 1 TB and Cobalt Violet 512 GB, A57
 * Awesome Icyblue 128 GB, and every A17 256 GB SKU. A promotion is running on the S26, S26+, S26 Ultra 256/512 GB,
 * S26 FE, A57 and A17 128 GB Gray/Blue; the Flip8, S26 Ultra 1 TB and A17 Black 128 GB have no promotion price.
 * BC_GROUP groupName values are store codes (FI_B8, FI_M1/M2, FI_M3, FI_A57), not model names.
 * CZ, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/cz; cz is not in the newHybrisGpvTradein list
 * and GPV sku-devices cze/cz and gbr/cz are 404s. Toko taxInfos carry cz-vat-tax 21 (plus cz-weee-tax 2.38 absolute on the
 * A57/A17 SKUs). Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8); the Galaxy A57 5G buy page sits
 * under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/ (groupId 15237) and is listed in im-sitemap.xml instead. The
 * A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and only the 128 GB variants are sold
 * through per-SKU pages (Black and Blue 7.290 Kč inStock; Gray has no online price — no page offer and no Toko entry). The S26+
 * and S26 FE have no family buy pages either: both are sold as OPT-015 model options of the galaxy-s26 page (groupId 14917,
 * groupName CZ_M1/M2). The S26 page's tradeInDiscountPrice 17.132 Kč is a headline maximum (Galaxy Z Fold7 1 TB), not a
 * per-device quote; the A57 page has tradeinUse Y but an empty tradeInDiscountPrice. Akamai intermittently 403s individual CZ
 * URLs (the A57 buy page, the Flip9 buy page); a retry answers 200 (Flip9 then answers 404: it is not sold).
 * PE, checked 2026-12-12: products answer on api.shop.samsung.com/…/v2/pe (p1-smi-api-cdn.shop.samsung.com answers 403 for
 * /v2/pe; products/stockinfo answers 403 to a bare curl). pe is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr,
 * nl); sku-devices per/pe and gbr/pe are 404s (Resource not found). PE trade-in values only come from servicesv2, so PE has
 * no exchange entry. Toko taxInfos carry pe-vat-tax 18. The S26 / S26 Ultra family buy pages are listed only in
 * top_sitemap.xml; the A57 5G and A17 have no family buy page at all (404) and are sold from per-SKU pages only, all listed
 * in im-sitemap.xml (the home page links the A57 Navy 512 GB and S26 FE Pistachio 256 GB pages). The A17 sold in Peru is
 * the 4G model and there is no 128 GB A17 or A57 variant. Only ten of the S26 page's 25 SKUs carry a page price (S26 512 GB
 * S/ 5,599.01, S26 FE 128/256 GB S/ 3,399/3,799); the S26 256 GB, the S26+ at either storage and the S26 FE 512 GB have no
 * page price, and the page carries no promotionPrice at all. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Peru at
 * all (buy pages 404, Toko skeleton entries for every probed code). The A57 Navy 256 GB per-SKU page embeds no schema.org
 * Product, so get_sku_page answers no_data for SM-A576BDBNLTP. Akamai intermittently 403s individual PE URLs (S26 Ultra
 * buy, Flip8 buy, an A57 per-SKU page); a retry answers 200.
 * N_AFRICA, checked 2026-12-12: the shared North Africa AEM site (Algérie, Maroc, Tunisie all link to
 * samsung.com/n_africa/, French, siteCode n_africa, lang fr-MA, title "Samsung Maroc"); /dz/, /ma/ and /tn/ are all
 * 404, so there is no standalone Algerian site. The store is Morocco's: buy pages carry priceCurrency MAD, Toko
 * answers only under /v2/ma (api.shop.samsung.com/…/v2/n_africa is a 503 DNS failure, p1-smi-api-cdn 400
 * InvalidResourceError for /v2/n_africa), cart/account links point to shop.samsung.com/ma, and every SKU code ends
 * in MWD. There are no DZD amounts anywhere on the site, so ground truth is in MAD and must say so. Toko taxInfos
 * carry ma-vat-tax 20 (prices include 20 % Moroccan VAT). n_africa is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices mar/n_africa, dza/n_africa, tun/n_africa and gbr/n_africa are all 404s.
 * The /offer/mobile-trade-in/ page is program info only: a 1 000 DH supplement on the trade-in value when buying a
 * Galaxy S25 series phone, with no per-device amounts, so n_africa has no exchange entry. The Flip8 and Flip9 are
 * not sold (buy pages 404, no sitemap entry); the newest Flip listed is the Flip6, whose buy URL answers 301 to the
 * Galaxy Z series listing page, which has no BC_GROUP and no prices. The S26 / S26 Ultra family buy pages are only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 5G per-SKU pages;
 * A17 5G has no family buy page (404). The S26 FE has no family buy page either (sold as an OPT-015 model option of
 * the galaxy-s26 page and through three per-SKU pages). Unpriced SKUs (S26+ 256 GB Cobalt Violet and Black, S26
 * 256 GB Cobalt Violet, S26 512 GB Cobalt Violet and Black, S26 FE 256 GB Graphite, S26 Ultra 256 GB Pink Gold and
 * 1 TB Black/Sky Blue) have no page price and Toko answers skeleton entries for them, not ARCHIVED with a price.
 * Akamai intermittently 403s individual n_africa URLs (an S26 FE per-SKU page, the S25 buy page); a retry answers 200.
 * CL, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/cl (the buy pages' newBcStoreDomain;
 * p1-smi-api-cdn.shop.samsung.com/…/v2/cl answers 400 InvalidResourceError). cl is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices chl/cl and gbr/cl are 404s (Resource not found; a per-SKU probe is a 404
 * TradeInDeviceNotFound). CL trade-in values only come from servicesv2, so CL has no exchange entry. Toko taxInfos
 * carry cl-vat-tax 19. The site's default language is Spanish (es-CL). The Flip8 / S26 / S26 Ultra family buy pages
 * are listed only in top_sitemap.xml; the A57 and A17 have no family buy page (404, per-SKU pages only, listed in
 * im-sitemap.xml). The S26 FE is an OPT-015 model option of the galaxy-s26 buy page. The Flip8 is not sold in Chile
 * at all (no family page, no buy page, no sitemap or home-page mention; Toko answers skeleton entries for probed
 * codes) and neither is the Flip9; the current Flip model is the Flip7, whose buy page answers 200 but whose BC_GROUP
 * carries no prices (Toko lists it as ARCHIVED, outOfStock). No promotion is running: Toko promotionPrice is null on
 * every checked SKU. Akamai intermittently 403s individual CL URLs (the Flip8 family page answered 403, then 404);
 * a retry answers 200.
 * PT, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/pt (the buy pages' bcNewHyvStoreDomain
 * is https://api.shop.samsung.com; newBcStoreDomain is https://shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/…/v2/pt
 * answers 400 InvalidResourceError). pt is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV
 * sku-devices prt/pt and gbr/pt are 404s. PT trade-in values only come from servicesv2, so PT has no exchange entry.
 * Toko taxInfos carry pt-vat-tax 23 (23 % VAT included) plus pt-copyright-tax 15 (absolute, EUR) on every priced SKU.
 * The Flip8 / S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 per-SKU pages; A17
 * has no family buy page (404). Unlike ES/RO, the A17 sold in Portugal is the LTE Galaxy A17 (SM-A175F), not A17 5G:
 * its per-SKU pages embed schema.org offers (128 GB Preto 199,90 €, Cinzento and Azul claro 179,90 €, all outOfStock;
 * 256 GB 279,90 € inStock) and Toko lists Preto 128 GB (269,90 € / promo 199,90 €) and all three 256 GB codes
 * (439,90 € / promo 279,90 €). The S26 FE is an OPT-015 model option of the galaxy-s26 page (no family buy page, no
 * 128 GB in Portugal); S26 Azul and Branco have no page price and no Toko entry, although their per-SKU pages embed
 * JSON-LD ghost offers — those must not be cited as prices. S26+ Violeta 256 GB has no page price but Toko lists it
 * ARCHIVED (1.399,90 € / promo 1.099,90 €, outOfStock), so a "no online price" fact must be framed as "no price on
 * the buy page". BC_GROUP groupName values are store codes (PT_B8_New, PT_M1/M2, PT_A57, PT_M3 — the S26 Ultra code
 * is shared with Romania). Akamai intermittently 403s individual PT URLs; a retry with a browser User-Agent answers 200.
 * CH_FR, checked 2026-12-12: the French mirror of the same Swiss store as /ch/ (samsung.com/ch_fr/, lang fr-CH,
 * siteCode ch_fr), not a separate store: the same model codes, the same CHF prices and the same Toko data — Toko
 * products/stockinfo answer on api.shop.samsung.com/…/v2/ch_fr identically to …/v2/ch for the same codes (S26 979 CHF,
 * Flip8 Graphite 1,149 CHF / promo 1,049 CHF, A57 Lilac 256 GB 549 CHF / promo 349 CHF; Mint skeleton entries), so no
 * tokoSiteCode override is needed. Toko taxInfos carry ch-vat-tax 8.1 (8.1 % VAT included) plus the absolute
 * ch-weee-tax 0.19 and ch-copy-tax 4.56 or 5.32 depending on the SKU. ch_fr is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); GPV sku-devices che/ch_fr and gbr/ch_fr are 404s (StorePromoDetailsNotFound). The buy
 * pages only carry the headline "Jusqu'à CHF 542* de valeur de reprise !" in the trade-in service, so ch_fr has no
 * exchange entry. The Flip8 / S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy
 * page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 5G per-SKU
 * pages; A17 has no family buy page (404) and no online price (per-SKU pages embed a schema.org Product with a sku
 * but no offer, Toko lists no SM-A176B code). The S26 FE is an OPT-015 model option of the galaxy-s26 page. BC_GROUP
 * groupName values are CH_FR_B8, CH_FR_M1/M2 and CH_FR_A57_5G. Option axes are Appareil/Stockage/Couleur (the Flip8
 * storage axis is spelled "Storage"); colour names stay English. Akamai intermittently 403s individual ch_fr URLs
 * (a Toko products query); a retry answers 200.
 * LT, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/lt (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; the p1-smn3 CDN host answers Toko identically, while p1-smi-api-cdn.shop.samsung.com/…/v2/lt is
 * a 400 InvalidResourceError). lt is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices
 * ltu/lt and gbr/lt are 404s (StorePromoDetailsNotFound). LT trade-in values only come from servicesv2 (which answers
 * generic FOXWAY placeholder models at 0.0, no per-device quote), so LT has no exchange entry. Toko taxInfos carry
 * lt-vat-tax 21. The site's default language is Lithuanian (lt-LT). The Flip8 / S26 / S26 Ultra family buy pages are
 * LV, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/lv (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; the p1-smn3 CDN host answers Toko identically, while p1-smi-api-cdn.shop.samsung.com/…/v2/lv is
 * a 400 InvalidResourceError). lv is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices
 * lva/lv and gbr/lv are 404s (Resource not found). LV trade-in values only come from servicesv2 (which answers
 * generic FOXWAY placeholder models at 0.0, no per-device quote), so LV has no exchange entry. Toko taxInfos carry
 * lv-vat-tax 21. The site's default language is Latvian (lv-LV). The Flip8 / S26 / S26 Ultra family buy pages are
 * only in top_sitemap.xml (the Flip8 family slug is galaxy-flip8, not galaxy-z-flip8); the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml under the galaxy-a series. The S26 page sells S26,
 * S26+ and S26 FE as OPT-015 options; Pink Gold and Silver Shadow have no page price and no Toko entry (skeleton) on
 * S26/S26+/S26 Ultra, and there is no White 1 TB S26 Ultra SKU. The A57 colour axis is OPT-027, and Awesome Icyblue
 * 256 GB has no promotion price in Toko (its page promo equals the 659 € list price). A17 has no family buy page (404);
 * both the A17 5G (SM-A176B, 128 GB, offer 249 €) and the A17 LTE (SM-A175F, 128 GB, offer 209 €) per-SKU pages embed
 * schema.org offers and Toko lists them PURCHASABLE inStock; there is no 256 GB A17. The Flip9 is not sold: both
 * /smartphones/galaxy-flip9/buy/ and /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no sitemap.
 * LEVANT_AR, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/jo (the Toko store code is
 * Jordan's "jo", not the AEM siteCode: …/v2/levant_ar/products is a 503 DNS failure, …/v2/levant/products a 403 Access
 * Denied, and p1-smi-api-cdn.shop.samsung.com/…/v2/levant_ar a 400 InvalidResourceError; the buy pages'
 * bcNewHyvStoreDomain is api.shop.samsung.com and the cart links point at shop.samsung.com/jo_ar/). levant_ar is not
 * in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); sku-devices jor/jo is a 404 (UnknownResourceError),
 * gbr/jo a 403, and p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo a 404 (TradeInDeviceNotFound,
 * Store_id: jo). Toko `taxInfos` is empty on every priced SKU found and `vatEligible` is false, and no VAT rate is
 * stated on the live pages or in the launch-offer terms, so no VAT rate is evidenced (priceTaxIncluded false, the CA
 * precedent). The default language is Arabic (ar-JO, RTL); the English mirror at /levant/ carries identical data
 * (same S26 SKUs, same S26 Ultra 256 GB prices and stock; only the BC_GROUP groupIds differ), so the service uses
 * /levant_ar/. The S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 / A36 / A56 / A37
 * family buy pages (/smartphones/galaxy-a/.../buy/) are listed in im-sitemap.xml, which also lists the A17 and
 * S26 FE per-SKU pages. The S26 page carries no price at all (25 SKUs, Toko codeless for all); S26 Ultra prices
 * only 256 GB at 999 JOD; A57 prices 256 GB|8 GB at 409 JOD and 256 GB|12 GB at 459 JOD. Flip8, Flip9 and Fold8 are
 * not sold in Jordan at all (buy and landing pages 404, zero sitemap entries); the newest Flip with a buy page is
 * the Flip7 (unpriced). Akamai intermittently 403s individual levant_ar URLs (top_sitemap.xml, an A57 buy page,
 * an A17 per-SKU page); a retry answers 200/404.
 * AE_AR, checked 2026-12-13: the Arabic mirror of the UAE store (samsung.com/ae_ar/, ar-AE, RTL). Products/stockinfo
 * answer on api.shop.samsung.com/…/v2/ae_ar, its own store code (the sa_en precedent, not the levant_ar/jo pattern):
 * the same codes return the same prices and stock as /v2/ae/, only the formattedValue is Arabic (`5٬499.00 د.إ`
 * instead of `5,499.00 AED`); the p1-smi host does not answer for ae_ar. ae_ar is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); GPV sku-devices are/ae_ar is a 404 (Resource not found) and gbr/ae_ar a 404
 * (StorePromoDetailsNotFound). Toko taxInfos carry ae-vat-tax 5. A same-day programmatic diff of (code, price,
 * promotionPrice, currency, stock) for all 69 SKUs across the Flip8 (group 15509 vs AE 15503), S26 (14763 vs 14736),
 * S26 Ultra (14772 vs 14755) and A57 (15176 vs 15174) buy pages found 0 differences between ae_ar and ae; only the
 * BC_GROUP groupIds and the option displayNames (Arabic vs English) differ. Flip8 is priced only at 512 GB (Mint,
 * Graphite, Cream 5,499 AED inStock; Pink 512 GB and all 256 GB unpriced); S26 256 GB is 3,999 AED inStock except
 * Black, S26 512 GB only Silver Shadow 4,799 AED outOfStock, S26+ only 512 GB (Silver Shadow, Sky Blue, White 5,499
 * AED inStock), S26 Ultra only 1 TB (Sky Blue, Pink Gold, Cobalt Violet, White 7,899 AED inStock), S26 FE 256 GB
 * 3,059 AED inStock with no promotion, A57 128 GB|8 GB 1,919 AED inStock except Gray, 256 GB|12 GB only Navy 2,619
 * AED inStock, 512 GB|12 GB Gray and Lilac 3,199 AED inStock. The Flip9 buy page is a 404 and flip9 has zero entries
 * in top_sitemap.xml (357 loc) or im-sitemap.xml (2,851 loc); the A17 5G has no family buy page (404). The S26 FE
 * per-SKU pages are the one language difference: on /ae/ the Blueberry page's JSON-LD Product carries offers price
 * 3059, but on /ae_ar/ the same page's Product has a sku and no offers at all, so the S26 FE price on ae_ar comes
 * only from the buy page and Toko. Akamai intermittently 403s individual ae_ar URLs (home, top_sitemap, im-sitemap,
 * an A17 per-SKU page, a GPV probe); a retry answers 200/404.
 * GR, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/gr (the buy pages' newBcStoreDomain
 * is https://api.shop.samsung.com; the p1-smi CDN host was not checked for gr). gr is not in the newHybrisGpvTradein
 * list (uk, ie, jp, be, be_fr, nl); GPV sku-devices grc/gr, gr/gr and gbr/gr are 404s. GR trade-in values only come
 * from servicesv2, so GR has no exchange entry; the Flip8 page carries only a trade-in notice (tradeInDiscountPrice
 * 0, tradeInText about Foxway valuing the returned device) and the S26 / S26 Ultra / A57 pages carry no
 * tradeInDiscountPrice and no tradeInText at all, and /offer/mobile-trade-in/ is a 404. Toko taxInfos carry
 * gr-vat-tax 24 (24 % VAT included) plus gr-weee-tax 0.03 and gr-rb-tax (0.16 on S26, 0.24 on Flip8, 0.34 on
 * S26+/S26 FE/S26 Ultra/A57/A17), all absolute EUR. No promotion price is running anywhere in Greece: every checked
 * SKU's promotionPrice equals its list price in BC_GROUP and Toko returns no promotionPrice. The site's default
 * language is Greek (el-GR). The Flip8 / S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the
 * A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the
 * A17 5G per-SKU pages; A17 5G has no family buy page (404). The A17 sold in Greece is the 5G SM-A176B (128 GB
 * 299 €, 256 GB 459 €, all inStock; the schema.org offer and Toko agree). The S26 FE is an OPT-015 model option of
 * the galaxy-s26 page (no family buy page); its per-SKU pages do carry a schema.org Product in Greece (unlike KZ).
 * Unpriced SKUs have no page price and Toko answers skeleton entries for them (not ARCHIVED with a price): Flip8
 * Pink 256 GB, S26+ except 256 GB Sky Blue/Black and 512 GB Cobalt Violet/Black, S26 FE Pistachio/Blueberry 256 GB,
 * S26 Ultra Silver Shadow 512 GB and 1 TB. BC_GROUP groupName values are store codes (GR_B8, GR_M1/M2, GR_M3,
 * Galaxy A57 5G), not model names. Akamai intermittently 403s individual GR URLs (an A17 per-SKU page, an S26 FE
 * per-SKU page); a retry answers 200.
 * HU, checked 2026-12-13: products/stockinfo answer on api.shop.samsung.com/…/v2/hu (the buy pages' newBcStoreDomain
 * is https://shop.samsung.com). hu is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV
 * sku-devices hun/hu is a 404 (Resource not found) and gbr/hu a 404 (Resource not found); a per-SKU probe is a 404
 * (TradeInDeviceNotFound). HU trade-in values only come from servicesv2, so HU has no exchange entry. Toko taxInfos
 * carry hu-vat-tax 27 (27 % VAT included). The site's default language is Hungarian (hu-HU). The Flip8 / S26 / S26
 * Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is listed in im-sitemap.xml, which also lists the A17 per-SKU pages; A17
 * 5G has no family buy page (404) but its per-SKU pages do carry online prices (Black 128 GB 119,990 Ft inStock;
 * Gray 256 GB has no offer and no Toko entry). The S26 FE is an OPT-015 model option of the galaxy-s26 page. The
 * Flip9 is not sold in Hungary (buy page 404, no sitemap entry). There is no promotion price anywhere (Toko
 * promotionPrice is null; the pages' promotionPriceDisplay equals the list price). Akamai intermittently 403s
 * individual HU URLs (the S26 buy page, an S26 FE per-SKU page); a retry answers 200.
 * LEVANT, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/jo (the Toko store code is
 * Jordan's "jo", not the AEM siteCode: …/v2/levant_ar/products is a 503 DNS failure, …/v2/levant/products a 403
 * Access Denied on the levant_ar run and a 503 on the levant run, and p1-smi-api-cdn.shop.samsung.com/…/v2/levant
 * a 400 InvalidResourceError; the buy pages' bcNewHyvStoreDomain is api.shop.samsung.com and the cart links point
 * at shop.samsung.com/jo_ar/). levant is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * GPV sku-devices jor/jo is a 404 (UnknownResourceError) on the levant_ar run and a 403 on the levant run, gbr/jo
 * a 403 then a 404, and p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo a 404
 * (TradeInDeviceNotFound, Store_id: jo) — no run returns trade-in data. Toko `taxInfos` is empty on every priced
 * SKU found and `vatEligible` is false, and no VAT rate is stated on the live pages or in the launch-offer terms,
 * so no VAT rate is evidenced (priceTaxIncluded false, the CA precedent). The default language is English (en-JO);
 * the Arabic mirror at /levant_ar/ carries identical data (same S26 SKUs, same S26 Ultra 256 GB prices and stock;
 * only the BC_GROUP groupIds differ: S26 14735 vs 14746, S26 Ultra 14775 vs 14780, A57 15249 vs 15250), so this
 * service reads only the English pages. The S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml;
 * the A57 / A36 / A56 / A37 family buy pages (/smartphones/galaxy-a/.../buy/) are listed in im-sitemap.xml,
 * which also lists the A17 and S26 FE per-SKU pages. The S26 page carries no price at all (25 SKUs, Toko codeless
 * for all); S26 Ultra prices only 256 GB at 999 JOD; A57 prices 256 GB|8 GB at 409 JOD and 256 GB|12 GB at 459 JOD.
 * Flip8, Flip9 and Fold8 are not sold in Jordan at all: their family /buy/ pages are 404 (the Flip8/Fold8 per-SKU
 * buy URLs listed in im-sitemap.xml 301-redirect to those 404 family buy pages), Flip9's landing page is 404, and
 * the Flip8/Fold8 marketing landing pages answer 200 with no buy page; the newest Flip with a buy page is the
 * Flip7 (unpriced). Akamai intermittently 403s individual levant URLs (the Flip8 landing page answered 403 twice
 * before 200 on a retry); a retry answers 200/404.
 * EE, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/ee (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com). ee is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices
 * est/ee and gbr/ee are 404s (Resource not found). EE trade-in values only come from servicesv2, so EE has no exchange
 * entry. Toko taxInfos carry ee-vat-tax 24. The site's default language is Estonian (et-EE). The Flip8 / S26 / S26 Ultra
 * family buy pages are only in top_sitemap.xml (the Flip8 family slug is galaxy-flip8, not galaxy-z-flip8); the A57
 * family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml under the galaxy-a series. The S26 page
 * sells S26, S26+ and S26 FE as OPT-015 options; Pink Gold and Silver Shadow have no page price and no Toko entry
 * (skeleton) on S26/S26+/S26 Ultra, and there is no White 1 TB S26 Ultra SKU. The A57 colour axis is OPT-027, and
 * Awesome Icyblue 256 GB has no promotion price in Toko (its page promo equals the 679 € list price). A17 has no family
 * buy page (404); both the A17 5G (SM-A176B, 128 GB, offer 259 €) and the A17 LTE (SM-A175F, 128 GB, offer 219 €)
 * per-SKU pages embed schema.org offers and Toko lists them PURCHASABLE inStock; there is no 256 GB A17. The Flip9 is
 * not sold: both /smartphones/galaxy-flip9/buy/ and /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no sitemap.
 * iq_ar (Iraq, Arabic, ar-IQ RTL): the AEM siteCode and the Toko store code are both "iq_ar" (no override, the
 * ae_ar precedent): …/v2/iq_ar/products answers 200 on api.shop.samsung.com and the p1-smi CDN, …/v2/iq/products
 * answers identically and …/v2/irq/products a 503; the cart links point at shop.samsung.com/iq_ar/. The Kurdish
 * mirror at /iq_ku/ carries identical data (same S26/S26 Ultra SKUs, prices and stock; only the BC_GROUP
 * groupIds differ). Prices are IQD; Toko taxInfos carries iq-vat-tax 0.0 on every priced SKU and vatEligible is
 * false, so no VAT is added (priceTaxIncluded true). Family buy pages are listed in top_sitemap.xml; the A57 5G,
 * S26 FE and A17 5G have no family buy page (404) and no online price (per-SKU pages without offers, Toko
 * unknown). Flip8/Flip9/Fold8 are not sold (404, no sitemap entries). Evidence collected live 2026-12-12;
 * re-probes on 2026-12-14 answered Akamai 403 (broad VM-IP block).
 * IQ_KU, checked 2026-12-13: the Kurdish (Sorani) edition of the Iraq store (samsung.com/iq_ku/, ku-IQ, RTL).
 * products/stockinfo answer on api.shop.samsung.com/…/v2/iq_ku, its own store code (the sa_en/ae_ar precedent, not
 * the levant_ar/jo pattern); the buy pages' newBcStoreDomain is p1-smi-api-cdn.shop.samsung.com, which 403s for
 * iq_ku. iq_ku is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices irq/iq_ku is a
 * 404 (Resource not found) and gbr/iq_ku a 404 (StorePromoDetailsNotFound). Toko taxInfos carry iq-vat-tax 0 on
 * every priced SKU (Iraq has no VAT). The Arabic mirror at /iq_ar/ is the same store: the same codes return the
 * same prices, promotion prices and stock on /v2/iq_ar/ as on /v2/iq_ku/ (checked on S26, S26+, S26 Ultra and
 * Flip7 codes; S26 FE and A57 codes are codeless on both), so the service reads only the Kurdish pages. The S26 /
 * S26 Ultra / Flip7 family buy pages are listed only in top_sitemap.xml (19 /buy/ URLs); per-SKU pages are in
 * im-sitemap.xml. The S26 page (group 14782, 22 SKUs) sells S26 and S26+ as OPT-015 options: S26 256 GB is
 * 1,885,000 IQD, all six colours outOfStock; S26 512 GB Black / Silver Shadow / Pink Gold is 2,000,000 IQD with
 * promotion 1,435,000 IQD inStock (Sky Blue / Cobalt Violet / White unpriced); S26+ 256 GB has no price at all
 * (four colours, Toko codeless); S26+ 512 GB Pink Gold / Silver Shadow / Cobalt Violet / Black is 2,220,000 IQD
 * inStock (Sky Blue / White unpriced). The S26 Ultra (group 14789, 16 SKUs) prices 512 GB at 2,494,000 IQD with
 * promotion 1,880,000 IQD (Black outOfStock, the other five colours inStock) and 1 TB Pink Gold / Silver Shadow /
 * Cobalt Violet / Black at 3,010,000 IQD inStock (Sky Blue / White unpriced); 256 GB has no price at all. The
 * Flip7 (group 13789, 8 SKUs) prices 256 GB Blue Shadow / Jetblack at 1,570,000 IQD with promotion 1,230,000 IQD
 * and 512 GB Blue Shadow / Jetblack / Mint at 1,804,000 IQD with promotion 1,333,000 IQD, all inStock; Coralred
 * is unpriced at both storages and Mint 256 GB is unpriced. The S26 FE, A57 5G and A17 5G / A17 have no family buy
 * page at all (404): their per-SKU pages embed a schema.org Product with no offer (the A57 per-SKU /buy/ URL
 * 301-redirects to samsung.com/us/), and Toko carries no entry for any of their codes, so none of them has an
 * online price. The Flip8 and Flip9 are not sold in Iraq at all: family and buy pages are 404 and they have zero
 * sitemap entries; the newest Flip with a buy page is the Flip7. eipUse is N on the checked pages and Toko
 * carries no lowestInstallmentAmount. Since 2026-12-13 Akamai broadly 403s this VM's IP on samsung.com and
 * api.shop.samsung.com, so the iq_ku snapshot and raw cross-check were built offline from the 2026-12-13 raw
 * capture; a live re-check is still owed when the block lifts.
 * NZ, checked 2026-12-13: products/stockinfo answer on api.shop.samsung.com/…/v2/nz (the buy pages' newBcStoreDomain
 * is shop.samsung.com; newHyvStoreDomain is api.shop.samsung.com). nz is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices nzl/nz is a 404 (TradeInDeviceNotFound; an Akamai 403 block page was
 * observed once, 404 on retry) and gbr/nz a 404 (StorePromoDetailsNotFound). NZ trade-in values only come from
 * servicesv2, so NZ has no exchange entry. Toko taxInfos carry nz-gst-tax 15 (15 % GST included). The site's default
 * language is English (en-NZ). The Flip8 / S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the
 * A57 family buy page (/smartphones/galaxy-a57/buy/, not under the galaxy-a series, like AU) is listed in
 * im-sitemap.xml, which also lists the A17 and S26 FE per-SKU pages; A17 has no family buy page (404). Unlike AU, the
 * A17 per-SKU pages embed schema.org offers (A17 5G 128 GB 529 NZD inStock; A17 LTE 128 GB Black 449 NZD inStock,
 * Light Blue 279 NZD outOfStock with no Toko entry) and the S26 FE per-SKU pages embed offers too (Graphite 128 GB
 * 1,349 NZD inStock). The Flip8 carries a page-only promotion price (256 GB 2,299 NZD / promo 1,959 NZD; Toko has no
 * promotionPrice). Pink Gold SKUs have no page price and Toko answers skeleton entries for them. The Flip9 is not
 * sold (buy page 404, no sitemap entry). The b2c-sitemap.xml is a sitemap index (memory, assorted, im, da, vd) and
 * answers 403 to a bare curl once, 200 on retry. Akamai intermittently 403s individual NZ URLs; a retry answers 200.
 * SK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/sk (the buy pages' newBcStoreDomain is
 * api.shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/…/v2/sk is a 400 InvalidResourceError). sk is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices svk/sk and gbr/sk are 404s (Resource not found),
 * so SK has no exchange entry. Toko taxInfos carry sk-vat-tax 23. The site's default language is Slovak (sk-SK). The
 * Galaxy Z Flip8 / S26 / S26 Ultra family buy pages are only in top_sitemap.xml (the Flip8 family slug is
 * galaxy-z-flip8, with the Z); the A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) is in im-sitemap.xml
 * under the galaxy-a series. The S26 page sells S26, S26+ and S26 FE as OPT-015 options; Pink Gold, Silver Shadow and
 * Cobalt Violet have no page price and no Toko entry (skeleton) at S26 256 GB, Pink Gold likewise at S26+ 256 GB, and
 * Pink Gold and Sky Blue likewise at S26 Ultra 1 TB. The A57 colour axis is OPT-027 with English colour names, and
 * Awesome Navy 512 GB has no page price and no Toko entry. A17 has no family buy page (404); the A17 5G (SM-A176B,
 * 128 GB, offer 309 €, no promotion price) per-SKU page embeds a schema.org offer and Toko lists it PURCHASABLE, while
 * the A17 LTE (SM-A175F, 128 GB) per-SKU pages embed no offer and Toko has no entry; there is no 256 GB A17. The Flip9
 * is not sold: both /smartphones/galaxy-flip9/buy/ and /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no
 * sitemap. samsung.com answered Akamai 403 to this VM on 2026-12-14, so the live re-check is still owed.
 */
export const AEM_TOKO_SITES = {
  jp: { siteCode: "jp", pageRoot: "https://www.samsung.com/jp/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "exchange-api", origin: "https://p1.ecom.samsung.com", country: "jpn" } },
  ca: { siteCode: "ca", pageRoot: "https://www.samsung.com/ca/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ca is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices can/ca is a 404 (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ca_fr: { siteCode: "ca_fr", pageRoot: "https://www.samsung.com/ca_fr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ca_fr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices can/ca_fr and gbr/ca_fr are 404s (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  de: { siteCode: "de", pageRoot: "https://www.samsung.com/de/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "de is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices deu/de is a 404 (TradeInDeviceNotFound) and gbr/de a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  fr: { siteCode: "fr", pageRoot: "https://www.samsung.com/fr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "fr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices fra/fr is a 404 (TradeInDeviceNotFound) and gbr/fr a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  il: { siteCode: "il", pageRoot: "https://www.samsung.com/il/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "il is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices isr/il is a 404 (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  in: { siteCode: "in", pageRoot: "https://www.samsung.com/in/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", tradeIn: { kind: "none", reason: "in is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ind/in is a 404 (TradeInDeviceNotFound) and gbr/in a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  it: { siteCode: "it", pageRoot: "https://www.samsung.com/it/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "it is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ita/it is a 404 (TradeInDeviceNotFound) and gbr/it a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  au: { siteCode: "au", pageRoot: "https://www.samsung.com/au/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "au is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices aus/au is a 404 (TradeInDeviceNotFound) and gbr/au a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  es: { siteCode: "es", pageRoot: "https://www.samsung.com/es/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "es is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices esp/es is a 404 (TradeInDeviceNotFound) and gbr/es a 404 (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  sg: { siteCode: "sg", pageRoot: "https://www.samsung.com/sg/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "sg is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices sgp/sg is a 404 (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  tr: { siteCode: "tr", pageRoot: "https://www.samsung.com/tr/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", tradeIn: { kind: "none", reason: "tr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices tur/tr and gbr/tr are 404s (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  id: { siteCode: "id", pageRoot: "https://www.samsung.com/id/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "id is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices idn/id is a 404 (TradeInDeviceNotFound) and gbr/id a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  sa: { siteCode: "sa", pageRoot: "https://www.samsung.com/sa/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "sa is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices sau/sa is a 404 (Resource not found) and gbr/sa a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  sa_en: { siteCode: "sa_en", pageRoot: "https://www.samsung.com/sa_en/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "sa_en is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices sau/sa_en is a 404 (Resource not found) and gbr/sa_en a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ph: { siteCode: "ph", pageRoot: "https://www.samsung.com/ph/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ph is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices phl/ph is a 404 (TradeInDeviceNotFound) and gbr/ph a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  nl: { siteCode: "nl", pageRoot: "https://www.samsung.com/nl/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "exchange-api", origin: "https://p1.ecom.samsung.com", country: "nld" }, extraSitemaps: ["top_sitemap.xml"] },
  co: { siteCode: "co", pageRoot: "https://www.samsung.com/co/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "co is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices col/co and gbr/co are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  th: { siteCode: "th", pageRoot: "https://www.samsung.com/th/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "th is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices tha/th and gbr/th are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  pt: { siteCode: "pt", pageRoot: "https://www.samsung.com/pt/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "pt is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices prt/pt and gbr/pt are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  kz: { siteCode: "kz", pageRoot: "https://www.samsung.com/kz_ru/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "kz is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices kaz/kz is a 404 (TradeInDeviceNotFound) and gbr/kz a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  hr: { siteCode: "hr", pageRoot: "https://www.samsung.com/hr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "hr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices hrv/hr and gbr/hr are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  lt: { siteCode: "lt", pageRoot: "https://www.samsung.com/lt/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "lt is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ltu/lt and gbr/lt are 404s (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ua: { siteCode: "ua", pageRoot: "https://www.samsung.com/ua/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ua is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ukr/ua and gbr/ua are 404s (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  si: { siteCode: "si", pageRoot: "https://www.samsung.com/si/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "si is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices svn/si is a 404 (Resource not found) and gbr/si a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  lv: { siteCode: "lv", pageRoot: "https://www.samsung.com/lv/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "lv is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices lva/lv and gbr/lv are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  ee: { siteCode: "ee", pageRoot: "https://www.samsung.com/ee/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ee is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices est/ee and gbr/ee are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  sk: { siteCode: "sk", pageRoot: "https://www.samsung.com/sk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "sk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices svk/sk and gbr/sk are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  bg: { siteCode: "bg", pageRoot: "https://www.samsung.com/bg/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "bg is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices bgr/bg is a 404 (UnknownResourceError) and gbr/bg a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  pk: { siteCode: "pk", pageRoot: "https://www.samsung.com/pk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "pk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices pak/pk and gbr/pk are 404" }, extraSitemaps: ["top_sitemap.xml"] },
  dk: { siteCode: "dk", pageRoot: "https://www.samsung.com/dk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "dk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices dnk/dk and gbr/dk are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  pe: { siteCode: "pe", pageRoot: "https://www.samsung.com/pe/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "pe is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices per/pe and gbr/pe are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  eg: { siteCode: "eg", pageRoot: "https://www.samsung.com/eg/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "eg is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices egy/eg is a 404 and gbr/eg a 403" }, extraSitemaps: ["top_sitemap.xml"] },
  mx: { siteCode: "mx", pageRoot: "https://www.samsung.com/mx/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "mx is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices mex/mx is a 404 (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  pl: { siteCode: "pl", pageRoot: "https://www.samsung.com/pl/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "pl is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices pol/pl and gbr/pl are 404s (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ch: { siteCode: "ch", pageRoot: "https://www.samsung.com/ch/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ch is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices che/ch is a 404 (TradeInDeviceNotFound) and gbr/ch a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ch_fr: { siteCode: "ch_fr", pageRoot: "https://www.samsung.com/ch_fr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ch_fr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices che/ch_fr and gbr/ch_fr are 404s (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  be: { siteCode: "be", pageRoot: "https://www.samsung.com/be/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "exchange-api", origin: "https://p1.ecom.samsung.com", country: "bel" }, extraSitemaps: ["top_sitemap.xml"] },
  be_fr: { siteCode: "be_fr", pageRoot: "https://www.samsung.com/be_fr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "be_fr is in the buy pages' newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl), but GPV sku-devices bel/be_fr is a 404 (StorePromoDetailsNotFound) and gbr/be_fr is a 404; the Belgian price map is served only under bel/be" }, extraSitemaps: ["top_sitemap.xml"] },
  se: { siteCode: "se", pageRoot: "https://www.samsung.com/se/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "se is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices swe/se and gbr/se are 404s (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  fi: { siteCode: "fi", pageRoot: "https://www.samsung.com/fi/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "fi is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices fin/fi answers 404 (TradeInDeviceNotFound; an Akamai 403 block page was observed intermittently earlier on 2026-12-12)" }, extraSitemaps: ["top_sitemap.xml"] },
  ae: { siteCode: "ae", pageRoot: "https://www.samsung.com/ae/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ae is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices are/ae and gbr/ae are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  ae_ar: { siteCode: "ae_ar", pageRoot: "https://www.samsung.com/ae_ar/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ae_ar is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices are/ae_ar is a 404 (Resource not found) and gbr/ae_ar a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  at: { siteCode: "at", pageRoot: "https://www.samsung.com/at/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "at is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices aut/at is a 404 (TradeInDeviceNotFound) and gbr/at a 404" }, extraSitemaps: ["top_sitemap.xml"] },
  no: { siteCode: "no", pageRoot: "https://www.samsung.com/no/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "no is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices nor/no and gbr/no are 404s (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  vn: { siteCode: "vn", pageRoot: "https://www.samsung.com/vn/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "vn is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices vnm/vn is a 404 (Resource not found) and gbr/vn a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  my: { siteCode: "my", pageRoot: "https://www.samsung.com/my/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "my is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices mys/my and gbr/my are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  za: { siteCode: "za", pageRoot: "https://www.samsung.com/za/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "za is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices zaf/za is a 404 (Resource not found) and gbr/za a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  ro: { siteCode: "ro", pageRoot: "https://www.samsung.com/ro/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ro is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices rou/ro and gbr/ro are 404s (TradeInDeviceNotFound / StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  uk: { siteCode: "uk", pageRoot: "https://www.samsung.com/uk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "exchange-api", origin: "https://p1.ecom.samsung.com", country: "gbr" }, extraSitemaps: ["top_sitemap.xml"] },
  hk: { siteCode: "hk", pageRoot: "https://www.samsung.com/hk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "hk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices hkg/hk and gbr/hk are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  hk_en: { siteCode: "hk_en", pageRoot: "https://www.samsung.com/hk_en/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "hk_en is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices hkg/hk_en and gbr/hk_en are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  tw: { siteCode: "tw", pageRoot: "https://www.samsung.com/tw/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "tw is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices twn/tw is a 404 (TradeInDeviceNotFound) and gbr/tw a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  cz: { siteCode: "cz", pageRoot: "https://www.samsung.com/cz/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "cz is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices cze/cz and gbr/cz are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  cn: { siteCode: "cn", pageRoot: "https://www.samsung.com.cn/", tokoOrigin: "https://p1-smz-api-cdn.shop.samsung.com.cn", tradeIn: { kind: "none", reason: "cn is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices chn/cn is a 404 (Resource not found) and gbr/cn a 404 (StorePromoDetailsNotFound)" } },
  n_africa: { siteCode: "n_africa", pageRoot: "https://www.samsung.com/n_africa/", tokoOrigin: "https://api.shop.samsung.com", tokoSiteCode: "ma", tradeIn: { kind: "none", reason: "n_africa is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices mar/n_africa, dza/n_africa, tun/n_africa and gbr/n_africa are all 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  cl: { siteCode: "cl", pageRoot: "https://www.samsung.com/cl/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "cl is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices chl/cl and gbr/cl are 404s (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  levant_ar: { siteCode: "levant_ar", pageRoot: "https://www.samsung.com/levant_ar/", tokoOrigin: "https://api.shop.samsung.com", tokoSiteCode: "jo", tradeIn: { kind: "none", reason: "levant_ar is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices jor/jo is a 404 (UnknownResourceError), gbr/jo a 403, and p1.ecom jor a 404 (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  gr: { siteCode: "gr", pageRoot: "https://www.samsung.com/gr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "gr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices grc/gr, gr/gr and gbr/gr are 404s" }, extraSitemaps: ["top_sitemap.xml"] },
  hu: { siteCode: "hu", pageRoot: "https://www.samsung.com/hu/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "hu is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices hun/hu is a 404 (Resource not found) and gbr/hu a 404 (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  levant: { siteCode: "levant", pageRoot: "https://www.samsung.com/levant/", tokoOrigin: "https://api.shop.samsung.com", tokoSiteCode: "jo", tradeIn: { kind: "none", reason: "levant is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices jor/jo is a 404 (UnknownResourceError) on one run and a 403 on another, gbr/jo a 403/404, and p1.ecom jor a 404 (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  iq_ar: { siteCode: "iq_ar", pageRoot: "https://www.samsung.com/iq_ar/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "iq_ar is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices irq/iq_ar and gbr/iq_ar are 404s and p1.ecom exchange irq/iq_ar is a 404" }, extraSitemaps: ["top_sitemap.xml"] },
  iq_ku: { siteCode: "iq_ku", pageRoot: "https://www.samsung.com/iq_ku/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "iq_ku is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices irq/iq_ku is a 404 (Resource not found) and gbr/iq_ku a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  nz: { siteCode: "nz", pageRoot: "https://www.samsung.com/nz/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "nz is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices nzl/nz is a 404 (TradeInDeviceNotFound; an Akamai 403 block page was observed once, 404 on retry) and gbr/nz a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
} as const satisfies Record<string, AemTokoSite>;

/**
 * A Samsung.com AEM site that was checked and has no online store: a brochure site, not a storefront. It is listed
 * here on purpose, so "checked and has no store" is a positive fact instead of looking the same as "not worked on
 * yet" (a code absent from both maps). A site in this map must never gain a service, an extension or tools: there is
 * nothing online to query, and a price must never be invented for it.
 */
export type BrochureOnlySite = {
  siteCode: string;
  /** Root of the AEM pages (sitemaps, home page, product pages). */
  pageRoot: string;
  /** What the live check found instead of a store, in one sentence. */
  reason: string;
  /** ISO date the check was made (YYYY-MM-DD). */
  checked: string;
};

/**
 * UZ_UZ, checked 2026-12-12: samsung.com/uz_uz answers 200 (uz-UZ, siteCode uz_uz, currency UZS in the hidden
 * inputs only) but sells nothing online. The 7 fetched family buy pages (S26, S26 Ultra, S25, S25 Ultra,
 * galaxy-a, Flip6, Fold6) carry no price field at all in BC_GROUP (0 "price" occurrences), no stock field,
 * tradeinUse N, eipUse N, and the call to action is "Sotuv nuqtalari" (sales points, WTB), not Add to cart:
 * no Buy Now, no Add to cart and no numeric UZS amount on any fetched page. Flip8, Flip9, Fold8, the A57
 * family, the A17 family and the S26 FE family /buy/ pages are 404, and Flip8/Flip9 appear in no sitemap.
 * The per-SKU pages (A57, A17, S26 FE) answer 200 but embed no schema.org Product at all, so no offer.
 * The buy pages declare no Hybris store (newBcStoreDomain shop.samsung.com, bcNewHyvStoreDomain and
 * gpvStoreDomain empty; uz_uz is not in the newHybrisGpvTradein list). Toko products for uz, uz_uz and uz_ru
 * answer 503 (DNS failure), the p1-smi/p1-smn3 hosts 400, shop.samsung.com/uz_uz and /uz are 503, and GPV
 * sku-devices uzb/uz, uzb/uz_uz, gbr/uz and gbr/uz_uz are 404s. VAT is never mentioned. The home page only
 * links official stores ("Samsung rasmiy do'konlari") and sales points: dealer sales, not an online store.
 * The Russian mirror samsung.com/uz_ru is the same store (identical model codes, identical priceless
 * BC_GROUP), so it gets no separate market. Re-check before ever moving uz_uz to AEM_TOKO_SITES: the pages
 * are still maintained (home S26 CTA data-update-date 20260915), so a store could open later.
 * MERGE NOTE: the bd and africa_en branches add this same infrastructure with their own entries; merging
 * must union NO_ONLINE_STORE_SITES (bd + africa_en + uz_uz), not take one branch's map.
 */
/**
 * Africa_fr, checked 2026-12-12: samsung.com/africa_fr answers 200 (fr, lang fr-002, siteCode africa_fr,
 * gPriceCurrency USD — not XOF/FCFA) but sells nothing online. It is the shared French-language site for Côte
 * d'Ivoire (the reference country, GDP largest of the group) and 23 other African countries — Benin, Burkina Faso,
 * Burundi, Cameroon, Central African Republic, Chad, Comoros, Congo, DR Congo, Djibouti, Gabon, Guinea, Madagascar,
 * Mali, Mauritania, Mauritius, Mayotte, Niger, Réunion, Rwanda, Senegal, Seychelles, Togo — 24 fr-XX alternates
 * verified in top_sitemap.xml (the brief's 25th country is not corroborated there), so none of them gets a separate
 * market. top_sitemap.xml lists 7 /buy/ pages, all old (Galaxy S22, S22 Ultra, S21 5G, Fold3 5G, Flip3 5G, S24,
 * S24 Ultra); im-sitemap.xml lists 13 more (S25, S25 Ultra, S26, S26 Ultra, Flip7, Flip7 FE, Flip8, Fold7, Fold8,
 * Fold8 Ultra, Tab S12, S21 FE 5G, SmartTag) but no A57, no A17 and no S26 FE family buy page, and Flip9 appears
 * nowhere. The S26, S26 Ultra, S25 and Flip8 family buy pages answer 200, but model_price and list_price are both
 * "", tradeinUse is "N", hybrisApiJson is empty and there is no Add to cart. The S24 and S24 Ultra buy pages are
 * 404, and so are the A57, A17 and Flip9 family pages. The A57, A17 5G and S26 FE per-SKU pages answer 200 but
 * carry no priced amount at all (no FCFA, no XOF, no JSON-LD offer, list_price "" / model_price "0"). Across 16
 * fetched product pages there is not one FCFA/XOF amount, no Add to cart and no TVA/VAT mention; the home page
 * only links a store locator (/africa_fr/storelocator/): dealer sales, not an online store. Toko products for
 * africa_fr answers 503 (DNS failure, retried), the p1-smi host 400 (InvalidResourceError),
 * shop.samsung.com/africa_fr 503, GPV sku-devices civ/africa_fr is a 404 (Resource not found) and gbr/africa_fr
 * a 404 (StorePromoDetailsNotFound), and africa_fr is not in the buy pages' newHybrisGpvTradein list (uk, ie, jp,
 * be, be_fr, nl). Re-check before ever moving africa_fr to AEM_TOKO_SITES: the buy pages are still updated (S26
 * buy lastmod 2026-09-11, Flip8 buy 2026-09-01, S26 FE per-SKU 2026-08-21/24), so a store could open later. (BD and
 * africa_en are sibling brochure-only sites, checked the same day; their entries land from the market/bd and
 * market/africa_en branches — union-merge all three entries, do not drop any.)
 */
/**
 * Azerbaijan, checked 2026-12-12: samsung.com/az answers 200 (az_AZ, siteCode az, gPriceCurrency AZN) but sells
 * nothing online. The sitemaps list 430 /buy/ URLs (im-sitemap.xml + top_sitemap.xml), including current flagships
 * (Galaxy S26, S26 Ultra, Fold8, Flip8, A57, A17, S25 FE) — yet across 9 fetched pages (8 buy pages + 1 per-SKU
 * product page) there is not one AZN amount, no ₼, no schema.org Product/offer, hybrisApiJson is empty and
 * useStore is "N" everywhere. The S26 (18 SKUs), S26 Ultra (10), Fold8 (9) and Flip8 (6) family buy pages answer
 * 200 with a BC_GROUP, but their products carry no price field at all (only priceBar*UseYn flags), tradeinUse is
 * "N", eipUse is "N" and the call to action is "Where to buy" (WTB, "Haradan almaq olar"), not Add to cart. The
 * S24 Ultra /buy/ page is a 404; the S26 Ultra and Fold8 /buy/ pages 403'd once (Akamai) then answered 200 on
 * retry. Toko products for az answers 503 (DNS failure, retried 3 times, one transient Akamai 403), stockinfo 503
 * and shop.samsung.com/az 503; the p1-smi host answers 400 InvalidResourceError (the same generic 400 other
 * markets see there). GPV trade-in: az is not in the buy pages' newHybrisGpvTradein list (uk, ie, jp, be, be_fr,
 * nl), api.shop.samsung.com sku-devices aze/az and gbr/az both answer 503 (DNS failure) and p1.ecom.samsung.com
 * aze trade-in answers 403. No ƏDV (VAT) mention appears on any fetched page, and no prices exist to include VAT
 * in. Georgia is not a separate market: /az/support/ge/ holds 35 support pages only, support content under /az/.
 * Re-check before ever moving az to AEM_TOKO_SITES: the sitemaps are still updated (lastmod 2026-12-12), so a
 * store could open later. (BD and africa_en are sibling brochure-only sites, checked the same day; their entries
 * land from the market/bd and market/africa_en branches — union-merge the three entries, do not drop any.)
 */
/**
 * BA, checked 2026-12-12: samsung.com/ba answers 200 (bs-BA, siteCode ba, currency BAM) but sells nothing online.
 * The S26, S26 Ultra and Flip8 family /buy/ pages answer 200, yet their BC_GROUP products carry no price or stock
 * key at all (0 occurrences of "price"/salePrice/listPrice), their JSON-LD variants carry no offers, and the only
 * KM amounts on the pages are gift values (Google AI Pro, 206,86 KM). The A57 family /buy/ page is a 404, the A17
 * has no family /buy/ page, and the Flip9 /buy/ page is a 404 (an earlier 403 was an Akamai flake, retried to 404);
 * top_sitemap.xml lists 20 /buy/ pages and no flip9 entry, and im-sitemap.xml lists no flip9 URL at all. The A57
 * and A17 per-SKU pages answer 200 but their schema.org Product has a sku and no offer, and no KM amount at all.
 * The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no
 * tradeInText; the "Kupite odmah" (Buy now) CTA is Where-To-Buy (wtbUseYn "Y", wtb-sitecode "ba") — partner
 * retailers, not a Samsung checkout (the home page's savings footnote says the amount depends on the sales
 * partner). Toko products for ba answers 503 (DNS failure, twice) on api.shop.samsung.com, 400
 * (InvalidResourceError) on the p1-smi host, shop.samsung.com/ba is 503, and GPV sku-devices bih/ba is a 404
 * (Resource not found) and gbr/ba a 404 (StorePromoDetailsNotFound); ba is not in the newHybrisGpvTradein list.
 * Re-check before ever moving ba to AEM_TOKO_SITES: a store could open later.
 */
/**
 * LATIN_EN, checked 2026-12-12: samsung.com/latin_en answers 200 (en-419 "Samsung Caribbean", siteCode latin_en,
 * countryCode PA, currency PAB) but sells nothing online. All four sitemaps (top 282, im 656, vd 698, assorted 180
 * URLs — 1,816 in total) contain zero /buy/ pages: S26, S26 Ultra, Fold8, Fold8 Ultra and Flip8 have
 * landing/compare/specs only, Flip9 and S26 FE landings are 404, and A57/A17 exist only as per-SKU product pages
 * (the A57 family page is 404). Four fetched pages (home, S26, A57 SKU, A17 SKU) carry no priced amount at all:
 * price "", hybrisApiJson empty, no BC_GROUP, no schema.org Offer, no Buy Now, no Add to cart (the only $ amounts
 * are image-size params like $176_176_PNG$). The S26 "Buy now" is an outlink to shop.samsung.com/latin/car/ —
 * the /latin/ (Spanish) site's Caribbean shop (USD), not a latin_en store: AEM declares PAB while the shop
 * declares USD, and shop.samsung.com/latin_en is 403. Toko products for latin_en answers 503 (DNS failure),
 * the p1-smi host redirects to the US shop app, GPV sku-devices is 503 and the exchange probes 404/403, VAT is
 * never mentioned, and the home page has no store locator or where-to-buy. Re-check before ever moving latin_en
 * to AEM_TOKO_SITES: the sitemaps were last updated 2026-12-12, so a store could open later.
 */
/**
 * BD, checked 2026-12-12: samsung.com/bd answers 200 (en-BD, siteCode bd, currency ৳) but sells nothing online.
 * top_sitemap.xml lists 7 /buy/ pages, all old models (Fold5, S23 Ultra, S22, Fold3 5G, Flip3/5 5G); Flip8, Flip9,
 * A57, S26 FE, Fold7 and Flip7 are absent, Flip8 and A17 5G /buy/ pages are 404, and the S26 page is brochure-only
 * (price ""). The A17 5G and S26 FE per-SKU /buy/ pages answer 200 but carry no priced amount at all (placeholders
 * only); 9 fetched pages contain not one ৳ amount with a number, no Buy Now, no Add to cart and no shop.samsung.com
 * mention. Toko products for bd answers 503 (DNS failure), the p1-smi host 400, GPV sku-devices 404, VAT is never
 * mentioned, shop.samsung.com/bd is 503, and the home page only links a store locator: dealer sales, not an
 * online store. Re-check before ever moving bd to AEM_TOKO_SITES: the per-SKU pages are still updated
 * (latest lastmod 2026-12-02), so a store could open later.
 */
/**
 * Africa_en, checked 2026-12-12: samsung.com/africa_en answers 200 (en, siteCode africa_en, gPriceCurrency USD —
 * not NGN) but sells nothing online. It is the shared English-language site for Nigeria and 19 other African
 * countries (Angola, Botswana, Eritrea, Ethiopia, Gambia, Ghana, Kenya, Liberia, Malawi, Moçambique, Namibia,
 * Rwanda, Sierra Leone, Swaziland, Tanzania, Uganda, Zambia, Zimbabwe), so none of them gets a separate market.
 * top_sitemap.xml lists 3 /buy/ pages, all old (Galaxy S21 5G, S24, S24 Ultra); im-sitemap.xml lists 11 more
 * (S25, S25 Ultra, S26, S26 Ultra, Flip7, Flip7 FE, Flip8, Fold7, Fold8, Fold8 Ultra, Tab S12) but no A57, no
 * A17 and no S26 FE family buy page, and Flip9 appears nowhere. The S26, S26 Ultra and Flip8 family buy pages
 * answer 200, but their BC_GROUP products carry no price or stock field at all, model_price and list_price are
 * both "", tradeinUse is "N" and the call to action is "Where to buy" (WTB), not Add to cart. The A57, A17 5G,
 * Flip9 and S26 FE family buy pages are 404. The A57, A17 5G, S26 FE and S26 per-SKU pages answer 200 but carry
 * no priced amount at all (no ₦, no NGN, no JSON-LD offer, list_price ""). Across 9 fetched pages there is not
 * one NGN amount, no Buy Now, no Add to cart and no VAT mention; the home page only links a store locator:
 * dealer sales, not an online store. Toko products for africa_en answers 503 (DNS failure, retried), the p1-smi
 * host 400, shop.samsung.com/africa_en 503, GPV sku-devices nga/africa_en is a 404 (Resource not found) and
 * gbr/africa_en a 404 (StorePromoDetailsNotFound), and africa_en is not in the buy pages' newHybrisGpvTradein
 * list (uk, ie, jp, be, be_fr, nl). Re-check before ever moving africa_en to AEM_TOKO_SITES: the per-SKU pages
 * are still updated (S26 FE lastmod 2026-08-20, S26 buy 2026-09-11, Flip8 buy 2026-08-31), so a store could open
 * later. (BD is a sibling brochure-only site, checked the same day; its entry lands from the market/bd branch —
 * union-merge the two entries, do not drop either.)
 */
/**
 * UZ_RU, checked 2026-12-12: samsung.com/uz_ru answers 200 (ru-RU, lang="uz-ru", gPriceCurrency UZS) but sells
 * nothing online. Six family /buy/ pages answer 200 (S26, S26 Ultra, S25, Flip6, Fold6, Galaxy A) yet their
 * BC_GROUP carries no price for any of 67 SKUs; there is no VAT/НДС mention, no priced UZS amount and no
 * schema.org Offer anywhere, and useStore is "N", hybrisApiJson is empty, tradeinUse is "N" and eipUse is "N".
 * The Flip8, Flip9, Fold8, A57 5G, A17 5G and S26 FE family /buy/ pages are 404, and per-SKU pages (A57 Gray
 * 256 GB, A17 Black 128 GB, S26 FE Graphite 256 GB) answer 200 with no schema.org Product/Offer and no price.
 * Toko products for uz and uz_ru answer 503 (DNS failure, retried, with and without productCodes), the p1-smi
 * host 403, shop.samsung.com/uz_ru and /uz are 503, and GPV sku-devices is 503 too (the host is down). The
 * uz_uz mirror carries identical data (its S26 buy page has the same group with all 13 prices null; the
 * im-sitemaps differ by one Watch5 Pro SKU only), so this is the same brochure store in another language — but
 * uz_uz is a separate market code, recorded by its own work, not here. Re-check before ever moving uz_ru to
 * AEM_TOKO_SITES: the sitemaps were last modified 2026-12-12, so a store could open later.
 */
/**
 * AFRICA_PT, checked 2026-12-12: samsung.com/africa_pt answers 200 (pt-PT, siteCode africa_pt) but sells nothing
 * online. It is one Portuguese-language site for four countries (Angola, Mozambique, Cabo Verde, Guinea-Bissau),
 * which use four different currencies (AOA, MZN, CVE, XOF), so no single price or VAT could apply in any case.
 * The S26 and S26 Ultra family /buy/ pages answer 200 with a Buying Tool (model, storage and colour selectors)
 * yet show no price, no currency and no Buy Now / Add to cart at all — the S26 Ultra tool lists only 512 GB
 * while its FAQ lists 256 GB / 512 GB / 1 TB — and the "cheaper" FAQ mentions promotions only, never trade-in.
 * The Flip8 /buy/ page answers 200 with FAQs only and no price, and all-smartphones lists no products or prices
 * (footnotes only). top_sitemap.xml lists /buy/ pages only for older models (Tab S7 FE, S21 5G, S20, Note20,
 * S24 / S24 Ultra), none for the S26 family. Toko products for africa_pt answers 503 on api.shop.samsung.com,
 * shop.samsung.com/africa_pt is 503, and GPV sku-devices ago/africa_pt and gbr/africa_pt are both 404s.
 * Re-check before ever moving africa_pt to AEM_TOKO_SITES: a store could open later.
 */
/**
 * RS, checked 2026-12-13: samsung.com/rs answers 200 (sr-RS, siteCode rs, currency RSD) but sells nothing online.
 * The S26 (25 SKUs), S26 Ultra (12), Flip8 (6), Fold8 (9), Fold8 Ultra (9), Flip7 (6), Fold7 (8), S25 (30) and
 * S25 Ultra (18) family /buy/ pages answer 200, yet their BC_GROUP products carry no price, promotionPrice,
 * priceCurrency or stockLevelStatus key at all (0 occurrences of "price" in the Flip8/S26 Ultra/S25/Flip7/Fold8
 * pages); the only RSD amounts on the pages are gift values (Google AI Pro, 15.594 RSD) and a Google One
 * subscription (2.599 RSD/month). The A57 family /buy/ page is a 404, the A17 has no family /buy/ page, and the
 * Flip9 /buy/ page is a 404; top_sitemap.xml lists 18 /buy/ pages and no flip9/a57/a17 family entry. The A17 5G
 * (SM-A176B) and A17 4G (SM-A175F) per-SKU pages answer 200 but have no BC_GROUP and no schema.org Product/Offer
 * (only a gPriceCurrency RSD hidden field). The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the "Kupi odmah" (Buy now) CTA is Where-To-Buy
 * (addToCartCtaType "WTB", wtbUseYn "Y", wtb-sitecode "rs") — partner retailers, not a Samsung checkout. The S26
 * page's FAQ JSON-LD claims an S26 Ultra starting price of 175.000 RSD (512GB/1TB "oko" 200.000/235.000 RSD), but
 * that is marketing FAQ copy, not a store price: no SKU, no stock, "oko" means approximately, and the S26 Ultra
 * page itself carries no such price — it must not be cited as a price. Toko products for rs answers 503 (DNS
 * failure, twice) on api.shop.samsung.com, the p1-smi host answers a 200 HTML page once then 403 Access Denied
 * with no products JSON, shop.samsung.com/rs is 503, and GPV sku-devices srb/rs is a 503 (DNS failure) and
 * gbr/rs a 403; rs is not in the newHybrisGpvTradein list. No VAT rate is asserted: with no prices anywhere, no
 * VAT rate was observed. Re-check before ever moving rs to AEM_TOKO_SITES: a store could open later.
 */
/**
 * UY, checked 2026-12-13: samsung.com/uy answers 200 (es-UY, siteCode uy, currency UYU) but sells nothing online.
 * The home page says useStore "N" and carries no $U/UYU amount at all. top_sitemap.xml lists only 7 /buy/ pages and
 * all are old models (S21 5G, S22 Ultra, S22, S24 Ultra, S24, Flip3 5G, Fold3 5G); im-sitemap.xml adds only S21 FE 5G,
 * S23 Ultra and S23 /buy/ pages, also old. The S26, S26 Ultra, Flip8, Fold8 and A57 family /buy/ pages are 404s and
 * the S23 /buy/ page is a 404 too; there is no flip9 URL in either sitemap. The old /buy/ pages that do answer 200
 * (S24, S22, Flip3) carry no price at all: their BC_GROUP products have no salePrice/listPrice key (the "price"
 * occurrences are only UI flags such as priceBarCtaUseYn), no $U/UYU amount appears anywhere, hybrisApiJson is empty,
 * and the CTA is Where-To-Buy (addToCartCtaType "WTB", "Dónde comprar", wtbUseYn "Y", wtb-sitecode "uy") — partner
 * retailers, not a Samsung checkout (the home page links out to stienda.uy, a retailer). The A57, A17 and S26 FE
 * per-SKU pages answer 200 but their schema.org Product has a sku and no offer, no JSON-LD, no UYU amount, and the
 * price box is an empty template shell; useStore "N", hybrisApiJson empty, wtbUseYn "Y". The S22 page's bare
 * tradeInDiscountPrice "570" is a legacy number with no currency and no product price attached to it. Toko products
 * for uy answers 503 (DNS failure) on api.shop.samsung.com and 400 (InvalidResourceError) on the p1-smi host,
 * shop.samsung.com/uy is a 301 to the separate regional Magento storefront shop.samsung.com/latin/uy (currency USD,
 * not UYU; its category/search HTML shells carry no product prices), and GPV sku-devices ury/uy and gbr/uy are 503s
 * (DNS failure); uy is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl), /offer/mobile-trade-in/ is a
 * 404, and "IVA" appears 0 times on the home and S26 buy pages. Re-check before ever moving uy to AEM_TOKO_SITES: a
 * store could open later. The shop.samsung.com/latin/uy Magento storefront is a separate regional platform, not an
 * AEM + Toko store, and belongs to the separate "latin" batch unit — it is not evidence for an AEM uy store.
 */
/**
 * MM, checked 2026-12-12: samsung.com/mm answers 200 (my-MM, siteCode mm, currency MMK) but sells nothing online.
 * Seven family /buy/ pages answer 200 (S26, S26 Ultra, Flip8, Flip7, Fold7, Fold8, S25 Ultra), yet their BC_GROUP
 * products carry no price or stock key at all (only priceBar* Yn flags), model_price/list_price are empty, the pages
 * contain 0 MMK amounts, and their JSON-LD carries no priceCurrency or offers. The A57, S26 FE and A17 family
 * /buy/ pages are 404s (an earlier 403 on A57 and on S26 Ultra was an Akamai flake, retried to 404 and 200);
 * top_sitemap.xml lists 16 /buy/ pages, all older models (Flip4, Fold5, Tab S9, S23 Ultra, S23, S22, Fold4,
 * S22 Ultra, Tab S8, Fold3 5G, Flip3 5G, S24 Ultra, S24, Flip6, Fold6, Flip5), and im-sitemap.xml lists 11 /buy/
 * pages with still no A57, A17, S26 FE or Flip9 entry. The pages say useStore "N", hybrisApiJson is empty,
 * tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no tradeInText, and no VAT rate is stated anywhere on the
 * pages (vatUseYn is only set for co); the "Where to Buy" CTA (wTBCtaText, wtbUseYn "Y", wtb-sitecode "mm") is
 * partner retailers, not a Samsung checkout. Toko products for mm answers 503 (DNS failure, twice) on
 * api.shop.samsung.com, the p1-smi host is unreachable (curl 000), shop.samsung.com/mm is 503, and GPV
 * sku-devices mmr/mm is a 404 (Resource not found) and gbr/mm a 404 (StorePromoDetailsNotFound); mm is not in the
 * newHybrisGpvTradein list. Re-check before ever moving mm to AEM_TOKO_SITES: a store could open later.
 */
/**
 * LB, checked 2026-12-12: samsung.com/lb answers 200 (en-LB, siteCode lb, currency LBP) but sells nothing online.
 * The S26, S26 Ultra, Fold7 and Flip7 family /buy/ pages answer 200, yet their BC_GROUP products carry no price or
 * stock key at all (0 occurrences of "price"/salePrice/listPrice), their JSON-LD carries no offers, and no LBP
 * amount appears anywhere on the pages. The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the CTA is Where-To-Buy (wtbUseYn "Y",
 * addToCartCtaType "WTB") — partner retailers, not a Samsung checkout. The Flip8 family /buy/ page is a 404, but
 * its per-SKU /buy/ pages listed in im-sitemap.xml (e.g. Cream 256GB SM-F776BZWOMEA) answer 200 with the same
 * nothing: useStore "N", hybrisApiJson empty, schema.org Product with no offer, no LBP amount, 0 price keys; the
 * S26 FE per-SKU /buy/ page (Blueberry 128GB SM-S741BZVUMEA) is the same. The Flip9 family /buy/ page is a 404
 * and flip9 has 0 entries in top_sitemap.xml and 0 in im-sitemap.xml. The A57-5G family /buy/ page answered 403
 * once then 404 twice (an Akamai flake, retried to 404) and the A17-5G family /buy/ page 403 once then 404; the
 * im-sitemap lists no A57/A17 phone per-SKU buy pages, only accessories. top_sitemap.xml lists 10 family /buy/
 * pages only (S24, S24 Ultra, Flip4, Flip6, Flip7, Flip7 FE, Fold4, Fold6, Fold7, Watch7) — no S26, no Flip8/Flip9,
 * no A57/A17; im-sitemap.xml lists 358 /buy/ URLs (per-SKU) but none carries a price. No VAT rate is asserted:
 * no VAT mention was found on the home or buy pages, and there is no price for it to apply to. Toko products for
 * lb answers 400 (InvalidResourceError) on api.shop.samsung.com, the p1-smi host connection fails (its DNS
 * returns 198.18.240.216, unreachable), shop.samsung.com/lb is 503, and GPV sku-devices lbn/lb is a 404
 * (Resource not found) and gbr/lb a 404 (StorePromoDetailsNotFound); lb is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl), and /offer/trade-in/ is a 404. Re-check before ever moving lb to
 * AEM_TOKO_SITES: a store could open later.
 */
/**
 * AL, checked 2026-12-13: samsung.com/al answers 200 (sq-AL, siteCode al, currency ALL) but sells nothing online.
 * The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their BC_GROUP products (25 + 12 + 6 + 9
 * = 52 SKUs) carry no price or stock key at all (BC_GROUP "price" occurrences: 4, all priceBar UI flags), their
 * JSON-LD variants carry no offers, and the only ALL amounts on the pages are gift values (Google AI Pro for
 * 6 months, 9,938.23 ALL; Google One 1,656.37 ALL/month after the trial). The A57 and A17 family /buy/ pages are
 * 404s and the Flip9 /buy/ page is a 404; top_sitemap.xml lists 18 /buy/ pages and no a57/a17/s26-fe/flip9 entry,
 * and im-sitemap.xml lists no smartphone pages for flip9/a57/a17 at all, only their accessories. (The S24 /buy/
 * page is listed in the sitemap but answers 404 live.) The pages say useStore "N", hybrisApiJson is empty,
 * tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no tradeInText; the "Bli tani" (Buy now) CTA is
 * Where-To-Buy (wtbUseYn "Y", wtb-sitecode "al", addToCartCtaType "WTB") — partner retailers, not a Samsung
 * checkout. Toko products for al answers 503 (DNS failure) on api.shop.samsung.com (both v2/al and v2/alb), the
 * p1-smi host times out, shop.samsung.com/al is 503, and GPV sku-devices alb/al is a 404 (Resource not found)
 * and gbr/al a 404 (Resource not found); al is not in the newHybrisGpvTradein list. No VAT-inclusive device
 * price exists to state. Re-check before ever moving al to AEM_TOKO_SITES: a store could open later.
 */
/**
 * MN, checked 2026-12-13: samsung.com/mn answers 200 (mn-MN, siteCode mn, currency MNT in hidden fields only)
 * but sells nothing online. The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their
 * BC_GROUP products carry no price or stock key at all (0 occurrences of "price"/salePrice/listPrice across the
 * 8/16/6/6-entry products dicts), their JSON-LD variants carry no offers, and no page fetched (9 pages) shows
 * a single ₮ amount; the CTA is Where-To-Buy (addToCartCtaType "WTB", "Хаанаас худалдаж авах" / "Хаанаас авах
 * вэ"), not a checkout. The pages say useStore empty, hybrisApiJson empty, tradeinUse "N", eipUse "N", no
 * tradeInDiscountPrice and no tradeInText, wtbUseYn "Y", and no НӨАТ/VAT statement anywhere. The A57, A17,
 * S26 FE and Flip9 family /buy/ pages are 404s, as are /offer/mobile-trade-in/ and /offer/trade-in/. The A57
 * and A17 per-SKU /buy/ pages answer 200 but render as Where-To-Buy pages (their titles start "Хаанаас
 * худалдаж авах ..."), with no BC_GROUP and no ₮ amount. im-sitemap.xml lists 1,394 /buy/ pages, mostly old
 * models (A03/A04, S24, Watch6); current models: S26 2, Flip8 1, Fold8 2, A57 per-SKU 12, A17 per-SKU 6,
 * Flip9 0, S26 FE 0, Flip7 0, Fold7 0, S25 FE 0 (latest lastmod 2026-12-07). Toko products for mn answers 503
 * (DNS failure, twice) on api.shop.samsung.com, the p1-smi host fails to connect at all, shop.samsung.com/mn
 * is 503, and GPV sku-devices mng/mn and gbr/mn are 404s (Resource not found); mn is not in the
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl). Re-check before ever moving mn to AEM_TOKO_SITES:
 * a store could open later.
 */
/**
 * MK, checked 2026-12-12: samsung.com/mk answers 200 (mk-MK, siteCode mk, currency MKD) but sells nothing online.
 * The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their BC_GROUP products carry no price
 * key at all (0 occurrences of "price", model_price and list_price are both ""), their JSON-LD variants carry no
 * offers, and the only denar amounts on the pages are "100 дена" in the "100 days to be 100 percent convinced"
 * banner — not a price. The A57, A17, S26 FE and Flip9 family /buy/ pages are 404s (an occasional 403 is an Akamai
 * flake, retried to 404); top_sitemap.xml lists 20 /buy/ pages and no flip9, a57, a17 or s26-fe entry, and
 * im-sitemap.xml (1,392 URLs) lists no flip9 or fold9 URL at all. The A57 and A17 per-SKU pages answer 200 but
 * their schema.org Product has a sku and no offer, their salePrice appears only as an unfilled template
 * placeholder, and no MKD amount at all. The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the "Купи веднаш" (Buy now) CTA is Where-To-Buy
 * (addToCartCtaType "WTB", wtbUseYn "Y", wtb-sitecode "mk") — partner retailers, not a Samsung checkout. The buy
 * page's newHybrisGpvTradein list is ["uk", "ie", "jp", "be", "be_fr", "nl"], so mk is not in it, and there is no
 * VAT rate anywhere on the site (vatUseYn is "N" for mk). Toko products for mk answers 503 (DNS failure, three
 * times) on api.shop.samsung.com, 400 (InvalidResourceError) on the p1-smi host, shop.samsung.com/mk is 503, and
 * GPV sku-devices mkd/mk is a 404 (Resource not found) and gbr/mk a 404 (StorePromoDetailsNotFound).
 * Re-check before ever moving mk to AEM_TOKO_SITES: a store could open later.
 */
/**
 * PS, checked 2026-12-12: samsung.com/ps answers 200 (ar-PS, RTL Arabic, siteCode ps) but sells nothing online.
 * top_sitemap.xml lists 249 URLs with 14 /buy/ pages, all old models (S21 5G, S23, S23 Ultra, S24, S24 Ultra,
 * Flip3/4/5/6 5G, Fold3/4/5/6, Tab S8); im-sitemap.xml lists 177 URLs with 5 /buy/ pages (S21 FE 5G, S25,
 * S25 Ultra, Flip7, Fold7). The S26 and S26 Ultra family /buy/ pages exist live but are in neither sitemap, and
 * A57 and A17 have no family /buy/ page at all. 7 family /buy/ pages (S26, S26 Ultra, S25, S25 Ultra, Flip7,
 * Fold7, S24) and 3 per-SKU pages (A57 5G 256GB, A17 256GB, S26 FE 256GB) all answer 200, yet every one says
 * useStore "N", hybrisApiJson is empty, priceCurrency is empty, tradeinUse "N" and eipUse "N" on the buy pages,
 * the BC_GROUP products carry no price or stock key and no price-key value, and the 10 fetched pages contain
 * not one numeric amount in any currency (0 occurrences of ₪/ILS/JOD amounts); the per-SKU JSON-LD is
 * WebPage/Breadcrumb/FAQ only, with no Product offer, and VAT is never mentioned (0 occurrences). The CTA is
 * Where-To-Buy (addToCartCtaType "WTB", wTBCtaText "أماكن الشراء", wtbUseYn "Y") — partner retailers, not a
 * Samsung checkout. Toko products for ps answers 503 (DNS failure) on api.shop.samsung.com, 400
 * (InvalidResourceError) on the p1-smi host, shop.samsung.com/ps is 503, and GPV sku-devices pse/ps is a 404
 * (StorePromoDetailsNotFound) and gbr/ps a 404 (Resource not found); ps is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl). The S26 FE per-SKU page first answered 403 twice — an Akamai flake, retried to
 * 200 with the same empty result. No currency can be claimed: no priced amount exists anywhere on the site.
 * Re-check before ever moving ps to AEM_TOKO_SITES: a store could open later.
 */
export const NO_ONLINE_STORE_SITES = {
  uz_uz: {
    siteCode: "uz_uz",
    pageRoot: "https://www.samsung.com/uz_uz/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  africa_fr: {
    siteCode: "africa_fr",
    pageRoot: "https://www.samsung.com/africa_fr/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  az: {
    siteCode: "az",
    pageRoot: "https://www.samsung.com/az/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  ba: {
    siteCode: "ba",
    pageRoot: "https://www.samsung.com/ba/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  latin_en: {
    siteCode: "latin_en",
    pageRoot: "https://www.samsung.com/latin_en/",
    reason: "Brochure site: no online prices, no Toko backend, no checkout; Buy now links out to the /latin/ shop (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  bd: {
    siteCode: "bd",
    pageRoot: "https://www.samsung.com/bd/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  africa_en: {
    siteCode: "africa_en",
    pageRoot: "https://www.samsung.com/africa_en/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  uz_ru: {
    siteCode: "uz_ru",
    pageRoot: "https://www.samsung.com/uz_ru/",
    reason: "Brochure site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  africa_pt: {
    siteCode: "africa_pt",
    pageRoot: "https://www.samsung.com/africa_pt/",
    reason: "Brochure site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  rs: {
    siteCode: "rs",
    pageRoot: "https://www.samsung.com/rs/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  },
  uy: {
    siteCode: "uy",
    pageRoot: "https://www.samsung.com/uy/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  },
  mm: {
    siteCode: "mm",
    pageRoot: "https://www.samsung.com/mm/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  lb: {
    siteCode: "lb",
    pageRoot: "https://www.samsung.com/lb/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  al: {
    siteCode: "al",
    pageRoot: "https://www.samsung.com/al/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  },
  mn: {
    siteCode: "mn",
    pageRoot: "https://www.samsung.com/mn/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  },
  mk: {
    siteCode: "mk",
    pageRoot: "https://www.samsung.com/mk/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  ps: {
    siteCode: "ps",
    pageRoot: "https://www.samsung.com/ps/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
  iran: {
    siteCode: "iran",
    pageRoot: "https://www.samsung.com/iran/",
    reason: "Brochure + Where-To-Buy site: useStore N, no /buy/ pages in top/im sitemaps, per-SKU pages priceDisplayYN N / wtbUseYn Y with no offers, Toko v2/iran 503 (checked live 2026-12-15).",
    checked: "2026-12-15",
  },
} as const satisfies Record<string, BrochureOnlySite>;

/**
 * A Samsung.com AEM site whose store shell still exists but is suspended: buy pages and a store flag remain,
 * yet nothing is priced or saleable and the commerce backend does not answer. This is deliberately NOT
 * BrochureOnlySite: asserting "no online store" (never) would be false, and building a service would invent
 * prices. The status is explicit, with reason and check date, until a live re-check moves it either way.
 */
export type SuspendedSite = {
  siteCode: string;
  pageRoot: string;
  status: "suspended";
  reason: string;
  checked: string;
};

export const SUSPENDED_SITES = {
  ru: {
    siteCode: "ru",
    pageRoot: "https://www.samsung.com/ru/",
    status: "suspended",
    reason: "Store shell suspended: home useStore Y / RUB and 911 per-SKU /buy/ URLs remain, but family buy pages 404, per-SKU buy pages carry price \"\" / data-saleable=false / shopServiceYN N with no offers, and Toko v2/ru answers 403/400 (checked live 2026-12-15). Not confirmed brochure-only, so not never.",
    checked: "2026-12-15",
  },
} as const satisfies Record<string, SuspendedSite>;

export type SuspendedSiteCode = keyof typeof SUSPENDED_SITES;

/** A site code with an online store: a key of AEM_TOKO_SITES. */
export type OnlineStoreSiteCode = keyof typeof AEM_TOKO_SITES;
/** A site code checked to have no online store: a key of NO_ONLINE_STORE_SITES. */
export type BrochureOnlySiteCode = keyof typeof NO_ONLINE_STORE_SITES;
/** Every Samsung.com site code the library knows about, with a store or without one. */
export type SamsungSiteCode = OnlineStoreSiteCode | BrochureOnlySiteCode | SuspendedSiteCode;

/** An online store, as a type: the AEM + Toko storefront of one market. */
export type OnlineStore = AemTokoSite;
/**
 * The online store of a site, as a type. It is `AemTokoSite` for a storefront and `never` for a brochure-only
 * site: `OnlineStoreFor<"tr">` is a store, `OnlineStoreFor<"uz_uz">` is `never` — Uzbekistan (Uzbek edition)
 * has no online store (and `OnlineStoreFor<"africa_fr">` is `never` — Africa (French) has no online store,
 * and `OnlineStoreFor<"az">` is `never` — Azerbaijan has no online store,
 * and `OnlineStoreFor<"ba">` is `never` — Bosnia and Herzegovina has no online store,
 * and `OnlineStoreFor<"latin_en">` is `never` — Caribbean (English) has no online store,
 * and `OnlineStoreFor<"bd">` is `never` — Bangladesh has no online store,
 * and `OnlineStoreFor<"africa_en">` is `never` — Africa (English) has no online store,
 * and `OnlineStoreFor<"uz_ru">` is `never` — Uzbekistan (Russian) has no online store,
 * and `OnlineStoreFor<"africa_pt">` is `never` — Africa (Portuguese) has no online store,
 * and `OnlineStoreFor<"rs">` is `never` — Serbia has no online store,
 * and `OnlineStoreFor<"uy">` is `never` — Uruguay has no online store,
 * and `OnlineStoreFor<"mm">` is `never` — Myanmar has no online store,
 * and `OnlineStoreFor<"lb">` is `never` — Lebanon has no online store,
 * and `OnlineStoreFor<"al">` is `never` — Albania has no online store,
 * and `OnlineStoreFor<"mn">` is `never` — Mongolia has no online store,
 * and `OnlineStoreFor<"mk">` is `never` — North Macedonia has no online store,
 * and `OnlineStoreFor<"ps">` is `never` — Palestine has no online store),
 * so no value of that type can exist and no service can be built for it. Prefer this
 * over `AEM_TOKO_SITES[Code]`, which is a compile error for a missing code and cannot tell "no store" from
 * "not added yet".
 */
export type OnlineStoreFor<Code extends string> = Code extends OnlineStoreSiteCode
  ? AemTokoSite
  : Code extends SuspendedSiteCode
    ? SuspendedSite
    : never;

/** The online store of a site, at runtime: the AEM_TOKO_SITES entry, or `null` when the site has no online store. */
export function onlineStoreFor(siteCode: string): AemTokoSite | null {
  return (AEM_TOKO_SITES as Record<string, AemTokoSite | undefined>)[siteCode] ?? null;
}

/** Whether a site code is a checked brochure-only site (in NO_ONLINE_STORE_SITES). */
export function isBrochureOnlySite(siteCode: string): siteCode is BrochureOnlySiteCode {
  return siteCode in NO_ONLINE_STORE_SITES;
}

/** Whether a site code is a checked suspended store shell (in SUSPENDED_SITES). */
export function isSuspendedSite(siteCode: string): siteCode is SuspendedSiteCode {
  return siteCode in SUSPENDED_SITES;
}

/**
 * URL prefixes a SamsungHttpClient for `site` may fetch: the AEM pages, Toko `products` only and the GPV sku-devices list.
 * Toko's robots.txt disallows /*\/servicesv2, carts and checkout, so nothing else on that host is reachable, and the
 * exchange API's POST endpoints are outside the sku-devices prefix.
 */
export function aemTokoAllowList(site: AemTokoSite): string[] {
  const toko = tokoBase(site);
  const tradeIn = site.tradeIn;
  return [site.pageRoot, `${toko}/products?`, `${toko}/products/`, ...(tradeIn.kind === "exchange-api" ? [`${skuDevicesBase(tradeIn, site.siteCode)}/`] : [])];
}

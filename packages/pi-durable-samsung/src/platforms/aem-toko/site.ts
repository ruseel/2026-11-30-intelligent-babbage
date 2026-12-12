/**
 * An AEM storefront that sells through Toko Commerce (SAP Hybris). The values come from the buy page's hidden inputs:
 * `siteCode`, the Toko host the buying tool calls (COMMONMETADATA.hyblisStoreDomain) and, on GPV trade-in sites,
 * `gpvStoreDomain` with `countryIsoCode` (see `tradeIn`).
 */
import { tokoBase } from "./toko.ts";
import { skuDevicesBase } from "./gpv-exchange.ts";

/**
 * Whether the storefront has a trade-in quote tool, as a discriminated union so the absence is explicit: a market
 * declares `none` with the checked reason instead of omitting a field, so "checked and absent" cannot be confused
 * with "not checked yet" and a market that forgets the declaration fails to compile (`tradeIn` is required and
 * `AEM_TOKO_SITES` is `as const satisfies Record<string, AemTokoSite>`). The union is open to other capabilities
 * later (e.g. whether an online store exists at all); only trade-in is modelled now.
 * `gpv`: the GPV sku-devices price map on p1.ecom.samsung.com (`country` is countryIsoCode lower-cased).
 * `none`: no public GET endpoint quotes a device; `reason` records the check (the newHybrisGpvTradein list and the
 * GPV 404s).
 */
export type TradeInSupport =
  | { readonly kind: "none"; readonly reason: string }
  | { readonly kind: "gpv"; readonly origin: string; readonly country: string };
/** A GPV trade-in site's support, narrowed from TradeInSupport. */
export type GpvTradeInSupport = Extract<TradeInSupport, { kind: "gpv" }>;

export type AemTokoSite = {
  siteCode: string;
  /** Root of the AEM pages (sitemaps, home page, /buy/ pages). JP, CA, DE and UK pages live under /jp/, /ca/, /de/ and /uk/; CN pages have no site prefix. */
  pageRoot: string;
  /** Toko Commerce origin. JP, CA, DE and UK: api.shop.samsung.com; CN: newBcStoreDomain. */
  tokoOrigin: string;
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
 * DE, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/de; de is not in the newHybrisGpvTradein list;
 * sku-devices deu/de is a 404 (TradeInDeviceNotFound) and gbr/de a 404 (StorePromoDetailsNotFound). DE trade-in values only
 * come from servicesv2, so DE has no exchange entry.
 * FR, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/fr; fr is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices fra/fr is a 404 (TradeInDeviceNotFound) and gbr/fr a 404 (StorePromoDetailsNotFound).
 * FR trade-in values only come from servicesv2, so FR has no exchange entry. Toko taxInfos carry fr-vat-tax 20.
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
 * AU, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/au; au is not in the newHybrisGpvTradein list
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
 * UK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/uk; uk IS in the buying tool's
 * newHybrisGpvTradein list (["uk", "ie", "jp", "be", "be_fr", "nl"], countryIsoCode GBR) and sku-devices for gbr/uk answers
 * (359 devices for SM-F776BZKGEUB, GBP). UK discount_range is {min, max}, not JP's {recycle, fair, good, upto}, and
 * exchange_discount is {min, max} too; see gpv-exchange.ts.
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
 * PK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/pk (the buy pages' bcNewHyvStoreDomain;
 * p1-smi-api-cdn.shop.samsung.com/…/v2/pk answers identically). pk is not in the newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl); sku-devices pak/pk and gbr/pk are 404s. PK trade-in values only come from servicesv2, so PK has no exchange
 * entry. Toko taxInfos carry pk-gst-tax 17 where present, but the field is empty on many SKUs (all A57 SKUs and a subset of
 * the S26/S26+/S26 Ultra SKUs). The Flip8 is not sold in Pakistan at all (no family page, no buy page, no sitemap entry;
 * the newest Flip sold is the Flip6) and neither is the Flip9. The A57 family buy page (/smartphones/galaxy-a/galaxy-a57-5g/buy/)
 * is listed in im-sitemap.xml; A17 5G has no family buy page (404, per-SKU pages only, 256 GB only at 104.999 PKR) and the
 * S26 FE has none either (sold as an OPT-015 option of the galaxy-s26 page and through per-SKU pages whose offer price is the
 * promotion price). S26 256 GB Pink Gold and Silver Shadow, S26 Ultra 512 GB Black and Silver Shadow and A57 Navy 256 GB|12 GB
 * have no page price but Toko lists them as ARCHIVED (with a price), so a "no online price" fact must be framed as "no price
 * on the buy page". Every priced S26/S26+/S26 FE/S26 Ultra/A57 SKU carries a promotion price. Akamai intermittently 403s
 * individual PK URLs (an A17 per-SKU page); a retry answers 200.
 */
export const AEM_TOKO_SITES = {
  jp: { siteCode: "jp", pageRoot: "https://www.samsung.com/jp/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "gpv", origin: "https://p1.ecom.samsung.com", country: "jpn" } },
  ca: { siteCode: "ca", pageRoot: "https://www.samsung.com/ca/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "ca is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices can/ca is a 404 (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  de: { siteCode: "de", pageRoot: "https://www.samsung.com/de/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "de is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices deu/de is a 404 (TradeInDeviceNotFound) and gbr/de a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  fr: { siteCode: "fr", pageRoot: "https://www.samsung.com/fr/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "fr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices fra/fr is a 404 (TradeInDeviceNotFound) and gbr/fr a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  in: { siteCode: "in", pageRoot: "https://www.samsung.com/in/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", tradeIn: { kind: "none", reason: "in is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ind/in is a 404 (TradeInDeviceNotFound) and gbr/in a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  it: { siteCode: "it", pageRoot: "https://www.samsung.com/it/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "it is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices ita/it is a 404 (TradeInDeviceNotFound) and gbr/it a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  au: { siteCode: "au", pageRoot: "https://www.samsung.com/au/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "au is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices aus/au is a 404 (TradeInDeviceNotFound) and gbr/au a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  es: { siteCode: "es", pageRoot: "https://www.samsung.com/es/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "es is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices esp/es is a 404 (TradeInDeviceNotFound) and gbr/es a 404 (Resource not found)" }, extraSitemaps: ["top_sitemap.xml"] },
  tr: { siteCode: "tr", pageRoot: "https://www.samsung.com/tr/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", tradeIn: { kind: "none", reason: "tr is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices tur/tr and gbr/tr are 404s (TradeInDeviceNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  id: { siteCode: "id", pageRoot: "https://www.samsung.com/id/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "id is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices idn/id is a 404 (TradeInDeviceNotFound) and gbr/id a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  sa: { siteCode: "sa", pageRoot: "https://www.samsung.com/sa/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "sa is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices sau/sa is a 404 (Resource not found) and gbr/sa a 404 (StorePromoDetailsNotFound)" }, extraSitemaps: ["top_sitemap.xml"] },
  nl: { siteCode: "nl", pageRoot: "https://www.samsung.com/nl/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "gpv", origin: "https://p1.ecom.samsung.com", country: "nld" }, extraSitemaps: ["top_sitemap.xml"] },
  pk: { siteCode: "pk", pageRoot: "https://www.samsung.com/pk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "none", reason: "pk is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices pak/pk and gbr/pk are 404" }, extraSitemaps: ["top_sitemap.xml"] },
  uk: { siteCode: "uk", pageRoot: "https://www.samsung.com/uk/", tokoOrigin: "https://api.shop.samsung.com", tradeIn: { kind: "gpv", origin: "https://p1.ecom.samsung.com", country: "gbr" }, extraSitemaps: ["top_sitemap.xml"] },
  cn: { siteCode: "cn", pageRoot: "https://www.samsung.com.cn/", tokoOrigin: "https://p1-smz-api-cdn.shop.samsung.com.cn", tradeIn: { kind: "none", reason: "cn is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl); GPV sku-devices chn/cn is a 404 (Resource not found) and gbr/cn a 404 (StorePromoDetailsNotFound)" } },
} as const satisfies Record<string, AemTokoSite>;

/**
 * URL prefixes a SamsungHttpClient for `site` may fetch: the AEM pages, Toko `products` only and the GPV sku-devices list.
 * Toko's robots.txt disallows /*\/servicesv2, carts and checkout, so nothing else on that host is reachable, and the
 * exchange API's POST endpoints are outside the sku-devices prefix.
 */
export function aemTokoAllowList(site: AemTokoSite): string[] {
  const toko = tokoBase(site);
  const tradeIn = site.tradeIn;
  return [site.pageRoot, `${toko}/products?`, `${toko}/products/`, ...(tradeIn.kind === "gpv" ? [`${skuDevicesBase(tradeIn, site.siteCode)}/`] : [])];
}

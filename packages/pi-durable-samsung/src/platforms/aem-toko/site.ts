/**
 * An AEM storefront that sells through Toko Commerce (SAP Hybris). The values come from the buy page's hidden inputs:
 * `siteCode`, the Toko host the buying tool calls (COMMONMETADATA.hyblisStoreDomain) and, on GPV trade-in sites,
 * `gpvStoreDomain` with `countryIsoCode`.
 */
import { tokoBase } from "./toko.ts";
import { skuDevicesBase } from "./gpv-exchange.ts";

export type AemTokoSite = {
  siteCode: string;
  /** Root of the AEM pages (sitemaps, home page, /buy/ pages). JP, CA, DE and UK pages live under /jp/, /ca/, /de/ and /uk/; CN pages have no site prefix. */
  pageRoot: string;
  /** Toko Commerce origin. JP, CA, DE and UK: api.shop.samsung.com; CN: newBcStoreDomain. */
  tokoOrigin: string;
  /** GPV trade-in exchange API, only on sites in the page's newHybrisGpvTradein list. `country` is countryIsoCode lower-cased. */
  exchange?: { origin: string; country: string };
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
 */
export const AEM_TOKO_SITES = {
  jp: { siteCode: "jp", pageRoot: "https://www.samsung.com/jp/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "jpn" } },
  ca: { siteCode: "ca", pageRoot: "https://www.samsung.com/ca/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  de: { siteCode: "de", pageRoot: "https://www.samsung.com/de/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  fr: { siteCode: "fr", pageRoot: "https://www.samsung.com/fr/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  in: { siteCode: "in", pageRoot: "https://www.samsung.com/in/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  it: { siteCode: "it", pageRoot: "https://www.samsung.com/it/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  au: { siteCode: "au", pageRoot: "https://www.samsung.com/au/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  es: { siteCode: "es", pageRoot: "https://www.samsung.com/es/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  tr: { siteCode: "tr", pageRoot: "https://www.samsung.com/tr/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  id: { siteCode: "id", pageRoot: "https://www.samsung.com/id/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  sa: { siteCode: "sa", pageRoot: "https://www.samsung.com/sa/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  nl: { siteCode: "nl", pageRoot: "https://www.samsung.com/nl/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "nld" }, extraSitemaps: ["top_sitemap.xml"] },
  uk: { siteCode: "uk", pageRoot: "https://www.samsung.com/uk/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "gbr" }, extraSitemaps: ["top_sitemap.xml"] },
  cn: { siteCode: "cn", pageRoot: "https://www.samsung.com.cn/", tokoOrigin: "https://p1-smz-api-cdn.shop.samsung.com.cn" },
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
export const NO_ONLINE_STORE_SITES = {
  bd: {
    siteCode: "bd",
    pageRoot: "https://www.samsung.com/bd/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  },
} as const satisfies Record<string, BrochureOnlySite>;

/** A site code with an online store: a key of AEM_TOKO_SITES. */
export type OnlineStoreSiteCode = keyof typeof AEM_TOKO_SITES;
/** A site code checked to have no online store: a key of NO_ONLINE_STORE_SITES. */
export type BrochureOnlySiteCode = keyof typeof NO_ONLINE_STORE_SITES;
/** Every Samsung.com site code the library knows about, with a store or without one. */
export type SamsungSiteCode = OnlineStoreSiteCode | BrochureOnlySiteCode;

/** An online store, as a type: the AEM + Toko storefront of one market. */
export type OnlineStore = AemTokoSite;
/**
 * The online store of a site, as a type. It is `AemTokoSite` for a storefront and `never` for a brochure-only
 * site: `OnlineStoreFor<"tr">` is a store, `OnlineStoreFor<"bd">` is `never` — Bangladesh has no online store,
 * so no value of that type can exist and no service can be built for it. Prefer this over `AEM_TOKO_SITES[Code]`,
 * which is a compile error for a missing code and cannot tell "no store" from "not added yet".
 */
export type OnlineStoreFor<Code extends string> = Code extends OnlineStoreSiteCode ? AemTokoSite : never;

/** The online store of a site, at runtime: the AEM_TOKO_SITES entry, or `null` when the site has no online store. */
export function onlineStoreFor(siteCode: string): AemTokoSite | null {
  return (AEM_TOKO_SITES as Record<string, AemTokoSite | undefined>)[siteCode] ?? null;
}

/** Whether a site code is a checked brochure-only site (in NO_ONLINE_STORE_SITES). */
export function isBrochureOnlySite(siteCode: string): siteCode is BrochureOnlySiteCode {
  return siteCode in NO_ONLINE_STORE_SITES;
}

/**
 * URL prefixes a SamsungHttpClient for `site` may fetch: the AEM pages, Toko `products` only and the GPV sku-devices list.
 * Toko's robots.txt disallows /*\/servicesv2, carts and checkout, so nothing else on that host is reachable, and the
 * exchange API's POST endpoints are outside the sku-devices prefix.
 */
export function aemTokoAllowList(site: AemTokoSite): string[] {
  const toko = tokoBase(site);
  return [site.pageRoot, `${toko}/products?`, `${toko}/products/`, ...(site.exchange ? [`${skuDevicesBase(site.exchange, site.siteCode)}/`] : [])];
}

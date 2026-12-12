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
 * MX, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/mx; mx is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl); sku-devices mex/mx is a 404 (TradeInDeviceNotFound) and gbr/mx a 404 (StorePromoDetailsNotFound).
 * MX trade-in values only come from servicesv2, so MX has no exchange entry. Toko taxInfos carry mx-vat-tax 16. The MX
 * sitemap.xml and some buy pages answer 403 to a bare curl without a browser User-Agent (Akamai); with one they answer 200,
 * though occasional 403s still occur and need a retry. There is no galaxy-a57-5g family buy page in Mexico (404); the A57
 * and A17 are sold from per-SKU pages only, whose schema.org Product has a sku but no offer.
 * UK, checked 2026-12-12: products/stockinfo answer on api.shop.samsung.com/…/v2/uk; uk IS in the buying tool's
 * newHybrisGpvTradein list (["uk", "ie", "jp", "be", "be_fr", "nl"], countryIsoCode GBR) and sku-devices for gbr/uk answers
 * (359 devices for SM-F776BZKGEUB, GBP). UK discount_range is {min, max}, not JP's {recycle, fair, good, upto}, and
 * exchange_discount is {min, max} too; see gpv-exchange.ts.
 */
export const AEM_TOKO_SITES = {
  jp: { siteCode: "jp", pageRoot: "https://www.samsung.com/jp/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "jpn" } },
  ca: { siteCode: "ca", pageRoot: "https://www.samsung.com/ca/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  de: { siteCode: "de", pageRoot: "https://www.samsung.com/de/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  fr: { siteCode: "fr", pageRoot: "https://www.samsung.com/fr/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  in: { siteCode: "in", pageRoot: "https://www.samsung.com/in/", tokoOrigin: "https://p1-smi-api-cdn.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  it: { siteCode: "it", pageRoot: "https://www.samsung.com/it/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  mx: { siteCode: "mx", pageRoot: "https://www.samsung.com/mx/", tokoOrigin: "https://api.shop.samsung.com", extraSitemaps: ["top_sitemap.xml"] },
  uk: { siteCode: "uk", pageRoot: "https://www.samsung.com/uk/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "gbr" }, extraSitemaps: ["top_sitemap.xml"] },
  cn: { siteCode: "cn", pageRoot: "https://www.samsung.com.cn/", tokoOrigin: "https://p1-smz-api-cdn.shop.samsung.com.cn" },
} as const satisfies Record<string, AemTokoSite>;

/**
 * URL prefixes a SamsungHttpClient for `site` may fetch: the AEM pages, Toko `products` only and the GPV sku-devices list.
 * Toko's robots.txt disallows /*\/servicesv2, carts and checkout, so nothing else on that host is reachable, and the
 * exchange API's POST endpoints are outside the sku-devices prefix.
 */
export function aemTokoAllowList(site: AemTokoSite): string[] {
  const toko = tokoBase(site);
  return [site.pageRoot, `${toko}/products?`, `${toko}/products/`, ...(site.exchange ? [`${skuDevicesBase(site.exchange, site.siteCode)}/`] : [])];
}

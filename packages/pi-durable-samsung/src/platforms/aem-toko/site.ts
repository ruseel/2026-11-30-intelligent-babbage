/**
 * An AEM storefront that sells through Toko Commerce (SAP Hybris). The values come from the buy page's hidden inputs:
 * `siteCode`, the Toko host the buying tool calls (COMMONMETADATA.hyblisStoreDomain) and, on GPV trade-in sites,
 * `gpvStoreDomain` with `countryIsoCode`.
 */
import { tokoBase } from "./toko.ts";
import { skuDevicesBase } from "./gpv-exchange.ts";

export type AemTokoSite = {
  siteCode: string;
  /** Root of the AEM pages (sitemaps, home page, /buy/ pages). JP pages live under /jp/; CN pages have no site prefix. */
  pageRoot: string;
  /** Toko Commerce origin. JP: bcNewHyvStoreDomain, which the buying tool swaps in for jp; CN: newBcStoreDomain. */
  tokoOrigin: string;
  /** GPV trade-in exchange API, only on sites in the page's newHybrisGpvTradein list. `country` is countryIsoCode lower-cased. */
  exchange?: { origin: string; country: string };
};

/** Checked by GET on 2026-12-11: Toko products/stockinfo answer on both hosts; sku-devices answers for jpn/jp (gbr/jp is a 404). */
export const AEM_TOKO_SITES = {
  jp: { siteCode: "jp", pageRoot: "https://www.samsung.com/jp/", tokoOrigin: "https://api.shop.samsung.com", exchange: { origin: "https://p1.ecom.samsung.com", country: "jpn" } },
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

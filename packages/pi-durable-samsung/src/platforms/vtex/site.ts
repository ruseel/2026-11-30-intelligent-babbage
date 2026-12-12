/**
 * A VTEX storefront (Samsung Brazil's Loja Online, shop.samsung.com/br). Unlike the AEM + Toko markets, the storefront
 * is VTEX IO (account `samsungbr`): product pages are `shop.samsung.com/br/<linkText>/p`, prices and stock come from
 * VTEX's public catalog search API, and the product list comes from the shop's own sitemap tree. Prices are BRL
 * consumer prices: Brazilian taxes (ICMS, PIS/COFINS, IPI) are embedded in the price, there is no VAT-style taxInfos
 * breakdown (the offer's `Tax` is 0.0), and a Pix payment at sight is 10 % below the card price when the SKU is in stock.
 * Trade-in is Troca Smart (Trocafone): the PDP's runtime data carries a general `trocafoneMaxValue`; per-device values
 * only appear in the interactive Troca Smart flow, so there is no trade-in tool.
 */
import type { SamsungHttpClient } from "../../core/http.ts";

export type VtexSite = {
  siteCode: string;
  /** Root of the VTEX storefront (product pages, sitemap, catalog API). */
  shopRoot: string;
  /** Root of the www.samsung.com marketing pages (product landing pages; the store itself lives on shop.*). */
  pageRoot: string;
  /** VTEX account behind the storefront (samsungbrshop assets, samsungbr store). */
  account: string;
};

/**
 * Checked live 2026-12-12: the shop sitemap index and product sitemaps answer 200; the public catalog search API
 * (`/api/catalog_system/pub/products/search`) answers on `fq=productId:`, `fq=skuId:` and
 * `fq=alternateIds_RefId:`; the full-text `_q=` search is fuzzy (a Flip8 query returns A57 first). The Toko
 * products endpoint `api.shop.samsung.com/tokocommercewebservices/v2/br` answers 503 (DNS failure) — Brazil has no
 * Toko storefront — and `www.samsung.com/br/smartphones/galaxy-z-flip8/buy/` is a 404: the AEM buy pages do not exist
 * for Brazil. The PDP HTML embeds the productId and the Troca Smart max value in its `__RUNTIME__` JSON.
 * shop.samsung.com/robots.txt disallows /*\/cart, /*\/checkout, /*\/servicesv2 and /*\/tokowebservices; the public
 * catalog search API and the sitemaps are not disallowed.
 */
export const VTEX_SITES = {
  br: { siteCode: "br", shopRoot: "https://shop.samsung.com/br/", pageRoot: "https://www.samsung.com/br/", account: "samsungbr" },
} as const satisfies Record<string, VtexSite>;

/** URL prefixes a SamsungHttpClient for `site` may fetch: the shop pages, sitemap and public catalog search API (all under shopRoot), and the www.samsung.com marketing pages. */
export function vtexAllowList(site: VtexSite): string[] {
  return [site.shopRoot, site.pageRoot];
}

export type { SamsungHttpClient };

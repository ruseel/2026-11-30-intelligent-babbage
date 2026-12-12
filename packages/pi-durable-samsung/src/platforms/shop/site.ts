/**
 * A Samsung Shop storefront (shop.samsung.com/<site>): the osCommerce-style shop Samsung runs for smaller European
 * stores, not an AEM + Toko storefront. Product pages are per-variant (`shop.samsung.com/ie/galaxy-z-flip8-mint-256gb`),
 * the product list comes from the shop's own sitemap tree, and prices and stock come from the page itself (schema.org
 * Product JSON-LD plus the price block); there is no catalog API and no Toko storefront.
 */
import type { SamsungHttpClient } from "../../core/http.ts";

export type ShopSite = {
  siteCode: string;
  /** Root of the shop (product pages, sitemap). */
  shopRoot: string;
  /** Root of the www.samsung.com marketing pages (the store itself lives on shop.*). */
  pageRoot: string;
};

/**
 * Checked live 2026-12-12: the shop sitemap index (`shop.samsung.com/ie/sitemap.xml`) lists `xmlsitemap/products1`
 * and `xmlsitemap/products2` (plus categories, pages, other, blog — skipped); every Galaxy variant is its own page
 * (Flip8 Mint/Graphite/Cream/Pink x 256/512 GB; S26, S26+, S26 Ultra, S26 FE, A57, A17 5G). The www.samsung.com/ie
 * marketing pages link out to the shop: `/smartphones/galaxy-z-flip8/buy/` 301-redirects to
 * `shop.samsung.com/ie/galaxy-z-flip8`, while `/smartphones/galaxy-s26/buy/` and the A-family `/buy/` pages are 404s —
 * Ireland has no AEM buy pages. `api.shop.samsung.com/tokocommercewebservices/v2/ie/products` answers 400
 * UnsupportedLanguageError, and the GPV sku-devices endpoints for gbr/ie (StorePromoDetailsNotFound) and irl/ie (404)
 * have no price map — Ireland has no Toko storefront and no GPV trade-in map, even though "ie" is in the www buying
 * tool's newHybrisGpvTradein list. Prices are EUR consumer prices: the shop's terms say "All prices are stated
 * inclusive of valued added tax (VAT) at the relevant rate at the time of purchase (currently 23%)".
 * shop.samsung.com/robots.txt disallows account, checkout, cart and compare paths; product pages and sitemaps are
 * not disallowed. Akamai intermittently 403s individual shop URLs; a retry answers 200.
 */
export const SHOP_SITES = {
  ie: { siteCode: "ie", shopRoot: "https://shop.samsung.com/ie/", pageRoot: "https://www.samsung.com/ie/" },
} as const satisfies Record<string, ShopSite>;

/** URL prefixes a SamsungHttpClient for `site` may fetch: the shop pages and sitemap, and the www.samsung.com marketing pages. */
export function shopAllowList(site: ShopSite): string[] {
  return [site.shopRoot, site.pageRoot];
}

export type { SamsungHttpClient };

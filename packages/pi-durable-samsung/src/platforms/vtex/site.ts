/**
 * A VTEX storefront (Samsung Brazil's Loja Online, shop.samsung.com/br, and Samsung Argentina's Tienda Online,
 * shop.samsung.com/ar). Unlike the AEM + Toko markets, the storefront is VTEX IO: product pages are
 * `shop.samsung.com/<site>/<linkText>/p`, prices and stock come from VTEX's public catalog search API, and the
 * product list comes from the shop's own sitemap tree. Prices are consumer prices with local taxes embedded in the
 * price, there is no VAT-style taxInfos breakdown (the offer's `Tax` is 0.0), and card installments go to 24x
 * interest-free in Argentina (18x in Brazil); Brazil also has a Pix at-sight price 10 % below the card price when
 * the SKU is in stock, Argentina has none.
 * Trade-in is notice-only on every VTEX site (Troca Smart in Brazil, Plan Canje in Argentina): the PDP/catalog
 * carries a general notice (a maximum value in Brazil, a maximum saving percentage in Argentina) and per-device
 * values only appear in the interactive trade-in flow, so there is no trade-in quote tool.
 */
import type { SamsungHttpClient } from "../../core/http.ts";

export type VtexSite = {
  siteCode: string;
  /** Root of the VTEX storefront (product pages, sitemap, catalog API). */
  shopRoot: string;
  /** Root of the www.samsung.com marketing pages (product landing pages; the store itself lives on shop.*). */
  pageRoot: string;
  /** VTEX account behind the storefront (samsungbr / samsungar). */
  account: string;
  /** Trade-in support: notice-only on every VTEX site (a general maximum, never a per-device quote). Required, so
   *  a market that forgets the declaration fails to compile (`VTEX_SITES` is `as const satisfies Record<string, VtexSite>`). */
  tradeIn: { readonly kind: "notice"; readonly program: "Troca Smart" | "Plan Canje"; readonly reason: string };
};

/**
 * Checked live 2026-12-12: the shop sitemap index and product sitemaps answer 200; the public catalog search API
 * (`/api/catalog_system/pub/products/search`) answers on `fq=productId:`, `fq=skuId:` and
 * `fq=alternateIds_RefId:`; the full-text `_q=` search is fuzzy (a Flip8 query returns S26 Ultra first). The Toko
 * products endpoint `api.shop.samsung.com/tokocommercewebservices/v2/br` answers 503 (DNS failure) — Brazil has no
 * Toko storefront — and `www.samsung.com/br/smartphones/galaxy-z-flip8/buy/` is a 404: the AEM buy pages do not exist
 * for Brazil. The PDP HTML embeds the productId and the Troca Smart max value in its `__RUNTIME__` JSON.
 * shop.samsung.com/robots.txt disallows /*\/cart, /*\/checkout, /*\/servicesv2 and /*\/tokowebservices; the public
 * catalog search API and the sitemaps are not disallowed.
 *
 * Argentina, checked live 2026-12-12: same VTEX shape, account `samsungar`, shopRoot `shop.samsung.com/ar/`.
 * Differences from Brazil: (a) the sitemap index lists product sitemaps at `shop.samsung.com/sitemap/product-0.xml`
 * (which answers 503, DNS failure) while the working copy lives at `shop.samsung.com/ar/sitemap/product-0.xml`
 * (771 URLs, lastmod 2026-12-11); (b) that sitemap's product URLs carry no `/ar/` segment
 * (`https://shop.samsung.com/<linkText>/p`, which itself answers 503) — the service rewrites them to the shopRoot
 * form, which answers 200; (c) catalog variation names are Spanish (`Color`, `Memoria`, not `Cor`/`Memória`);
 * (d) there is no Pix price and no `trocafoneMaxValue` in the PDP runtime; the Plan Canje notice is the catalog
 * product's `text_shelf` ("Ahorrá hasta N% con Plan Canje", e.g. 44 % on the S26 Ultra) and `Tipo de TradeIn`
 * `Single-device`; (e) card installments go to 24x interest-free; (f) prices are ARS consumer prices with IVA
 * (21 %) embedded — the listing pages show "Precio sin impuestos nacionales" ≈ price / 1.21 (e.g. S26 Ultra
 * $2.799.999 → $2.314.049) — and the catalog offer's `Tax` is 0.0, like Brazil; (g) the Galaxy Z Flip8 and Flip9
 * are not sold at all (shop PDP 404, www.samsung.com/ar/smartphones/galaxy-z-flip8/ 404, no sitemap entry, catalog
 * RefId SM-F776… answers []); the current Flip is the Flip7 (512 GB only, $2.399.999, all four colours out of stock
 * on 2026-12-12); (h) the S26+ lives at linkText `galaxy-s26-` (trailing dash) — it has no "plus" slug word, so a
 * "galaxy s26 plus" name search finds nothing and only a model-code lookup (SM-S947…) resolves it.
 * shop.samsung.com/ar/robots.txt disallows `*?_q=*` and `*?workspace=*` only; the catalog API and sitemaps are not disallowed.
 */
export const VTEX_SITES = {
  br: { siteCode: "br", shopRoot: "https://shop.samsung.com/br/", pageRoot: "https://www.samsung.com/br/", account: "samsungbr", tradeIn: { kind: "notice", program: "Troca Smart", reason: "per-device values only appear in the interactive Troca Smart (Trocafone) flow; the PDP carries only a general trocafoneMaxValue, and there is no public per-device quote endpoint" } },
  ar: { siteCode: "ar", shopRoot: "https://shop.samsung.com/ar/", pageRoot: "https://www.samsung.com/ar/", account: "samsungar", tradeIn: { kind: "notice", program: "Plan Canje", reason: "per-device values only appear in the interactive Plan Canje flow (/plan-canje); the catalog carries only a general text_shelf maximum saving percentage, and there is no public per-device quote endpoint" } },
} as const satisfies Record<string, VtexSite>;

/** URL prefixes a SamsungHttpClient for `site` may fetch: the shop pages, sitemap and public catalog search API (all under shopRoot), and the www.samsung.com marketing pages. */
export function vtexAllowList(site: VtexSite): string[] {
  return [site.shopRoot, site.pageRoot];
}

export type { SamsungHttpClient };

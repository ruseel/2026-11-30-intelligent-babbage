/** Offline routes for the BR service: shop sitemap tree, PDP pages and catalog search fixtures. */
import { readFileSync } from "node:fs";
import { routedFetch } from "./fake-aem-toko.ts";

export const fixture = (name: string) => readFileSync(new URL(`./fixtures/vtex/${name}`, import.meta.url), "utf8");

export const BR_SHOP = "https://shop.samsung.com/br/";
export const AR_SHOP = "https://shop.samsung.com/ar/";
const CAT = `${BR_SHOP}api/catalog_system/pub/products/search?`;
const AR_CAT = `${AR_SHOP}api/catalog_system/pub/products/search?`;

const PDP = (link: string): [string, [number, string]] => [`${BR_SHOP}${link}/p`, [200, fixture(`br-pdp-${link}.html`)]];
const CATALOG = (productId: string, link: string): [string, [number, string]] => [`${CAT}fq=productId:${productId}`, [200, fixture(`br-catalog-${link}.json`)]];
const AR_PDP = (link: string): [string, [number, string]] => [`${AR_SHOP}${link}/p`, [200, fixture(`ar-pdp-${link}.html`)]];
const AR_CATALOG = (productId: string, link: string): [string, [number, string]] => [`${AR_CAT}fq=productId:${productId}`, [200, fixture(`ar-catalog-${link}.json`)]];

export const brRoutes = (): Record<string, [number, string]> => ({
  [`${BR_SHOP}sitemap.xml`]: [200, fixture("br-sitemap.xml")],
  [`${BR_SHOP}sitemap/product-0.xml`]: [200, fixture("br-product-0.xml")],
  [`${BR_SHOP}sitemap/product-1.xml`]: [200, fixture("br-product-1.xml")],
  ...Object.fromEntries([
    PDP("galaxy-z-flip8"),
    PDP("galaxy-z-flip8-512gb"),
    PDP("galaxy-s26"),
    PDP("galaxy-s26-512gb"),
    PDP("galaxy-s26-fe"),
    PDP("galaxy-s26-fe-256gb"),
    PDP("galaxy-a57"),
    PDP("galaxy-a57-256gb"),
    PDP("galaxy-a17-5g"),
    PDP("galaxy-a17-5g-256gb"),
    PDP("galaxy-a17"),
  ]),
  ...Object.fromEntries([
    CATALOG("12616", "galaxy-z-flip8"),
    CATALOG("12614", "galaxy-z-flip8-512gb"),
    CATALOG("11144", "galaxy-s26"),
    CATALOG("11145", "galaxy-s26-512gb"),
    CATALOG("13321", "galaxy-s26-fe"),
    CATALOG("13324", "galaxy-s26-fe-256gb"),
    CATALOG("11738", "galaxy-a57"),
    CATALOG("11739", "galaxy-a57-256gb"),
    CATALOG("9723", "galaxy-a17-5g"),
    CATALOG("9724", "galaxy-a17-5g-256gb"),
    CATALOG("9720", "galaxy-a17"),
  ]),
  [`${CAT}fq=alternateIds_RefId:SM-F776BZKXZTO`]: [200, fixture("br-catalog-galaxy-z-flip8-512gb.json")],
  // Any other catalog query (e.g. an unknown model code) answers an empty list, as VTEX does.
  [`${CAT}*`]: [200, "[]"],
});

/** Offline routes for the AR service: the sitemap index lists the product sitemap under the bare shop host (as live),
 *  the service rewrites it to the shopRoot form; product URLs in the sitemap carry no /ar/ segment (as live). */
export const arRoutes = (): Record<string, [number, string]> => ({
  [`${AR_SHOP}sitemap.xml`]: [200, fixture("ar-sitemap.xml")],
  [`${AR_SHOP}sitemap/product-0.xml`]: [200, fixture("ar-product-0.xml")],
  ...Object.fromEntries([
    AR_PDP("galaxy-z-flip7"),
    AR_PDP("galaxy-s26"),
    AR_PDP("galaxy-s26-"),
    AR_PDP("galaxy-s26-ultra"),
    AR_PDP("galaxy-s26-fe"),
    AR_PDP("galaxy-a57-5g"),
    AR_PDP("galaxy-a17-5g"),
    AR_PDP("galaxy-a17"),
  ]),
  ...Object.fromEntries([
    AR_CATALOG("1237329", "galaxy-z-flip7"),
    AR_CATALOG("1237718", "galaxy-s26"),
    AR_CATALOG("1237717", "galaxy-s26-"),
    AR_CATALOG("1237715", "galaxy-s26-ultra"),
    AR_CATALOG("1237960", "galaxy-s26-fe"),
    AR_CATALOG("1237807", "galaxy-a57-5g"),
    AR_CATALOG("1237510", "galaxy-a17-5g"),
    AR_CATALOG("1237681", "galaxy-a17"),
  ]),
  [`${AR_CAT}fq=alternateIds_RefId:SM-S947BZKLARO`]: [200, fixture("ar-catalog-galaxy-s26-.json")],
  [`${AR_CAT}fq=alternateIds_RefId:SM-S948BZKLARO`]: [200, fixture("ar-catalog-galaxy-s26-ultra.json")],
  // Any other catalog query (e.g. an unknown model code) answers an empty list, as VTEX does.
  [`${AR_CAT}*`]: [200, "[]"],
});

export { routedFetch };

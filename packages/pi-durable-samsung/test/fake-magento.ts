/** Offline routes for the LATIN and PY services: listing pages, PDP pages and catalogsearch fixtures. */
import { readFileSync } from "node:fs";
import { routedFetch } from "./fake-aem-toko.ts";

export { routedFetch };

export const fixture = (name: string) => readFileSync(new URL(`./fixtures/magento/${name}`, import.meta.url), "utf8");

export const EC_SHOP = "https://shop.samsung.com/latin/ecu/ec/";
export const LATIN_ROOT = "https://www.samsung.com/latin/";

const PDP = (link: string): [string, [number, string]] => [`${EC_SHOP}${link}.html`, [200, fixture(`latin-pdp-${link}.html`)]];

/** Offline routes for the LATIN service: the category page lists all 10 phones; PDPs carry prices, colours and
 *  (S26/S26+/S26 Ultra/A57) the Rapicart trade-in table; catalogsearch answers model-code lookups. */
export const latinRoutes = (): Record<string, [number, string]> => ({
  [`${EC_SHOP}shop/smartphones.html`]: [200, fixture("latin-category.html")],
  ...Object.fromEntries([
    PDP("galaxy-s26-5g-512gb-ec"),
    PDP("galaxy-s26-5g-512gb"),
    PDP("galaxy-s26-ultra-5g-512gb"),
    PDP("galaxy-z-flip8-256gb"),
    PDP("galaxy-a57-5g-12gb-256gb"),
  ]),
  [`${EC_SHOP}catalogsearch/result/?q=SM-S947BZKKGTO`]: [200, fixture("latin-search-s26plus.html")],
  // Any other catalogsearch query (e.g. an unknown model code) answers an empty list, as the shop does.
  [`${EC_SHOP}catalogsearch/result/?q=*`]: [200, fixture("latin-search-empty.html")],
});

export const PY_SHOP = "https://shop.samsung.com/latin/py/";
export const PY_ROOT = "https://www.samsung.com/py/";

const PY_PDP = (link: string): [string, [number, string]] => [`${PY_SHOP}${link}.html`, [200, fixture(`py-pdp-${link}.html`)]];

/** Offline routes for the PY service: the shop home page lists phones plus non-phones (filtered out);
 *  PDPs carry PYG prices, AEC.SUPER colours and "Sin Stock"; catalogsearch answers empty. */
export const pyRoutes = (): Record<string, [number, string]> => ({
  [PY_SHOP]: [200, fixture("py-home.html")],
  ...Object.fromEntries([
    PY_PDP("galaxy-s25-5g-256gb-py"),
    PY_PDP("galaxy-s25-ultra-5g-256gb-py"),
    PY_PDP("galaxy-z-flip7-5g-512gb-py"),
    PY_PDP("galaxy-a56-5g-8gb-256gb-py"),
    PY_PDP("galaxy-a36-5g-8gb-256gb"),
  ]),
  [`${PY_SHOP}catalogsearch/result/?q=*`]: [200, fixture("py-search-empty.html")],
});

/** Offline routes for the IE service: shop sitemap tree and product pages. */
import { readFileSync } from "node:fs";
import { routedFetch } from "./fake-aem-toko.ts";

export const fixture = (name: string) => readFileSync(new URL(`./fixtures/shop/${name}`, import.meta.url), "utf8");

export const IE_SHOP = "https://shop.samsung.com/ie/";

const PDP = (slug: string): [string, [number, string]] => [`${IE_SHOP}${slug}`, [200, fixture(`ie-pdp-${slug}.html`)]];

export const ieRoutes = (): Record<string, [number, string]> => ({
  [`${IE_SHOP}sitemap.xml`]: [200, fixture("ie-sitemap.xml")],
  [`${IE_SHOP}xmlsitemap/products1`]: [200, fixture("ie-products1.xml")],
  [`${IE_SHOP}xmlsitemap/products2`]: [200, fixture("ie-products2.xml")],
  ...Object.fromEntries([
    PDP("galaxy-z-flip8-mint-256gb"),
    PDP("galaxy-z-flip8-graphite-512gb"),
    PDP("galaxy-s26-black-256gb"),
    PDP("galaxy-s26-plus-black-512gb"),
    PDP("galaxy-s26-fe-pistachio-128-gb"),
    PDP("galaxy-a57-5g-awesome-navy-256-gb"),
    PDP("galaxy-a57-5g-awesome-grey-128-gb"),
    PDP("galaxy-a17-5g-black-128gb"),
    PDP("galaxy-a17-5g-blue-128gb"),
  ]),
});

export { routedFetch };

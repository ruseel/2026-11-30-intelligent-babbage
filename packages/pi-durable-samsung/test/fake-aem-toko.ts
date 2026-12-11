/** Offline routes for the JP and CN services: sitemap tree, home page, buy pages, Toko and sku-devices fixtures. */
import { readFileSync } from "node:fs";

export const fixture = (name: string) => readFileSync(new URL(`./fixtures/aem-toko/${name}`, import.meta.url), "utf8");

/** Exact URL → [status, body]; a route ending in "*" matches by prefix. Records every URL asked for. */
export function routedFetch(routes: Record<string, [number, string]>) {
  const asked: string[] = [];
  const fetch = async (input: RequestInfo | URL) => {
    const url = String(input);
    asked.push(url);
    const hit = routes[url] ?? Object.entries(routes).find(([k]) => k.endsWith("*") && url.startsWith(k.slice(0, -1)))?.[1];
    const [status, body] = hit ?? [404, "not found"];
    return new Response(body, { status });
  };
  return { fetch: fetch as typeof globalThis.fetch, asked };
}

export const JP_ROOT = "https://www.samsung.com/jp/";
export const CN_ROOT = "https://www.samsung.com.cn/";

export const jpRoutes = (): Record<string, [number, string]> => ({
  [`${JP_ROOT}sitemap.xml`]: [200, fixture("jp-sitemap.xml")],
  [`${JP_ROOT}b2c-sitemap.xml`]: [200, fixture("jp-b2c-sitemap.xml")],
  [`${JP_ROOT}im-sitemap.xml`]: [200, fixture("jp-im-sitemap.xml")],
  [JP_ROOT]: [200, fixture("jp-home.html")],
  [`${JP_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("jp-buy-galaxy-z-flip8.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?*": [200, fixture("jp-products-simple-info.json")],
  "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/sku-devices/jp/SM-F776QLGASJP": [200, fixture("jp-sku-devices-SM-F776QLGASJP.json")],
});

export const cnRoutes = (): Record<string, [number, string]> => ({
  [`${CN_ROOT}sitemap.xml`]: [200, fixture("cn-sitemap.xml")],
  [`${CN_ROOT}b2c-sitemap.xml`]: [200, fixture("cn-b2c-sitemap.xml")],
  [`${CN_ROOT}im-sitemap.xml`]: [200, fixture("cn-im-sitemap.xml")],
  [CN_ROOT]: [200, fixture("cn-home.html")],
  [`${CN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("cn-buy-galaxy-z-flip8.html")],
  "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products?*": [200, fixture("cn-products-simple-info.json")],
});

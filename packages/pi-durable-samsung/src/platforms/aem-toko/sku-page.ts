/**
 * A per-SKU AEM product page (…/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/). Models a store sells
 * without a family /buy/ page (CA's Galaxy A and S FE phones) have only these; they carry no BC_GROUP, but embed a
 * schema.org Product (JSON-LD) with the SKU's offer, under schema.org's names.
 */
import { SamsungLookupError } from "../../core/errors.ts";

/** schema.org Offer as the page writes it: price is a string, availability a bare word such as "inStock". */
export type SkuPageOffer = { price?: string; priceCurrency?: string; availability?: string; url?: string };
export type SkuPageProduct = { name: string; sku: string; offers?: SkuPageOffer };

/** The page's schema.org Product with a sku; throws `no_data` when there is none. */
export function parseSkuPage(html: string, url = ""): SkuPageProduct {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let j: { "@type"?: unknown; name?: unknown; sku?: unknown; offers?: Record<string, unknown> } | undefined;
    try {
      j = JSON.parse(m[1]!);
    } catch {
      continue;
    }
    if (j?.["@type"] !== "Product" || typeof j.sku !== "string" || typeof j.name !== "string") continue;
    const o = j.offers;
    const pick = (k: string) => (o && typeof o[k] === "string" ? { [k]: o[k] as string } : {});
    return { name: j.name, sku: j.sku, ...(o ? { offers: { ...pick("price"), ...pick("priceCurrency"), ...pick("availability"), ...pick("url") } } : {}) };
  }
  throw new SamsungLookupError("no_data", `${url} has no schema.org Product with a sku`);
}

/**
 * pi-durable integration for Samsung Pakistan: tools.samsung_pk_* in a `samsung_pk` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G, Galaxy A17, Galaxy S26 FE)
 * and for the Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: PK trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { PkSamsungService, type PkSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PK_NAMESPACE = {
  name: "samsung_pk",
  description: "Samsung Pakistan (samsung.com/pk) products: family buy pages and per-SKU pages with live PKR prices (GST included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_pk_search({ query }) -> samsung_pk_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_pk_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all, and only the 256 GB variants are sold (104.999 PKR each); the A17 (4G) sells 128 GB (76.999 PKR) and 256 GB (99.999 PKR) through per-SKU pages.",
    "The Galaxy Z Flip8 is not sold in Pakistan at all: no family page, no buy page and no sitemap entry. The newest Flip sold is the Galaxy Z Flip6 (from per-SKU pages; its family buy page is gone). The Galaxy Z Flip9 is not sold either. Do not quote a Flip8 or Flip9 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. The S26 FE per-SKU pages embed a schema.org offer whose price is the promotion price (Blueberry 256 GB: 237.999 PKR, outOfStock).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). S26 256 GB Pink Gold and Silver Shadow, S26 Ultra 512 GB Black and Silver Shadow, and A57 Navy 256 GB|12 GB have no page price; Toko lists them as ARCHIVED (with a price), so they are not buyable online — never quote the ARCHIVED price as a buyable price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031, or OPT-027 on the Galaxy A57 page (DARK BLUE, LIGHT BLUE, GRAY, VIOLET). products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Graphite, Blueberry …).",
    "live.price.value is the list price in PKR including GST (live.taxInfos pk-gst-tax 17 where Toko carries it; many SKUs, including every A57 SKU, carry no taxInfos at all). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. Every priced S26, S26+, S26 FE, S26 Ultra and A57 SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Pakistan: trade-in values are only shown in the buy page's interactive flow. The buy pages carry only the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice).",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_PK_CODEMODE_TIPS = [
  "Samsung Pakistan: take family slugs from samsung_pk_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_pk_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_pk_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPkSamsungTools(service: PkSamsungService) {
  return [...aemTokoTools(service, "samsung_pk", "Samsung Pakistan"), ...aemSkuPageTools(service, "samsung_pk", "Samsung Pakistan", { query: "galaxy a17", modelCode: "SM-A176BZKGPKD" })] as const;
}

export type PkSamsungExtensionOptions = PkSamsungServiceOptions & { service?: PkSamsungService };

/** `registry.install(createPkSamsungExtension())` */
export function createPkSamsungExtension(options: PkSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PkSamsungService(options);
  return defineExtension({
    name: "samsung_pk",
    namespace: SAMSUNG_PK_NAMESPACE,
    tools: createPkSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_pk", () => SAMSUNG_PK_CODEMODE_TIPS)],
  });
}

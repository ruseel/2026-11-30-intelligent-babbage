/**
 * pi-durable integration for Samsung France: tools.samsung_fr_* in a `samsung_fr` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: FR trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { FrSamsungService, type FrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_FR_NAMESPACE = {
  name: "samsung_fr",
  description: "Samsung France (samsung.com/fr) products: family buy pages and per-SKU pages with live EUR prices (20 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_fr_search({ query }) -> samsung_fr_get_product({ family }). Flagships and Galaxy A families (A57, A37 …) have family buy pages; A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "Some models are only sold from per-SKU pages: samsung_fr_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_fr_get_sku_page({ modelCode }). Try it when samsung_fr_search finds nothing. Unlike Germany, the Galaxy A17 5G does have an online price in France (schema.org offer 279 €; Toko list 299 €, promotion 279 €). A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modèle), OPT-007 storage (Stockage), colour (Couleurs Exclusives) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Vert d'eau, Rose, Graphite, Blanc …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 20 % VAT (live.taxInfos fr-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for France: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (\"jusqu'à … €\"), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_FR_CODEMODE_TIPS = [
  "Samsung France: take family slugs from samsung_fr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_fr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_fr_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createFrSamsungTools(service: FrSamsungService) {
  return [...aemTokoTools(service, "samsung_fr", "Samsung France"), ...aemSkuPageTools(service, "samsung_fr", "Samsung France", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type FrSamsungExtensionOptions = FrSamsungServiceOptions & { service?: FrSamsungService };

/** `registry.install(createFrSamsungExtension())` */
export function createFrSamsungExtension(options: FrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new FrSamsungService(options);
  return defineExtension({
    name: "samsung_fr",
    namespace: SAMSUNG_FR_NAMESPACE,
    tools: createFrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_fr", () => SAMSUNG_FR_CODEMODE_TIPS)],
  });
}

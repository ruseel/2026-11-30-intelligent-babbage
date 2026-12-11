/**
 * pi-durable integration for Samsung Germany: tools.samsung_de_* in a `samsung_de` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: DE trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { DeSamsungService, type DeSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_DE_NAMESPACE = {
  name: "samsung_de",
  description: "Samsung Germany (samsung.com/de) products: family buy pages and per-SKU pages with live EUR prices (19 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_de_search({ query }) -> samsung_de_get_product({ family }). Flagships and Galaxy A families (A57, A37 …) have family buy pages; A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "Some models are only sold from per-SKU pages: samsung_de_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_de_get_sku_page({ modelCode }). Try it when samsung_de_search finds nothing. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modell), OPT-007 storage (Speicher), colour (Farbe) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Awesome Navy …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 19 % VAT (live.taxInfos de-vat-tax 19). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (e.g. Voraussichtlicher Versand ab: …).",
    "There is no trade-in tool for Germany: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice, not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_DE_CODEMODE_TIPS = [
  "Samsung Germany: take family slugs from samsung_de_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_de_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_de_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createDeSamsungTools(service: DeSamsungService) {
  return [...aemTokoTools(service, "samsung_de", "Samsung Germany"), ...aemSkuPageTools(service, "samsung_de", "Samsung Germany", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type DeSamsungExtensionOptions = DeSamsungServiceOptions & { service?: DeSamsungService };

/** `registry.install(createDeSamsungExtension())` */
export function createDeSamsungExtension(options: DeSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new DeSamsungService(options);
  return defineExtension({
    name: "samsung_de",
    namespace: SAMSUNG_DE_NAMESPACE,
    tools: createDeSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_de", () => SAMSUNG_DE_CODEMODE_TIPS)],
  });
}

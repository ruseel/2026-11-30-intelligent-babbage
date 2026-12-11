/**
 * pi-durable integration for Samsung Canada: tools.samsung_ca_* in a `samsung_ca` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: CA trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { CaSamsungService, type CaSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CA_NAMESPACE = {
  name: "samsung_ca",
  description: "Samsung Canada (samsung.com/ca) products: family buy pages and per-SKU pages with live CAD prices and stock.",
  instructions: [
    "Flow: samsung_ca_search({ query }) -> samsung_ca_get_product({ family }). Flagships (Galaxy S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages.",
    "Galaxy A and S FE phones have no family buy page in Canada: samsung_ca_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_ca_get_sku_page({ modelCode }). Try it when samsung_ca_search finds nothing.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as not currently sold or unpriced). Every SKU is an unlocked …XAC model.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model, OPT-007 storage, OPT-031 colour. products[].optionMappings[].displayName names a SKU's options.",
    "live.price.value is the current price in CAD before sales tax (taxInfos is empty; tax depends on the province). live.stock.stockLevelStatus is inStock / lowStock / outOfStock.",
    "There is no trade-in tool for Canada: trade-in values are only shown in the buy page's interactive flow.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CA_CODEMODE_TIPS = [
  "Samsung Canada: take family slugs from samsung_ca_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ca_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ca_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, stock: s.live?.stock?.stockLevelStatus })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createCaSamsungTools(service: CaSamsungService) {
  return [...aemTokoTools(service, "samsung_ca", "Samsung Canada"), ...aemSkuPageTools(service, "samsung_ca", "Samsung Canada", { query: "galaxy a57", modelCode: "SM-A576WDBAXAC" })] as const;
}

export type CaSamsungExtensionOptions = CaSamsungServiceOptions & { service?: CaSamsungService };

/** `registry.install(createCaSamsungExtension())` */
export function createCaSamsungExtension(options: CaSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new CaSamsungService(options);
  return defineExtension({
    name: "samsung_ca",
    namespace: SAMSUNG_CA_NAMESPACE,
    tools: createCaSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ca", () => SAMSUNG_CA_CODEMODE_TIPS)],
  });
}

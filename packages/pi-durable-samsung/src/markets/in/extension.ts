/**
 * pi-durable integration for Samsung India: tools.samsung_in_* in a `samsung_in` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: IN trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { InSamsungService, type InSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_IN_NAMESPACE = {
  name: "samsung_in",
  description: "Samsung India (samsung.com/in) products: family buy pages and per-SKU pages with live INR prices, stock and shipping notes.",
  instructions: [
    "Flow: samsung_in_search({ query }) -> samsung_in_get_product({ family }). Flagships and Galaxy A families have family buy pages; most A families sit under /galaxy-a/ (h.series), but galaxy-a17 and galaxy-a57 are flat (/smartphones/galaxy-a17/buy/, /smartphones/galaxy-a57/buy/).",
    "The Galaxy A57 5G also has per-SKU pages (e.g. SM-A576BLBFINS, whose schema.org offer is ₹63,999, inStock — the same as its buy page's promotionPrice). Toko does not know the per-SKU pages' INS-suffixed model codes, so a per-SKU page has no live fields — the schema.org offer is the price. Try samsung_in_search_sku_pages when a model has no family hit.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). On the S26 and A17 buy pages the price, promotionPrice and stockLevelStatus come from the page itself; Toko adds live fields only for SKUs the page prices.",
    "The Galaxy Z Flip8 buy page carries no per-SKU price at all: its offer banner says \"Get at ₹119,999\" and its trade-in notice says up to ₹69,800, but neither is a SKU price — say the page shows no per-SKU price rather than quoting one.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Model), OPT-007 storage (Storage), colour OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Cobalt Violet, Sky Blue …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "A page price is the list price in INR as listed (priceDisplay, e.g. ₹117999.00), including 18% GST (live.taxInfos carries in-gst-tax 18). promotionPrice (live.promotionPrice), when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.price.value, when Toko answers it, is the same list price; live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written. The page's stockLevelStatus is the same stock, from the page.",
    "There is no trade-in tool for India: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (\"Highest exchange value: Up-to ₹ …\"), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_IN_CODEMODE_TIPS = [
  "Samsung India: take family slugs from samsung_in_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_in_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_in_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.price, promo: s.promotionPrice, stock: s.stockLevelStatus, livePrice: s.live?.price?.value, liveStock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "  const a = await tools.samsung_in_get_sku_page({ modelCode: \"SM-A576BLBFINS\" });",
  "  console.log(a.url, a.offers, a.liveFetchedAt);",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createInSamsungTools(service: InSamsungService) {
  return [...aemTokoTools(service, "samsung_in", "Samsung India"), ...aemSkuPageTools(service, "samsung_in", "Samsung India", { query: "galaxy a57", modelCode: "SM-A576BLBFINS" })] as const;
}

export type InSamsungExtensionOptions = InSamsungServiceOptions & { service?: InSamsungService };

/** `registry.install(createInSamsungExtension())` */
export function createInSamsungExtension(options: InSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new InSamsungService(options);
  return defineExtension({
    name: "samsung_in",
    namespace: SAMSUNG_IN_NAMESPACE,
    tools: createInSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_in", () => SAMSUNG_IN_CODEMODE_TIPS)],
  });
}

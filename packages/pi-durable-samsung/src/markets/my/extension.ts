/**
 * pi-durable integration for Samsung Malaysia: tools.samsung_my_* in a `samsung_my` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: MY trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { MySamsungService, type MySamsungServiceOptions } from "./service.ts";

export const SAMSUNG_MY_NAMESPACE = {
  name: "samsung_my",
  description: "Samsung Malaysia (samsung.com/my) products: family buy pages and per-SKU pages with live MYR prices, stock and shipping notes.",
  instructions: [
    "Flow: samsung_my_search({ query }) -> samsung_my_get_product({ family }). Flagships (S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages; the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (h.buyUrl is the page, no galaxy-a series).",
    "Some models are only sold from per-SKU pages: samsung_my_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_my_get_sku_page({ modelCode }). Try it when samsung_my_search finds nothing. The Galaxy A17 5G has no online price in Malaysia: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko returns no entry for the A17 codes, so do not quote a price for it from anywhere else. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Icyblue …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE, S26+ and S26 on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in MYR (live.taxInfos my-gst-tax 0, no separable tax). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Malaysia: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (up to RM 3,145 on the Flip8 page, up to RM 3,510 on the S26 and A57 pages), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_MY_CODEMODE_TIPS = [
  "Samsung Malaysia: take family slugs from samsung_my_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_my_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_my_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createMySamsungTools(service: MySamsungService) {
  return [...aemTokoTools(service, "samsung_my", "Samsung Malaysia"), ...aemSkuPageTools(service, "samsung_my", "Samsung Malaysia", { query: "galaxy a17", modelCode: "SM-A176BZKJXME" })] as const;
}

export type MySamsungExtensionOptions = MySamsungServiceOptions & { service?: MySamsungService };

/** `registry.install(createMySamsungExtension())` */
export function createMySamsungExtension(options: MySamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new MySamsungService(options);
  return defineExtension({
    name: "samsung_my",
    namespace: SAMSUNG_MY_NAMESPACE,
    tools: createMySamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_my", () => SAMSUNG_MY_CODEMODE_TIPS)],
  });
}

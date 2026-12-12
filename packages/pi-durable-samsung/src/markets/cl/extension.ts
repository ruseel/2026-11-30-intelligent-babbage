/**
 * pi-durable integration for Samsung Chile: tools.samsung_cl_* in a `samsung_cl` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: CL trade-in values are
 * not on a public endpoint. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Chile at all.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { ClSamsungService, type ClSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CL_NAMESPACE = {
  name: "samsung_cl",
  description: "Samsung Chile (samsung.com/cl) products: family buy pages and per-SKU pages with live CLP prices (19 % IVA included), stock and shipping notes. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Chile.",
  instructions: [
    "Flow: samsung_cl_search({ query }) -> samsung_cl_get_product({ family }). The Galaxy S26 family (galaxy-s26) has a buy page; it also sells the S26+ and the S26 FE as model options. The Galaxy Z Flip8 and Galaxy Z Flip9 have no buy page and are not sold in Chile at all (say so; do not take a price from elsewhere).",
    "The Galaxy A57 5G and Galaxy A17 have no family buy page: try samsung_cl_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_cl_get_sku_page({ modelCode }). The A17 per-SKU pages carry a schema.org offer, so their codes are reachable that way, but the A57 per-SKU pages carry no schema.org Product at all, so get_sku_page answers no_data for A57 codes: the A57 price lives only in Toko (the store API the buy pages call), not on any page the tools can read. A SKU page without a live price has no Samsung.com online price: Toko does not list the code with a price (say so; do not take a price from elsewhere). The A17 5G Gray 256 GB has no per-SKU page and Toko answers a skeleton entry for its code, so it has no online price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26+ 512 GB has no page price at all, the S26+ 256 GB is priced only in Black, and the S26 256 GB Pink Gold and Silver Shadow and the S26 Ultra 256 GB Pink Gold have no page price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Dispositivo), OPT-007 storage (Almacenamiento), colour (Color) OPT-031 (the Flip7 page uses OPT-027). products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Graphite, Blueberry, Azul Intenso, Menta, Negro Intenso …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in CLP including 19 % IVA (live.taxInfos cl-vat-tax 19). No promotion is running on the site: live.promotionPrice is null on every checked SKU, so give the list price only. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (S26: \"Entregas: en 1-3 días laborables\").",
    "There is no trade-in tool for Chile: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (\"Recicla y Ahorra\", up to $523.000 on the S26 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CL_CODEMODE_TIPS = [
  "Samsung Chile: take family slugs from samsung_cl_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_cl_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_cl_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createClSamsungTools(service: ClSamsungService) {
  return [...aemTokoTools(service, "samsung_cl", "Samsung Chile"), ...aemSkuPageTools(service, "samsung_cl", "Samsung Chile", { query: "galaxy a57", modelCode: "SM-A576BDBFLTL" })] as const;
}

export type ClSamsungExtensionOptions = ClSamsungServiceOptions & { service?: ClSamsungService };

/** `registry.install(createClSamsungExtension())` */
export function createClSamsungExtension(options: ClSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new ClSamsungService(options);
  return defineExtension({
    name: "samsung_cl",
    namespace: SAMSUNG_CL_NAMESPACE,
    tools: createClSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_cl", () => SAMSUNG_CL_CODEMODE_TIPS)],
  });
}

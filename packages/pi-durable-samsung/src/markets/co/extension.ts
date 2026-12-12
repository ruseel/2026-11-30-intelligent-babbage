/**
 * pi-durable integration for Samsung Colombia: tools.samsung_co_* in a `samsung_co` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: CO trade-in values are
 * not on a public endpoint. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Colombia at all.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { CoSamsungService, type CoSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CO_NAMESPACE = {
  name: "samsung_co",
  description: "Samsung Colombia (samsung.com/co) products: family buy pages and per-SKU pages with live COP prices (19 % IVA included), stock and shipping notes. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Colombia.",
  instructions: [
    "Flow: samsung_co_search({ query }) -> samsung_co_get_product({ family }). The Galaxy S26 family (galaxy-s26) has a buy page; it also sells the S26+ and the S26 FE as model options. The Galaxy Z Flip8 and Galaxy Z Flip9 have no buy page and are not sold in Colombia at all (say so; do not take a price from elsewhere).",
    "The Galaxy A57 5G and Galaxy A17 have no family buy page: try samsung_co_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_co_get_sku_page({ modelCode }). Only the A57 Navy 256 GB page (SM-A576BDBFLTC) and the S26 FE Pistachio 512 GB page (SM-S741BLGPLTC) are in the sitemap/home index, so only those two codes are reachable that way. The A17 per-SKU pages exist on the site but are in no sitemap and not linked from the home page, so the tools cannot fetch them: say the A17 cannot be verified through the tools and do not guess a model code. A SKU page without a live price has no Samsung.com online price: Toko does not list the code with a price (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26+ has no page price at either storage, and the S26 FE 512 GB has no page price and no offer on its per-SKU page (Toko lists a price for it, but the store's own pages show none: say it has no price on the page).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Dispositivo), OPT-007 storage (Almacenamiento), colour (Color) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Violeta Cobalto, Negro, Azul Cielo, Blanco, Verde Claro, Violeta, Azul Marino, Gris, Azul claro, Lila …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in COP including 19 % IVA (live.taxInfos co-vat-tax 19). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The buy page itself shows the list price; the promotion price comes from Toko's live fields. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (S26: \"Entregas: mismo día\"; S26 FE 256 GB: \"Entrega a partir del 16 dic. 2026\").",
    "There is no trade-in tool for Colombia: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (\"Estreno y Entrego\", up to $2.561.200 on the S26 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CO_CODEMODE_TIPS = [
  "Samsung Colombia: take family slugs from samsung_co_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_co_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_co_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createCoSamsungTools(service: CoSamsungService) {
  return [...aemTokoTools(service, "samsung_co", "Samsung Colombia"), ...aemSkuPageTools(service, "samsung_co", "Samsung Colombia", { query: "galaxy a57", modelCode: "SM-A576BDBFLTC" })] as const;
}

export type CoSamsungExtensionOptions = CoSamsungServiceOptions & { service?: CoSamsungService };

/** `registry.install(createCoSamsungExtension())` */
export function createCoSamsungExtension(options: CoSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new CoSamsungService(options);
  return defineExtension({
    name: "samsung_co",
    namespace: SAMSUNG_CO_NAMESPACE,
    tools: createCoSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_co", () => SAMSUNG_CO_CODEMODE_TIPS)],
  });
}

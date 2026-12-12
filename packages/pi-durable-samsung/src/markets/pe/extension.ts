/**
 * pi-durable integration for Samsung Peru: tools.samsung_pe_* in a `samsung_pe` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: PE trade-in values are
 * not on a public endpoint. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Peru at all.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { PeSamsungService, type PeSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PE_NAMESPACE = {
  name: "samsung_pe",
  description: "Samsung Peru (samsung.com/pe) products: family buy pages and per-SKU pages with live PEN prices (18 % IGV included), stock and shipping notes. The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Peru.",
  instructions: [
    "Flow: samsung_pe_search({ query }) -> samsung_pe_get_product({ family }). The Galaxy S26 family (galaxy-s26) has a buy page; it also sells the S26+ and the S26 FE as model options. The Galaxy Z Flip8 and Galaxy Z Flip9 have no buy page and are not sold in Peru at all (say so; do not take a price from elsewhere).",
    "The Galaxy A57 5G and Galaxy A17 have no family buy page: try samsung_pe_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_pe_get_sku_page({ modelCode }). All five A57 per-SKU pages and both A17 per-SKU pages are in the sitemap, so the tools can reach them — except the A57 Navy 256 GB page (SM-A576BDBNLTP), which embeds no schema.org Product: get_sku_page answers no_data for it, so say its price cannot be verified from its own page (the 256 GB price is on the Gray and Lilac pages instead). A SKU page without a live price has no Samsung.com online price: Toko does not list the code with a price (say so; do not take a price from elsewhere). The A17 sold in Peru is the 4G model; there is no 128 GB A17 or A57 in Peru at all.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Only the S26 512 GB and the S26 FE 128/256 GB have a page price on the galaxy-s26 page: the S26 256 GB, the S26+ at either storage and the S26 FE 512 GB have no page price (Toko lists prices for them, but the store's own page shows none: say they have no price on the page). On the galaxy-s26-ultra page only the Black 256 GB, all five 512 GB colours and the Cobalt Violet and Pink Gold 1 TB have a page price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Dispositivo), OPT-007 storage (Almacenamiento), colour (Color) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Cobalt Violet, Black, Graphite, Sky Blue, White, Pistachio, Blueberry, Pink Gold …). The per-SKU page names come from the URL slug (Galaxy A57 5G Awesome Gray 256 GB …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in PEN including 18 % IGV (live.taxInfos pe-vat-tax 18). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The buy page itself shows the list price and no promotion at all; the promotion price comes from Toko's live fields, and a per-SKU page's schema.org offer carries the promotion price, not the list price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (\"Entregas: en 1-2 días laborables\").",
    "There is no trade-in tool for Peru: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (\"Plan Canje Galaxy\", up to S/ 3,180 on the S26 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_PE_CODEMODE_TIPS = [
  "Samsung Peru: take family slugs from samsung_pe_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_pe_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_pe_get_product({ family: \"galaxy-s26\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPeSamsungTools(service: PeSamsungService) {
  return [...aemTokoTools(service, "samsung_pe", "Samsung Peru"), ...aemSkuPageTools(service, "samsung_pe", "Samsung Peru", { query: "galaxy a57", modelCode: "SM-A576BZANLTP" })] as const;
}

export type PeSamsungExtensionOptions = PeSamsungServiceOptions & { service?: PeSamsungService };

/** `registry.install(createPeSamsungExtension())` */
export function createPeSamsungExtension(options: PeSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PeSamsungService(options);
  return defineExtension({
    name: "samsung_pe",
    namespace: SAMSUNG_PE_NAMESPACE,
    tools: createPeSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_pe", () => SAMSUNG_PE_CODEMODE_TIPS)],
  });
}

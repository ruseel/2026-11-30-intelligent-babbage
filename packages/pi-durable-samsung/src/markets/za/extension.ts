/**
 * pi-durable integration for Samsung South Africa: tools.samsung_za_* in a `samsung_za` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: ZA trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { ZaSamsungService, type ZaSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_ZA_NAMESPACE = {
  name: "samsung_za",
  description: "Samsung South Africa (samsung.com/za) products: family buy pages and per-SKU pages with live ZAR prices (15 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_za_search({ query }) -> samsung_za_get_product({ family }). Flagships (S26, S26 Ultra, Z Flip8) have family buy pages; the Galaxy A57 family buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ (h.buyUrl is the page).",
    "Some models are only sold from per-SKU pages: samsung_za_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_za_get_sku_page({ modelCode }). Try it when samsung_za_search finds nothing. Unlike Australia, Germany and Italy, the Galaxy A17 5G does have an online price in South Africa: its only per-SKU page (Black 128 GB, SM-A176BZKEAFA) embeds a schema.org offer of R5,499 in stock, and Toko lists the code at the same price. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Galaxy Z Flip8 is sold only at 256 GB (Mint, Pink, Graphite, Cream); every Galaxy S26+ SKU and every Galaxy S26 512 GB SKU has no page price and no Toko entry, so they cannot be ordered online. The Galaxy S26 FE Graphite 256 GB is the exception to the page-price rule: it has no price on the S26 buy page, but Toko lists it at R17,999 (promotion R16,499) in stock.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Gray, Cobalt Violet, Sky Blue, Pink Gold, Silver Shadow …). On the Galaxy A57 page the storage options are named RAM-first (\"256GB｜8GB\"), so the storage filter matches the start of the option name there.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE, S26+ and S26 on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in ZAR including 15 % VAT (live.taxInfos za-vat-tax 15). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for South Africa: trade-in values are only shown in the buy page's interactive flow. The buy pages carry no tradeInText or tradeInDiscountPrice at all; the Flip8 page only says the trade-in value is device and grading dependent, not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_ZA_CODEMODE_TIPS = [
  "Samsung South Africa: take family slugs from samsung_za_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_za_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_za_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createZaSamsungTools(service: ZaSamsungService) {
  return [...aemTokoTools(service, "samsung_za", "Samsung South Africa"), ...aemSkuPageTools(service, "samsung_za", "Samsung South Africa", { query: "galaxy a17", modelCode: "SM-A176BZKEAFA" })] as const;
}

export type ZaSamsungExtensionOptions = ZaSamsungServiceOptions & { service?: ZaSamsungService };

/** `registry.install(createZaSamsungExtension())` */
export function createZaSamsungExtension(options: ZaSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new ZaSamsungService(options);
  return defineExtension({
    name: "samsung_za",
    namespace: SAMSUNG_ZA_NAMESPACE,
    tools: createZaSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_za", () => SAMSUNG_ZA_CODEMODE_TIPS)],
  });
}

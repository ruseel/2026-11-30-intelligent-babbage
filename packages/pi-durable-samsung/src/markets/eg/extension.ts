/**
 * pi-durable integration for Samsung Egypt: tools.samsung_eg_* in a `samsung_eg` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G, Galaxy A17, Galaxy S26 FE)
 * and for the Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: EG trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { EgSamsungService, type EgSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_EG_NAMESPACE = {
  name: "samsung_eg",
  description: "Samsung Egypt (samsung.com/eg) products: family buy pages and per-SKU pages with live EGP prices (VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_eg_search({ query }) -> samsung_eg_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page. The store's default language is Arabic; option displayNames on the buy pages are Arabic (use the englishName in parentheses when you answer in English).",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_eg_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all, and only the 256 GB variants are sold (23,850 EGP each, inStock); the A17 (4G) sells 128 GB Black (12,730 EGP, outOfStock) and 256 GB Gray / Light Blue (18,350 EGP, inStock) through per-SKU pages.",
    "The Galaxy Z Flip8 is not sold in Egypt at all: no family page, no buy page and no sitemap entry. No Flip has any price in Egypt: the Flip5 buy page answers 200 but every SKU is unpriced, and the Flip6 buy page is a 404. The Galaxy Z Flip9 is not sold either. Do not quote a Flip8 or Flip9 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. The S26 FE per-SKU pages embed a schema.org offer whose price is the list price (Blueberry 256 GB: 45,950 EGP, inStock).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). S26 256 GB Cobalt Violet, A57 Navy 256 GB|8 GB and 256 GB|12 GB, Gray 256 GB|8 GB and Violet 256 GB|8 GB have no page price, and Toko carries no entry for them at all, so they are not buyable online — never quote a price for them.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031, or OPT-027 on the Galaxy Z Fold8 pages. products[].optionMappings[].displayName names a SKU's options in Arabic on the flagship pages (Cobalt Violet is بنفسجي غامق, Black أسود, Sky Blue أزرق سماوي, White أبيض, Pistachio فستقي, Blueberry بلوبيري, Graphite جرافيتي); the A57 page uses English colour names (DARK BLUE, LIGHT BLUE, GRAY, VIOLET). get_product's color filter takes either name.",
    "live.price.value is the list price in EGP including VAT (live.taxInfos eg-vat-tax 14 on every priced SKU). No EG SKU carries a promotion price right now: live.promotionPrice is absent and the pages' promotionPriceDisplay equals the list price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Egypt: trade-in values are only shown in the buy page's interactive flow. The buy pages carry only the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice).",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_EG_CODEMODE_TIPS = [
  "Samsung Egypt: take family slugs from samsung_eg_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_eg_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_eg_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createEgSamsungTools(service: EgSamsungService) {
  return [...aemTokoTools(service, "samsung_eg", "Samsung Egypt"), ...aemSkuPageTools(service, "samsung_eg", "Samsung Egypt", { query: "galaxy a17", modelCode: "SM-A176BZKGMEA" })] as const;
}

export type EgSamsungExtensionOptions = EgSamsungServiceOptions & { service?: EgSamsungService };

/** `registry.install(createEgSamsungExtension())` */
export function createEgSamsungExtension(options: EgSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new EgSamsungService(options);
  return defineExtension({
    name: "samsung_eg",
    namespace: SAMSUNG_EG_NAMESPACE,
    tools: createEgSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_eg", () => SAMSUNG_EG_CODEMODE_TIPS)],
  });
}

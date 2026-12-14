/**
 * pi-durable integration for Samsung Iraq (Arabic): tools.samsung_iq_ar_* in a `samsung_iq_ar` namespace.
 * Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy page
 * (Galaxy A57 5G, Galaxy S26 FE, Galaxy A17 5G and Galaxy A17).
 * No trade-in tool: Iraq trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { IqArSamsungService, type IqArSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_IQ_AR_NAMESPACE = {
  name: "samsung_iq_ar",
  description: "Samsung Iraq (samsung.com/iq_ar, Arabic) products: family buy pages and per-SKU pages with live IQD prices (Toko records iq-vat-tax 0.0; no VAT is added), stock and shipping notes.",
  instructions: [
    "Flow: samsung_iq_ar_search({ query }) -> samsung_iq_ar_get_product({ family }). Flagships have family buy pages listed in top_sitemap.xml; h.buyUrl is the page. The store's default language is Arabic (ar-IQ, RTL); option displayNames on the buy pages are Arabic (use the englishName in parentheses when you answer in another language). The Kurdish mirror at /iq_ku/ carries identical prices and stock; this service only reads the Arabic pages.",
    "The Galaxy A57 5G, Galaxy S26 FE and Galaxy A17 5G have no family buy page at all (404) and are sold only through per-SKU pages whose schema.org Product has a sku but no offer, and Toko carries no entry for their codes, so they have no online price. Do not quote an A57, S26 FE or A17 price. The S26 FE is not an OPT-015 option of the galaxy-s26 page (that page sells only S26 and S26+).",
    "On the galaxy-s26 page, S26 256 GB is 1,885,000 IQD outOfStock in all six colours; S26 512 GB is 2,000,000 IQD with promotion 1,435,000 IQD inStock in Pink Gold, Silver Shadow and Black (Sky Blue, Cobalt Violet and White have no price); S26+ 256 GB has no price in any colour and S26+ 512 GB is 2,220,000 IQD inStock in Pink Gold, Silver Shadow, Cobalt Violet and Black. On the galaxy-s26-ultra page, 256 GB has no price; 512 GB is 2,494,000 IQD with promotion 1,880,000 IQD (Black outOfStock, the other five colours inStock) and 1 TB is 3,010,000 IQD inStock in Pink Gold, Silver Shadow, Cobalt Violet and Black. The Galaxy Z Flip8, Galaxy Z Flip9 and Galaxy Z Fold8 are not sold in Iraq at all: no family page, no buy page and no sitemap entry. The newest Flip with a priced buy page is the Flip7 (256 GB 1,570,000 IQD, promotion 1,230,000 IQD; 512 GB 1,804,000 IQD, promotion 1,333,000 IQD). Do not quote a Flip8, Flip9 or Fold8 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ on galaxy-s26, Galaxy S25 FE on galaxy-s25): when search has no hit, its note and didYouMean name that family.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price. (No iq_ar SKU is ARCHIVED: unpriced SKUs have no Toko entry at all.)",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (الجهاز), OPT-007 storage (سعة التخزين; storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031. products[].optionMappings[].displayName names a SKU's options in Arabic (Cobalt Violet is بنفسجي غامق, Black أسود, Sky Blue أزرق سماوي, White أبيض, Pink Gold ذهبي وردي, Silver Shadow فضي داكن; Flip7 Blue Shadow أزرق لامع, Jetblack أسود داكن, Coralred أحمر مرجاني, Mint نعناعي). get_product's color filter takes either name.",
    "live.price.value is the list price in IQD as listed on the store and live.promotionPrice.value is what the store charges during a promotion when it is below the list price; Toko taxInfos carries iq-vat-tax 0.0 on every priced SKU and vatEligible is false, so no VAT is added on top of the listed price and do not state a positive VAT rate. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked iq_ar SKU carries one).",
    "There is no trade-in tool for Iraq: trade-in values are only shown in the buy page's interactive flow. The buy pages carry no tradeInText or tradeInDiscountPrice (tradeinUse N, eipUse N on every checked buy page).",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_IQ_AR_CODEMODE_TIPS = [
  "Samsung Iraq (Arabic): take family slugs from samsung_iq_ar_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_iq_ar_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_iq_ar_get_product({ family: \"galaxy-s26-ultra\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createIqArSamsungTools(service: IqArSamsungService) {
  return [...aemTokoTools(service, "samsung_iq_ar", "Samsung Iraq (Arabic)"), ...aemSkuPageTools(service, "samsung_iq_ar", "Samsung Iraq (Arabic)", { query: "galaxy a17", modelCode: "SM-A176BZKGMEA" })] as const;
}

export type IqArSamsungExtensionOptions = IqArSamsungServiceOptions & { service?: IqArSamsungService };

/** `registry.install(createIqArSamsungExtension())` */
export function createIqArSamsungExtension(options: IqArSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new IqArSamsungService(options);
  return defineExtension({
    name: "samsung_iq_ar",
    namespace: SAMSUNG_IQ_AR_NAMESPACE,
    tools: createIqArSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_iq_ar", () => SAMSUNG_IQ_AR_CODEMODE_TIPS)],
  });
}

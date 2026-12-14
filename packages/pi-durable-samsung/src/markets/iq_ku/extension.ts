/**
 * pi-durable integration for Samsung Iraq (Kurdish): tools.samsung_iq_ku_* in a `samsung_iq_ku` namespace.
 * Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy page
 * (Galaxy S26 FE, Galaxy A57 5G, Galaxy A17 5G, Galaxy A17).
 * No trade-in tool: Iraq trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { IqKuSamsungService, type IqKuSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_IQ_KU_NAMESPACE = {
  name: "samsung_iq_ku",
  description: "Samsung Iraq (samsung.com/iq_ku, Kurdish) products: family buy pages and per-SKU pages with live IQD prices (no VAT in Iraq), stock and shipping notes.",
  instructions: [
    "Flow: samsung_iq_ku_search({ query }) -> samsung_iq_ku_get_product({ family }). Flagships have family buy pages listed only in top_sitemap.xml. The store's default language is Kurdish (ku-IQ, RTL); option displayNames on the buy pages are Kurdish (use the englishName in parentheses when you answer in another language). The Arabic mirror at /iq_ar/ is the same store with identical prices and stock; this service only reads the Kurdish pages.",
    "The Galaxy S26 FE, Galaxy A57 5G and Galaxy A17 5G / A17 have no family buy page at all (404): their per-SKU pages embed a schema.org Product with no offer, and Toko carries no entry for their codes, so none of them has an online price. Do not quote an S26 FE, A57 or A17 price. The Galaxy Z Flip8 and Flip9 are not sold in Iraq at all: no family page, no buy page and no sitemap entry. The newest Flip with a buy page is the Flip7. Do not quote a Flip8 or Flip9 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1,885,000 IQD with all six colours outOfStock; S26 512 GB Black / Silver Shadow / Pink Gold is 2,000,000 IQD with promotion 1,435,000 IQD inStock (Sky Blue / Cobalt Violet / White unpriced); S26+ 256 GB has no price at all; S26+ 512 GB Pink Gold / Silver Shadow / Cobalt Violet / Black is 2,220,000 IQD inStock (Sky Blue / White unpriced). On the galaxy-s26-ultra page, 256 GB has no price at all; 512 GB is 2,494,000 IQD with promotion 1,880,000 IQD (Black outOfStock, the other five colours inStock); 1 TB Pink Gold / Silver Shadow / Cobalt Violet / Black is 3,010,000 IQD inStock (Sky Blue / White unpriced). On the galaxy-z-flip7 page, 256 GB Blue Shadow / Jetblack is 1,570,000 IQD with promotion 1,230,000 IQD and 512 GB Blue Shadow / Jetblack / Mint is 1,804,000 IQD with promotion 1,333,000 IQD, all inStock; Coralred is unpriced at both storages and Mint 256 GB is unpriced.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price. (No iq_ku SKU is ARCHIVED: unpriced SKUs have no Toko entry at all.)",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (ئامێر), OPT-007 storage (توانای بیرگە; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031. products[].optionMappings[].displayName names a SKU's options in Kurdish on the flagship pages (Pink Gold is پەمەیی ئاڵتوونی, Silver Shadow سێبەری زیویی, Cobalt Violet وەنەوشەیی کۆباڵتی, Black ڕەش, Sky Blue شینی ئاسمانی, White سپی, Blue Shadow سێبەری شین, Jetblack ڕەشی تۆخ, Coralred سووری مەرجانی, Mint سەوزی نەعنایی). get_product's color filter takes either name.",
    "live.price.value is the list price in IQD as listed on the store; Toko taxInfos carry iq-vat-tax 0 (Iraq has no VAT), so do not present a price as VAT-inclusive and do not state a VAT rate. live.promotionPrice is the promotion price when one runs (S26 512 GB, S26 Ultra 512 GB and Flip7 carry one; S26+ 512 GB and S26 Ultra 1 TB do not). live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked iq_ku SKU carries one).",
    "There is no trade-in tool for Iraq: trade-in values are only shown in the buy page's interactive flow. The buy pages carry only the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice). eipUse is N on the checked pages and Toko carries no lowestInstallmentAmount, so do not quote a monthly instalment.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_IQ_KU_CODEMODE_TIPS = [
  "Samsung Iraq (Kurdish): take family slugs from samsung_iq_ku_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_iq_ku_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_iq_ku_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createIqKuSamsungTools(service: IqKuSamsungService) {
  return [...aemTokoTools(service, "samsung_iq_ku", "Samsung Iraq (Kurdish)"), ...aemSkuPageTools(service, "samsung_iq_ku", "Samsung Iraq (Kurdish)", { query: "galaxy a17", modelCode: "SM-A176BZKGMEA" })] as const;
}

export type IqKuSamsungExtensionOptions = IqKuSamsungServiceOptions & { service?: IqKuSamsungService };

/** `registry.install(createIqKuSamsungExtension())` */
export function createIqKuSamsungExtension(options: IqKuSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new IqKuSamsungService(options);
  return defineExtension({
    name: "samsung_iq_ku",
    namespace: SAMSUNG_IQ_KU_NAMESPACE,
    tools: createIqKuSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_iq_ku", () => SAMSUNG_IQ_KU_CODEMODE_TIPS)],
  });
}

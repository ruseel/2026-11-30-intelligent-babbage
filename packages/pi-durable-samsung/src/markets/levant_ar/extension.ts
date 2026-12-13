/**
 * pi-durable integration for Samsung Jordan (Arabic): tools.samsung_levant_ar_* in a `samsung_levant_ar` namespace.
 * Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy page
 * (Galaxy A17 5G, Galaxy A17, Galaxy S26 FE) and for the Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: Jordan trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { LevantArSamsungService, type LevantArSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_LEVANT_AR_NAMESPACE = {
  name: "samsung_levant_ar",
  description: "Samsung Jordan (samsung.com/levant_ar, Arabic) products: family buy pages and per-SKU pages with live JOD prices (no VAT rate evidenced), stock and shipping notes.",
  instructions: [
    "Flow: samsung_levant_ar_search({ query }) -> samsung_levant_ar_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page. The store's default language is Arabic (ar-JO, RTL); option displayNames on the buy pages are Arabic (use the englishName in parentheses when you answer in another language). The English mirror at /levant/ carries identical prices and stock; this service only reads the Arabic pages.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_levant_ar_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G and A17 (4G) have no family buy page at all, and their per-SKU pages embed a schema.org Product with a sku but no offer, so they have no online price. The Galaxy S26 FE has no family buy page either: it is sold as an OPT-015 model option of the galaxy-s26 page (unpriced) and through per-SKU pages with no offer.",
    "The Galaxy S26 page carries no price at all: none of its 25 SKUs (S26, S26+ and S26 FE) has a page price, and Toko carries no entry for any of them. Do not quote an S26, S26+ or S26 FE price. The Galaxy Z Flip8, Galaxy Z Flip9 and Galaxy Z Fold8 are not sold in Jordan at all: no family page, no buy page and no sitemap entry. The newest Flip with a buy page is the Flip7 (every SKU unpriced). Do not quote a Flip8, Flip9 or Fold8 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26-ultra page, 256 GB is 999 JOD (Cobalt Violet inStock, Black outOfStock, Pink Gold inStock, Silver Shadow inStock); Sky Blue and White 256 GB and every 512 GB / 1 TB SKU have no page price and no Toko entry. On the galaxy-a57-5g page, 256 GB|8 GB is 409 JOD (all four colours inStock) and 256 GB|12 GB is 459 JOD (LIGHT BLUE, GRAY and VIOLET inStock; DARK BLUE has no price); 128 GB and 512 GB are unpriced throughout. The S25 Ultra prices 256 GB at 699 JOD (Titanium Black and Titanium Jetblack inStock) and 1 TB Titanium Whitesilver at 899 JOD with promotion 830 JOD.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price. (No levant_ar SKU is ARCHIVED: unpriced SKUs have no Toko entry at all.)",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (الجهاز), OPT-007 storage (سعة التخزين; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031 on the flagship pages or OPT-027 on the A57 page. products[].optionMappings[].displayName names a SKU's options in Arabic on the flagship pages (Cobalt Violet is بنفسجي غامق, Black أسود, Sky Blue أزرق سماوي, White أبيض, Pink Gold ذهبي وردي, Silver Shadow فضي داكن, Pistachio فستقي, Blueberry بلوبيري, Graphite جرافيتي); the A57 page uses Arabic colour names too (DARK BLUE is كحلي أوسوم, LIGHT BLUE أزرق ثلجي أوسوم, GRAY رمادي أوسوم, VIOLET ليلكي أوسوم). get_product's color filter takes either name.",
    "live.price.value is the list price in JOD as listed on the store; Toko carries no taxInfos for any priced SKU (taxInfos is empty and vatEligible is false), so do not present a price as VAT-inclusive and do not state a VAT rate. The S25 Ultra 1 TB Titanium Whitesilver is the only SKU with a promotion price (899 JOD list, 830 JOD promotion). live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked levant_ar SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment (27.75 JOD over 36 months on the 999 JOD S26 Ultra).",
    "There is no trade-in tool for Jordan: trade-in values are only shown in the buy page's interactive flow. The buy pages carry only the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice). Instalments are 36 months at 0 % on S26 / S26 Ultra and 24 months at 0 % on A37; the A57 page has eipUse N.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_LEVANT_AR_CODEMODE_TIPS = [
  "Samsung Jordan (Arabic): take family slugs from samsung_levant_ar_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_levant_ar_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_levant_ar_get_product({ family: \"galaxy-s26-ultra\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createLevantArSamsungTools(service: LevantArSamsungService) {
  return [...aemTokoTools(service, "samsung_levant_ar", "Samsung Jordan (Arabic)"), ...aemSkuPageTools(service, "samsung_levant_ar", "Samsung Jordan (Arabic)", { query: "galaxy a17", modelCode: "SM-A176BZKGMEA" })] as const;
}

export type LevantArSamsungExtensionOptions = LevantArSamsungServiceOptions & { service?: LevantArSamsungService };

/** `registry.install(createLevantArSamsungExtension())` */
export function createLevantArSamsungExtension(options: LevantArSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new LevantArSamsungService(options);
  return defineExtension({
    name: "samsung_levant_ar",
    namespace: SAMSUNG_LEVANT_AR_NAMESPACE,
    tools: createLevantArSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_levant_ar", () => SAMSUNG_LEVANT_AR_CODEMODE_TIPS)],
  });
}

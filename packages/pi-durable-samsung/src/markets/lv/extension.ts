/**
 * pi-durable integration for Samsung Latvia: tools.samsung_lv_* in a `samsung_lv` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17, both the 5G SM-A176B and the
 * LTE SM-A175F) and for the Galaxy A57 5G's and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: LV trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { LvSamsungService, type LvSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_LV_NAMESPACE = {
  name: "samsung_lv",
  description: "Samsung Latvia (samsung.com/lv) products: family buy pages and per-SKU pages with live EUR prices (21 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_lv_search({ query }) -> samsung_lv_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page. The Flip8 family slug is galaxy-flip8 (not galaxy-z-flip8).",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series). The Galaxy A17 has no family buy page at all and its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms: the A17 5G (SM-A176B) 128 GB per-SKU pages embed a schema.org offer of 249 € (the promotion price), inStock, and Toko lists it at 299 € / promo 249 € inStock; the A17 (LTE, SM-A175F) 128 GB per-SKU pages embed an offer of 209 €, inStock, and Toko lists it at 249.01 € / promo 209 € inStock. There is no 256 GB A17 in Latvia.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1,109 € / promo 999 € and 512 GB 1,309 € / promo 1,179 € in Black, Sky Blue, Cobalt Violet and White, all inStock, while Pink Gold and Silver Shadow have no page price and no Toko entry in either size; S26+ 256 GB is 1,359 € / promo 1,229 € and 512 GB 1,559 € / promo 1,399 € in Black, Sky Blue and Cobalt Violet, all inStock, while Pink Gold has no page price and no Toko entry in either size; S26 FE 128 GB is 799 € / promo 699 €, 256 GB 899 € / promo 799 € and 512 GB 1,099 € / promo 999 € in Pistachio, Graphite and Blueberry, all inStock. On the galaxy-s26-ultra page, 256 GB is 1,559 € / promo 1,409 €, 512 GB 1,759 € / promo 1,589 € and 1 TB 2,159 € / promo 1,919 €; Black, Sky Blue and Cobalt Violet are priced in all three sizes and White in 256/512 GB only (there is no White 1 TB SKU), all inStock, while Pink Gold and Silver Shadow have no page price and no Toko entry in any size.",
    "Flip8: 256 GB is 1,309 € / promo 1,199 € and 512 GB 1,509 € / promo 1,399 € in all four colours (Mint, Pink, Graphite, Cream), inStock, every SKU with a promotion price. A57 5G: 128 GB is 579 € / promo 489 € and 256 GB 659 € / promo 569 € in all four colours, inStock; Awesome Icyblue 256 GB has no promotion price in Toko (its page promo equals the 659 € list price). There is no 512 GB A57 in Latvia.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Ierīce), OPT-007 storage (Atmiņa), colour (Krāsa) OPT-031 on most pages but OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options in Latvian (Piparmētru zaļa, Rozā, Grafīta, Krēmkrāsa, Melna, Debesu zila, Kobalta violeta, Balta, Zelta rozā, Sudrabaini pelēka, Pistāciju zaļa, Melleņu violeta, Lieliski tumši zila, Lieliski pelēka, Lieliski auksti zila, Lieliski gaiši violeta); the English colour name is in the option item's englishName (Mint, Pink, Graphite, Cream, Black, Sky Blue, Cobalt Violet, White, Pink Gold, Silver Shadow, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). get_product's color filter takes either name. A57 storage options carry RAM too (\"128 GB｜8 GB\", \"256 GB｜8 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 21 % VAT (live.taxInfos lv-vat-tax 21). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked LV SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Latvia: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (805 € on the Flip8 page, 885 € on the S26 Ultra page, 209 € on the A57 page; the S26 page has none), not a quote for a device; tradeInText is \"Iemaksas vērtība līdz 665 €\" plus 60–150 € extra on the Flip8/S26/S26 Ultra pages and \"Ar atpirkumu ietaupi līdz 209€ uzreiz.\" on the A57 page. The trade-in service is named Atpirkums. Instalments are 24 months at 0 % on Flip8/S26/S26 Ultra and A57.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_LV_CODEMODE_TIPS = [
  "Samsung Latvia: take family slugs from samsung_lv_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_lv_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_lv_get_product({ family: \"galaxy-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createLvSamsungTools(service: LvSamsungService) {
  return [...aemTokoTools(service, "samsung_lv", "Samsung Latvia"), ...aemSkuPageTools(service, "samsung_lv", "Samsung Latvia", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type LvSamsungExtensionOptions = LvSamsungServiceOptions & { service?: LvSamsungService };

/** `registry.install(createLvSamsungExtension())` */
export function createLvSamsungExtension(options: LvSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new LvSamsungService(options);
  return defineExtension({
    name: "samsung_lv",
    namespace: SAMSUNG_LV_NAMESPACE,
    tools: createLvSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_lv", () => SAMSUNG_LV_CODEMODE_TIPS)],
  });
}

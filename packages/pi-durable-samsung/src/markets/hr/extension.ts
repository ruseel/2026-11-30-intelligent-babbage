/**
 * pi-durable integration for Samsung Croatia: tools.samsung_hr_* in a `samsung_hr` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17, Galaxy S26 FE) and for the
 * Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: HR trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { HrSamsungService, type HrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_HR_NAMESPACE = {
  name: "samsung_hr",
  description: "Samsung Croatia (samsung.com/hr) products: family buy pages and per-SKU pages with live EUR prices (25 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_hr_search({ query }) -> samsung_hr_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml). The Galaxy A17 is sold in Croatia as both Galaxy A17 5G (model SM-A176B) and Galaxy A17 (LTE, model SM-A175F): it has no family buy page at all, its per-SKU pages are listed in im-sitemap.xml in the plain form only, and none of them embeds a schema.org offer, so the A17 has no online price in Croatia.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1.099 € (White outOfStock, the rest inStock) and 512 GB has no page price and no Toko entry for any colour; S26+ is priced only in Black and White (256 GB 1.349 € inStock) and Cobalt Violet / Sky Blue 256 GB and all 512 GB have no page price and no Toko entry; S26 FE 128 GB is 799 € in Grafitna only, 256 GB is 899 € (Borovnica, Grafitna, Pistacija, all inStock) and 512 GB is 1.119 € in Grafitna only, and there is no family buy page for it. On the galaxy-s26-ultra page, only Black is priced (256 GB 1.549 € inStock, 1 TB 2.149 € outOfStock); all other colours and Black 512 GB have no page price and no Toko entry.",
    "Flip8: 256 GB is 1.299 € and 512 GB 1.499 € in Grafitna and Krem, inStock; Ružičasta (Pink) has no page price and no Toko entry at either storage. A57 5G: 128 GB is 579 € in Navy only, inStock, and 256 GB 659 € in Navy, Gray and Icyblue, inStock; Lilac 256 GB and all of 512 GB have no page price and no Toko entry.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Uređaj), OPT-007 storage (Memorija on the S26 page, Pohrana on the A57 page), colour (Boja) OPT-031 on most pages but OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Ružičasta, Grafitna, Krem, Kobaltno ljubičasta, Crna, Nebesko plava, Bijela, Pistacija, Borovnica, Lavanda, Fenomenalna tamnoplava, Fenomenalna siva, Fenomenalna ledeno plava, Fenomenalna lila …). A57 storage options carry RAM too (\"128 GB | 8 GB\", \"256 GB | 8 GB\", \"512 GB | 12 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 25 % VAT (live.taxInfos hr-vat-tax 25). There is no promotion price in Croatia: live.promotionPrice is undefined and the page promotionPrice equals the list price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked HR SKU carries one). live.lowestInstallmentAmount is undefined in Croatia: no checked HR SKU carries an instalment amount.",
    "There is no trade-in tool for Croatia: trade-in values are only shown in the buy page's interactive flow. The S26, S26 Ultra and A57 pages carry only the general notice that the minimum estimated value of the old device must be over 40 € to take part in the buyback programme (\"Minimalna procijenjena vrijednost Vašeg starog uređaja mora biti veća od 40 € kako biste mogli sudjelovati u programu otkupa.\"), not a quote for a device; there is no tradeInDiscountPrice on any HR page. The trade-in service is named Program otkupa.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_HR_CODEMODE_TIPS = [
  "Samsung Croatia: take family slugs from samsung_hr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_hr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_hr_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createHrSamsungTools(service: HrSamsungService) {
  return [...aemTokoTools(service, "samsung_hr", "Samsung Croatia"), ...aemSkuPageTools(service, "samsung_hr", "Samsung Croatia", { query: "galaxy a17", modelCode: "SM-A175FZKBEUE" })] as const;
}

export type HrSamsungExtensionOptions = HrSamsungServiceOptions & { service?: HrSamsungService };

/** `registry.install(createHrSamsungExtension())` */
export function createHrSamsungExtension(options: HrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new HrSamsungService(options);
  return defineExtension({
    name: "samsung_hr",
    namespace: SAMSUNG_HR_NAMESPACE,
    tools: createHrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_hr", () => SAMSUNG_HR_CODEMODE_TIPS)],
  });
}

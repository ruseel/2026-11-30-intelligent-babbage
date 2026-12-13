/**
 * pi-durable integration for Samsung Hungary: tools.samsung_hu_* in a `samsung_hu` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: HU trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { HuSamsungService, type HuSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_HU_NAMESPACE = {
  name: "samsung_hu",
  description: "Samsung Hungary (samsung.com/hu) products: family buy pages and per-SKU pages with live HUF prices (27 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_hu_search({ query }) -> samsung_hu_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The site's pages live under /hu/ (Hungarian, hu-HU). The AEM siteCode and the Toko store code are both hu.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 5G has no family buy page at all and is sold only through per-SKU pages, whose schema.org Product DOES carry an offer: 128 GB 119,990 Ft inStock in all three colours (Black, Blue, Gray) and 256 GB 179,989 Ft inStock (Black, Blue); Gray 256 GB (SM-A176BZADEUE) has no offer and no Toko entry, so it cannot be bought online.",
    "The Galaxy Z Flip8 has an online price in Hungary: 256 GB 499,990 Ft inStock (Pink, Graphite, Cream) and 512 GB 569,990 Ft inStock (Pink, Graphite).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 419,990 Ft (Égkék and Kékeslila outOfStock on the page; Fekete, Fehér and Rózsaarany have no page price — Fekete has no Toko entry either, while Égkék is inStock in Toko with 2 units, so the page stock and the live stock disagree for that one SKU) and 512 GB is 499,990 Ft inStock, except Ködös ezüst and Rózsaarany, which have no page price; S26+ 256 GB is 519,990 Ft and 512 GB is 599,990 Ft inStock, except Rózsaarany 256 GB, which has no page price; S26 FE 128 GB is 309,990 Ft and 256 GB is 349,990 Ft inStock (all three colours), while at 512 GB only Áfonya is priced (429,990 Ft, outOfStock). There is no promotion price anywhere: Toko promotionPrice is null and the pages' promotionPriceDisplay equals the list price on every SKU. On the galaxy-s26-ultra page, 256 GB is 599,990 Ft (Kékeslila outOfStock, Fehér inStock; Fekete and Égkék have no page price), 512 GB is 679,990 Ft inStock except Ködös ezüst, which has no page price, and 1 TB is 799,990 Ft (Fekete, inStock).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price. (No HU SKU is ARCHIVED in the checked data; unpriced HU SKUs have no Toko entry at all.)",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Készülék), OPT-007 storage (Memória), colour (Szín) OPT-031, except the A57, whose colour axis is OPT-027. products[].optionMappings[].displayName names a SKU's options in Hungarian (Fekete, Égkék, Kékeslila, Fehér, Ködös ezüst, Rózsaarany, Pisztácia, Grafit, Áfonya, Rózsaszín, Krém, Levendula, Ködös lila, Ködös zöld, Király tengerészkék, Király szürke, Király jegeskék, Király lila); the English colour name is in the option item's englishName (Black, Sky Blue, Cobalt Violet, White, Silver Shadow, Pink Gold, Pistachio, Graphite, Blueberry, Pink, Cream, Lavender, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). get_product's color filter takes either name. A57 storage options carry RAM too (\"128GB｜8GB\", \"256GB｜8GB\", \"512 GB｜12 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in HUF including 27 % VAT (live.taxInfos hu-vat-tax 27). live.promotionPrice is null on every HU SKU: there is no running promotion, so never quote a promotion price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked HU SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Hungary: trade-in values are only shown in the buy page's interactive flow, and the pages carry no headline maximum and no tradeInText at all. The trade-in service is named Készülékbeszámítás. Instalments are 36 months at 16.99 % interest (eipMonth 36, eipRate 16.99; Toko lowestInstallmentInterest 0.1699), not 0 %.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_HU_CODEMODE_TIPS = [
  "Samsung Hungary: take family slugs from samsung_hu_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_hu_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_hu_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createHuSamsungTools(service: HuSamsungService) {
  return [...aemTokoTools(service, "samsung_hu", "Samsung Hungary"), ...aemSkuPageTools(service, "samsung_hu", "Samsung Hungary", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type HuSamsungExtensionOptions = HuSamsungServiceOptions & { service?: HuSamsungService };

/** `registry.install(createHuSamsungExtension())` */
export function createHuSamsungExtension(options: HuSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new HuSamsungService(options);
  return defineExtension({
    name: "samsung_hu",
    namespace: SAMSUNG_HU_NAMESPACE,
    tools: createHuSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_hu", () => SAMSUNG_HU_CODEMODE_TIPS)],
  });
}

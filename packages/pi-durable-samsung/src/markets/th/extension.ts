/**
 * pi-durable integration for Samsung Thailand: tools.samsung_th_* in a `samsung_th` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: TH trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { ThSamsungService, type ThSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_TH_NAMESPACE = {
  name: "samsung_th",
  description: "Samsung Thailand (samsung.com/th) products: family buy pages and per-SKU pages with live THB prices (7 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_th_search({ query }) -> samsung_th_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a57/buy/ (listed in im-sitemap.xml), and unlike Indonesia it carries prices. The Galaxy A17 5G has no family buy page at all and no online price for its 256 GB variants: its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms, and the 128 GB variants (Black, Blue) are ฿10,999 list / ฿8,999 promo, inStock.",
    "The A17 5G 256 GB per-SKU pages embed a schema.org offer (฿9,999, outOfStock) but Toko does not list the codes and the pages carry no list price, so they have no live fields: do not quote ฿9,999 as a buyable price; say the 256 GB cannot be bought online now (out of stock, no Toko entry).",
    "Flip8: 256 GB is ฿42,900 in all four colours (Mint, Pink, Graphite, Cream), inStock; 512 GB is ฿50,900 for Graphite and Cream only — Mint and Pink 512 GB have no page price and no Toko entry. No checked Flip8 SKU has a promotion price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is ฿38,900 list / ฿29,900 promo (except Pink Gold, no price); S26 512 GB only White is priced (฿46,900 / ฿32,900); S26+ 256 GB is ฿45,900 / ฿31,900 (except Pink Gold) and 512 GB Cobalt Violet and White are ฿53,900 / ฿39,900; S26 FE 128 GB is ฿24,900 / ฿20,900 and 256 GB ฿28,900 / ฿24,900, with no 512 GB. On the galaxy-s26-ultra page, 256 GB is ฿50,900 / ฿43,900 and 512 GB ฿58,900 / ฿51,900 (both except Pink Gold); 1 TB has no page price and no Toko entry.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (รุ่น), OPT-007 storage (ความจุ), colour (สี) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pink Gold, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Lilac …). A57 storage options carry RAM too (\"8 GB | 128GB\", \"8 GB | 256 GB\", \"12 GB | 256 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in THB including 7 % VAT (live.taxInfos th-vat-tax 7). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked TH SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment (e.g. ฿715.00 over 60 months for a Flip8 256 GB).",
    "There is no trade-in tool for Thailand: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (฿25,200 on the Flip8 / S26 / S26 Ultra pages, ฿12,700 on the A57 page), not a quote for a device; the pages carry no tradeInText. The trade-in service is named เก่าแลกใหม่รับส่วนลด.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_TH_CODEMODE_TIPS = [
  "Samsung Thailand: take family slugs from samsung_th_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_th_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_th_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createThSamsungTools(service: ThSamsungService) {
  return [...aemTokoTools(service, "samsung_th", "Samsung Thailand"), ...aemSkuPageTools(service, "samsung_th", "Samsung Thailand", { query: "galaxy a17", modelCode: "SM-A176BZKJTHL" })] as const;
}

export type ThSamsungExtensionOptions = ThSamsungServiceOptions & { service?: ThSamsungService };

/** `registry.install(createThSamsungExtension())` */
export function createThSamsungExtension(options: ThSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new ThSamsungService(options);
  return defineExtension({
    name: "samsung_th",
    namespace: SAMSUNG_TH_NAMESPACE,
    tools: createThSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_th", () => SAMSUNG_TH_CODEMODE_TIPS)],
  });
}

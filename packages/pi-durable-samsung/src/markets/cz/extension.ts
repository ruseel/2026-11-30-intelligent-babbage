/**
 * pi-durable integration for Samsung Czechia: tools.samsung_cz_* in a `samsung_cz` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G, Galaxy S26+, Galaxy S26 FE)
 * and for the Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: CZ trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { CzSamsungService, type CzSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CZ_NAMESPACE = {
  name: "samsung_cz",
  description: "Samsung Czechia (samsung.com/cz) products: family buy pages and per-SKU pages with live CZK prices (VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_cz_search({ query }) -> samsung_cz_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_cz_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all, and only the 128 GB variants are sold (Black and Blue 7.290 Kč, in stock; Gray has no online price).",
    "The Galaxy Z Flip8 is sold in Czechia: 256 GB 31.990 Kč (promo 30.590 Kč), 512 GB 36.890 Kč (promo 35.690 Kč); Pink 256 GB is out of stock. The Galaxy Z Flip9 is not sold at all. Do not quote a Flip9 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. The S26 FE per-SKU pages embed a schema.org offer whose price is the promotion price (Blueberry 256 GB: 19.990 Kč, outOfStock).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The A57 Awesome Navy 512 GB|12 GB SKU has no page price and Toko does not know its code — never quote a price for it. S26+ Silver Shadow 256 GB disagrees between the page (outOfStock) and Toko live (inStock); live wins.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Zařízení), OPT-007 storage (Úložiště; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031 (Exkluzivní barvy) or OPT-027 on the Galaxy A57 page (Barva: Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Graphite, Blueberry …).",
    "live.price.value is the list price in CZK including 21 % VAT (live.taxInfos cz-vat-tax 21; the A57/A17 SKUs also carry cz-weee-tax 2.38). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The S26 has no promotion price right now (its promotionPrice equals the list price). live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Czechia: trade-in values are only shown in the buy page's interactive flow. The buy pages carry only the general Samsung Trade-in program text plus a headline maximum (tradeInDiscountPrice 17.132 Kč on the Flip8 and S26 pages, 15.990 Kč on the S26 Ultra page); the A57 page has tradeinUse Y but no headline amount. Never present the headline maximum as a quote for the customer's device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CZ_CODEMODE_TIPS = [
  "Samsung Czechia: take family slugs from samsung_cz_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_cz_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_cz_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createCzSamsungTools(service: CzSamsungService) {
  return [...aemTokoTools(service, "samsung_cz", "Samsung Czechia"), ...aemSkuPageTools(service, "samsung_cz", "Samsung Czechia", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type CzSamsungExtensionOptions = CzSamsungServiceOptions & { service?: CzSamsungService };

/** `registry.install(createCzSamsungExtension())` */
export function createCzSamsungExtension(options: CzSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new CzSamsungService(options);
  return defineExtension({
    name: "samsung_cz",
    namespace: SAMSUNG_CZ_NAMESPACE,
    tools: createCzSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_cz", () => SAMSUNG_CZ_CODEMODE_TIPS)],
  });
}

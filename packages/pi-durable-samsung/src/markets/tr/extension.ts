/**
 * pi-durable integration for Samsung Türkiye: tools.samsung_tr_* in a `samsung_tr` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: TR trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { TrSamsungService, type TrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_TR_NAMESPACE = {
  name: "samsung_tr",
  description: "Samsung Türkiye (samsung.com/tr) products: family buy pages and per-SKU pages with live TRY prices (20 % KDV included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_tr_search({ query }) -> samsung_tr_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_tr_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany and Italy, the A17 5G does have online prices in Türkiye: Black 128 GB is 19.999 TL and every 256 GB variant is 25.999 TL. Gray and Blue 128 GB are the exception: their per-SKU pages embed a schema.org offer (19.999 TL, outOfStock) but Toko does not list the codes, so they have no live fields. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Pink 256/512 GB and Cream 512 GB have no price; S26 and S26+ 512 GB have none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Cihaz), OPT-007 storage (Hafıza | Ram), colour (Renk) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pembe, Grafit Gri, Krem, Yaban Mersini, Su Yeşili …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in TRY including 20 % KDV (live.taxInfos tr-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked TR SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (\"Gönderim tarihi: Aynı gün\" means same-day shipping).",
    "There is no trade-in tool for Türkiye: trade-in values are only shown in the buy page's interactive flow. tradeInText, when the page has it, is its general Takas+ notice (7.000 TL on the Flip8 page, 4.000 TL on the S26 FE), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_TR_CODEMODE_TIPS = [
  "Samsung Türkiye: take family slugs from samsung_tr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_tr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_tr_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createTrSamsungTools(service: TrSamsungService) {
  return [...aemTokoTools(service, "samsung_tr", "Samsung Türkiye"), ...aemSkuPageTools(service, "samsung_tr", "Samsung Türkiye", { query: "galaxy a17", modelCode: "SM-A176BZKBTUR" })] as const;
}

export type TrSamsungExtensionOptions = TrSamsungServiceOptions & { service?: TrSamsungService };

/** `registry.install(createTrSamsungExtension())` */
export function createTrSamsungExtension(options: TrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new TrSamsungService(options);
  return defineExtension({
    name: "samsung_tr",
    namespace: SAMSUNG_TR_NAMESPACE,
    tools: createTrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_tr", () => SAMSUNG_TR_CODEMODE_TIPS)],
  });
}

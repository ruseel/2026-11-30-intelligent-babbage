/**
 * pi-durable integration for Samsung Romania: tools.samsung_ro_* in a `samsung_ro` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: RO trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { RoSamsungService, type RoSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_RO_NAMESPACE = {
  name: "samsung_ro",
  description: "Samsung Romania (samsung.com/ro) products: family buy pages and per-SKU pages with live RON prices (21 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_ro_search({ query }) -> samsung_ro_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_ro_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany, Italy and Australia, the A17 5G does have online prices in Romania: every 128 GB variant is 1.599 lei (Black, Gray and Blue are in stock). Every 256 GB variant is the exception: its per-SKU page embeds no offer and Toko does not list the code, so it has no online price. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 256 GB has no price; S26 Pink Gold at either storage has none either. The S26 FE has a 512 GB version in Romania (unlike Norway): 5.798,63 lei, except Blueberry 512 GB at 5.799,12 lei.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Model), OPT-007 storage (Stocare), colour (Culoare) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Icyblue …). Colour names are English on samsung.com/ro.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in RON including 21 % VAT (live.taxInfos ro-vat-tax 21, plus ro-weee-tax 0.1 absolute). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked RO SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for every checked RO SKU).",
    "There is no trade-in tool for Romania: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is its general trade-in headline (2.043 lei on the Flip8 page, 2.990 lei on the S26 page, 857 lei on the A57 page), not a quote for a device; tradeInText is the page's general trade-in notice, also not a per-device quote.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_RO_CODEMODE_TIPS = [
  "Samsung Romania: take family slugs from samsung_ro_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ro_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ro_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createRoSamsungTools(service: RoSamsungService) {
  return [...aemTokoTools(service, "samsung_ro", "Samsung Romania"), ...aemSkuPageTools(service, "samsung_ro", "Samsung Romania", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type RoSamsungExtensionOptions = RoSamsungServiceOptions & { service?: RoSamsungService };

/** `registry.install(createRoSamsungExtension())` */
export function createRoSamsungExtension(options: RoSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new RoSamsungService(options);
  return defineExtension({
    name: "samsung_ro",
    namespace: SAMSUNG_RO_NAMESPACE,
    tools: createRoSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ro", () => SAMSUNG_RO_CODEMODE_TIPS)],
  });
}

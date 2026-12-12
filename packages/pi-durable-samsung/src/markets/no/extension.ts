/**
 * pi-durable integration for Samsung Norway: tools.samsung_no_* in a `samsung_no` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: NO trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { NoSamsungService, type NoSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_NO_NAMESPACE = {
  name: "samsung_no",
  description: "Samsung Norway (samsung.com/no) products: family buy pages and per-SKU pages with live NOK prices (25 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_no_search({ query }) -> samsung_no_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_no_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany, Italy and Australia, the A17 5G does have online prices in Norway: every 128 GB variant is 3.490 kr (Black is low in stock with 1 left, Gray and Blue are in stock). Every 256 GB variant is the exception: its per-SKU page embeds no offer and Toko does not list the code, so it has no online price. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 512 GB has no price; S26 White 512 GB and Pink Gold / Silver Shadow at either storage have none either, nor do S26+ White, Pink Gold and Silver Shadow; the S26 FE has no 512 GB version at all.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modell), OPT-007 storage (Lagringskapasitet), colour (Eksklusiv farge) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Icyblue …). Colour names are English on samsung.com/no.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in NOK including 25 % VAT (live.taxInfos no-vat-tax 25). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked NO SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for every checked NO SKU).",
    "There is no trade-in tool for Norway: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is its general trade-in headline (1.749 kr on the Flip8 page, 7.812 kr on the S26 page), not a quote for a device; the NO pages carry no tradeInText.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_NO_CODEMODE_TIPS = [
  "Samsung Norway: take family slugs from samsung_no_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_no_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_no_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createNoSamsungTools(service: NoSamsungService) {
  return [...aemTokoTools(service, "samsung_no", "Samsung Norway"), ...aemSkuPageTools(service, "samsung_no", "Samsung Norway", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type NoSamsungExtensionOptions = NoSamsungServiceOptions & { service?: NoSamsungService };

/** `registry.install(createNoSamsungExtension())` */
export function createNoSamsungExtension(options: NoSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new NoSamsungService(options);
  return defineExtension({
    name: "samsung_no",
    namespace: SAMSUNG_NO_NAMESPACE,
    tools: createNoSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_no", () => SAMSUNG_NO_CODEMODE_TIPS)],
  });
}

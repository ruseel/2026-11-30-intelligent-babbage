/**
 * pi-durable integration for Samsung Denmark: tools.samsung_dk_* in a `samsung_dk` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: DK trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { DkSamsungService, type DkSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_DK_NAMESPACE = {
  name: "samsung_dk",
  description: "Samsung Denmark (samsung.com/dk) products: family buy pages and per-SKU pages with live DKK prices (25 % moms included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_dk_search({ query }) -> samsung_dk_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_dk_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany, Italy and Australia, the A17 5G does have online prices in Denmark: every 128 GB variant is 2.399 kr (Black is low in stock with 1 left, Gray and Blue are in stock). Every 256 GB variant is the exception: its per-SKU page embeds no offer and Toko does not list the code, so it has no online price. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 512 GB has no price; S26 Pink Gold / Silver Shadow at either storage and White 512 GB have none either, nor do S26+ White, Pink Gold and Silver Shadow; the S26 FE has no 512 GB version at all.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Model), OPT-007 storage (Hukommelse), colour (Eksklusiv farve) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Icyblue …). Colour names are English on samsung.com/dk.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in DKK including 25 % moms (live.taxInfos dk-vat-tax 25). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The Galaxy S26 and S26 Ultra have a running promotion (S26 256 GB 4 999 kr instead of 8 799 kr, 512 GB 6 499 kr instead of 10 299 kr; S26 Ultra 256 GB 7 499 kr instead of 12 299 kr, 512 GB 8 999 kr instead of 13 799 kr); no checked S26+, S26 FE, Flip8 or A57 SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for every checked DK SKU).",
    "There is no trade-in tool for Denmark: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is its general trade-in headline (1.145 kr on the Flip8 page, 5.340 kr on the S26 page), not a quote for a device; the DK pages carry no tradeInText.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_DK_CODEMODE_TIPS = [
  "Samsung Denmark: take family slugs from samsung_dk_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_dk_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_dk_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createDkSamsungTools(service: DkSamsungService) {
  return [...aemTokoTools(service, "samsung_dk", "Samsung Denmark"), ...aemSkuPageTools(service, "samsung_dk", "Samsung Denmark", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type DkSamsungExtensionOptions = DkSamsungServiceOptions & { service?: DkSamsungService };

/** `registry.install(createDkSamsungExtension())` */
export function createDkSamsungExtension(options: DkSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new DkSamsungService(options);
  return defineExtension({
    name: "samsung_dk",
    namespace: SAMSUNG_DK_NAMESPACE,
    tools: createDkSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_dk", () => SAMSUNG_DK_CODEMODE_TIPS)],
  });
}

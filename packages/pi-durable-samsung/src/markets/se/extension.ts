/**
 * pi-durable integration for Samsung Sverige: tools.samsung_se_* in a `samsung_se` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: SE trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { SeSamsungService, type SeSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_SE_NAMESPACE = {
  name: "samsung_se",
  description: "Samsung Sverige (samsung.com/se) products: family buy pages and per-SKU pages with live SEK prices (25 % moms included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_se_search({ query }) -> samsung_se_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_se_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany and Italy, the A17 5G does have online prices in Sweden: every 128 GB variant is 3 490 kr (Black is lowStock with 1 unit). The 256 GB variants are the exception: their per-SKU pages embed no schema.org offer and Toko returns skeleton entries for the codes, so they have no live fields. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 512 GB has no price; S26 and S26+ Pink Gold and Silver Shadow have none at either storage, nor does S26 White 512 GB; the A57 5G Awesome Icyblue 128 GB has none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modell), OPT-007 storage (Lagring), colour (Exklusiv färg) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Pistachio, Blueberry, Awesome Gray, Awesome Navy, Awesome Icyblue, Awesome Lilac …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in SEK including 25 % moms (live.taxInfos se-vat-tax 25). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The Galaxy S26 FE has a running promotion (128 GB 7 490 kr instead of 9 490 kr, 256 GB 8 690 kr instead of 10 690 kr); no other checked SE SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; Toko returns an empty shippingETA for SE SKUs, so there is no store shipping note to report.",
    "There is no trade-in tool for Sweden: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is the page's general headline figure (up to 9 601 kr on the Flip8 page, up to 7 931 kr on the S26 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_SE_CODEMODE_TIPS = [
  "Samsung Sverige: take family slugs from samsung_se_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_se_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_se_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createSeSamsungTools(service: SeSamsungService) {
  return [...aemTokoTools(service, "samsung_se", "Samsung Sverige"), ...aemSkuPageTools(service, "samsung_se", "Samsung Sverige", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type SeSamsungExtensionOptions = SeSamsungServiceOptions & { service?: SeSamsungService };

/** `registry.install(createSeSamsungExtension())` */
export function createSeSamsungExtension(options: SeSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SeSamsungService(options);
  return defineExtension({
    name: "samsung_se",
    namespace: SAMSUNG_SE_NAMESPACE,
    tools: createSeSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_se", () => SAMSUNG_SE_CODEMODE_TIPS)],
  });
}

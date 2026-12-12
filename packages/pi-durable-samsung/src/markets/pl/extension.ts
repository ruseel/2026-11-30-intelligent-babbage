/**
 * pi-durable integration for Samsung Poland: tools.samsung_pl_* in a `samsung_pl` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: PL trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { PlSamsungService, type PlSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PL_NAMESPACE = {
  name: "samsung_pl",
  description: "Samsung Poland (samsung.com/pl) products: family buy pages and per-SKU pages with live PLN prices (23 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_pl_search({ query }) -> samsung_pl_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_pl_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany and Italy, the A17 5G does have online prices in Poland for 128 GB: Gray and Blue are 1.299 zł list, 1.069 zł in promotion, in stock; Black is 1.299 zł list, 919 zł in promotion, out of stock. The Gray 128 GB per-SKU page embeds a stale schema.org offer (1.199 zł) that disagrees with Toko live (promotion 1.069 zł): Toko live is authoritative. The 256 GB variants have no online price: their per-SKU pages embed no offer and Toko returns a skeleton entry with no price. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Every checked PL SKU has a price. The S26 FE 512 GB exists only in Czarny.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Urządzenie), OPT-007 storage (Pamięć), colour (Kolor) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Zielony, Różowy, Grafitowy, Kremowy, Złoty, Srebrny, Fioletowy, Czarny, Jasnoniebieski, Biały, Jasnozielony, Niebieski, Granatowy, Szary …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. Watch the S26+ 256 GB colours: Biały promotes at 5.599 zł while the other five colours promote at 5.409 zł, all from a 5.999 zł list price.",
    "live.price.value is the list price in PLN including 23 % VAT (live.taxInfos pl-vat-tax 23). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. Every checked PL SKU has a promotion price below its list price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for the checked PL SKUs, so do not invent one).",
    "There is no trade-in tool for Poland: trade-in values are only shown in the buy page's interactive flow. tradeInText, when the page has it, is its general Program Odkup notice (up to 3.000 zł on the Flip8 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_PL_CODEMODE_TIPS = [
  "Samsung Poland: take family slugs from samsung_pl_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_pl_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_pl_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPlSamsungTools(service: PlSamsungService) {
  return [...aemTokoTools(service, "samsung_pl", "Samsung Poland"), ...aemSkuPageTools(service, "samsung_pl", "Samsung Poland", { query: "galaxy a17", modelCode: "SM-A176BZAAEUE" })] as const;
}

export type PlSamsungExtensionOptions = PlSamsungServiceOptions & { service?: PlSamsungService };

/** `registry.install(createPlSamsungExtension())` */
export function createPlSamsungExtension(options: PlSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PlSamsungService(options);
  return defineExtension({
    name: "samsung_pl",
    namespace: SAMSUNG_PL_NAMESPACE,
    tools: createPlSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_pl", () => SAMSUNG_PL_CODEMODE_TIPS)],
  });
}

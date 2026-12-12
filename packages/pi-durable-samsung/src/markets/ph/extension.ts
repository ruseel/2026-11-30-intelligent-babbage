/**
 * pi-durable integration for Samsung Philippines: tools.samsung_ph_* in a `samsung_ph` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: PH trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { PhSamsungService, type PhSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PH_NAMESPACE = {
  name: "samsung_ph",
  description: "Samsung Philippines (samsung.com/ph) products: family buy pages and per-SKU pages with live PHP prices (12 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_ph_search({ query }) -> samsung_ph_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page — except the Galaxy A57 5G, whose family buy page is /smartphones/galaxy-a57/buy/ (listed in im-sitemap.xml, not under /galaxy-a/).",
    "The Galaxy A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404. It is sold only from per-SKU pages: samsung_ph_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_ph_get_sku_page({ modelCode }). Unlike Germany, Italy and Australia, the A17 5G does have online prices in the Philippines: Black 128 GB is ₱16,490 and in stock; Gray 128 GB is ₱16,490 but out of stock; Gray 256 GB is ₱19,889.99, out of stock. Black 256 GB and Blue 256 GB have no Toko entry and no price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 256 GB and Graphite/Cream 512 GB have no price; every S26 and S26+ SKU except Silver Shadow 512 GB has none; the A57 Navy/Icyblue/Gray 512 GB, Navy/Gray 128 GB and Icyblue 256 GB have none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy …). On the A57 page the storage options are named RAM-first (\"8 GB | 128 GB\"), so the storage filter matches the option name's start, not \"128\".",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in PHP including 12 % VAT (live.taxInfos ph-vat-tax 12). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The Flip8 256 GB is ₱77,990 list / ₱67,990 promo and the 512 GB ₱91,990 / ₱81,990; the S26 512 GB Silver Shadow is ₱82,990 / ₱74,691 and the S26+ 512 GB Silver Shadow ₱98,990 / ₱89,091; the A57 512 GB Awesome Lilac is ₱49,190 / ₱39,352. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written. The A57 page marks every priced SKU outOfStock, but Toko reports the Navy 256 GB inStock (1 left): live.stock is the Toko value.",
    "There is no trade-in tool for the Philippines: trade-in values are only shown in the buy page's interactive flow. tradeInText, when the page has it, is its general notice (up to ₱51,100 on the Flip8 page, up to ₱39,725 on the S26 page with a ₱6,000 guaranteed value on S26+ and ₱5,000 on S26, up to ₱9,985 on the A57 page), not a quote for a device. tradeInDiscountPrice is that headline maximum.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_PH_CODEMODE_TIPS = [
  "Samsung Philippines: take family slugs from samsung_ph_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ph_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ph_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPhSamsungTools(service: PhSamsungService) {
  return [...aemTokoTools(service, "samsung_ph", "Samsung Philippines"), ...aemSkuPageTools(service, "samsung_ph", "Samsung Philippines", { query: "galaxy a17", modelCode: "SM-A176BZKHPHL" })] as const;
}

export type PhSamsungExtensionOptions = PhSamsungServiceOptions & { service?: PhSamsungService };

/** `registry.install(createPhSamsungExtension())` */
export function createPhSamsungExtension(options: PhSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PhSamsungService(options);
  return defineExtension({
    name: "samsung_ph",
    namespace: SAMSUNG_PH_NAMESPACE,
    tools: createPhSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ph", () => SAMSUNG_PH_CODEMODE_TIPS)],
  });
}

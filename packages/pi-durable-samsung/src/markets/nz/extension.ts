/**
 * pi-durable integration for Samsung New Zealand: tools.samsung_nz_* in a `samsung_nz` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: NZ trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { NzSamsungService, type NzSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_NZ_NAMESPACE = {
  name: "samsung_nz",
  description: "Samsung New Zealand (samsung.com/nz) products: family buy pages and per-SKU pages with live NZD prices (15 % GST included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_nz_search({ query }) -> samsung_nz_get_product({ family }). Flagships (S26, S26 Ultra, Z Flip8) have family buy pages; the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (h.buyUrl is the page, no galaxy-a series).",
    "Some models are only sold from per-SKU pages: samsung_nz_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_nz_get_sku_page({ modelCode }). Try it when samsung_nz_search finds nothing. Unlike Australia, the Galaxy A17 5G has an online price in New Zealand: its per-SKU page embeds a schema.org offer (128 GB 529 NZD, in stock) and Toko lists the code at the same price. The A17 LTE 128 GB Light Blue page embeds an offer too (279 NZD, outOfStock) but Toko does not list the code (say so; do not take a price from elsewhere). A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Pink Gold SKUs have no online price: the S26, S26+ and S26 Ultra Pink Gold SKUs carry no page price and Toko answers skeleton entries for them, as do the S26+ 512 GB Sky Blue and White SKUs.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Lilac …). On the Galaxy A57 page the storage options are named RAM-first (\"8 GB | 128 GB\"), so the storage filter matches the start of the option name there.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE, S26+ and S26 on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in NZD including 15 % GST (live.taxInfos nz-gst-tax 15). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The Galaxy Z Flip8 is the exception: its promotion price (256 GB 1,959 NZD, 512 GB 2,299 NZD) is on the buy page only (products[].promotionPrice); Toko carries no promotionPrice for it. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for New Zealand: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (up to $1,130 on the Flip8 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_NZ_CODEMODE_TIPS = [
  "Samsung New Zealand: take family slugs from samsung_nz_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_nz_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_nz_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value ?? s.promotionPrice, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createNzSamsungTools(service: NzSamsungService) {
  return [...aemTokoTools(service, "samsung_nz", "Samsung New Zealand"), ...aemSkuPageTools(service, "samsung_nz", "Samsung New Zealand", { query: "galaxy a17", modelCode: "SM-A176BZKHXNZ" })] as const;
}

export type NzSamsungExtensionOptions = NzSamsungServiceOptions & { service?: NzSamsungService };

/** `registry.install(createNzSamsungExtension())` */
export function createNzSamsungExtension(options: NzSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new NzSamsungService(options);
  return defineExtension({
    name: "samsung_nz",
    namespace: SAMSUNG_NZ_NAMESPACE,
    tools: createNzSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_nz", () => SAMSUNG_NZ_CODEMODE_TIPS)],
  });
}

/**
 * pi-durable integration for Samsung Australia: tools.samsung_au_* in a `samsung_au` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: AU trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { AuSamsungService, type AuSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_AU_NAMESPACE = {
  name: "samsung_au",
  description: "Samsung Australia (samsung.com/au) products: family buy pages and per-SKU pages with live AUD prices (10 % GST included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_au_search({ query }) -> samsung_au_get_product({ family }). Flagships (S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages; the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (h.buyUrl is the page, no galaxy-a series).",
    "Some models are only sold from per-SKU pages: samsung_au_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_au_get_sku_page({ modelCode }). Try it when samsung_au_search finds nothing. Like Italy and Germany, the Galaxy A17 5G has no online price in Australia: its per-SKU page embeds a schema.org Product with a sku but no offer, and Toko does not list the code (say so; do not take a price from elsewhere). A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Only one Galaxy Z Flip8 SKU is priced at all: Mint 256 GB (SM-F776BLGAATS) at $1,949, low in stock; the other seven SKUs, including Mint 512 GB, have no online price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Lilac …). On the Galaxy A57 page the storage options are named RAM-first (\"8 GB | 128 GB\"), so the storage filter matches the start of the option name there.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE, S26+ and S26 on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in AUD including 10 % GST (live.taxInfos au-gst-tax 10). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Australia: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (up to $870 on the Flip8 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_AU_CODEMODE_TIPS = [
  "Samsung Australia: take family slugs from samsung_au_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_au_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_au_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createAuSamsungTools(service: AuSamsungService) {
  return [...aemTokoTools(service, "samsung_au", "Samsung Australia"), ...aemSkuPageTools(service, "samsung_au", "Samsung Australia", { query: "galaxy a17", modelCode: "SM-A176BZKCATS" })] as const;
}

export type AuSamsungExtensionOptions = AuSamsungServiceOptions & { service?: AuSamsungService };

/** `registry.install(createAuSamsungExtension())` */
export function createAuSamsungExtension(options: AuSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new AuSamsungService(options);
  return defineExtension({
    name: "samsung_au",
    namespace: SAMSUNG_AU_NAMESPACE,
    tools: createAuSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_au", () => SAMSUNG_AU_CODEMODE_TIPS)],
  });
}

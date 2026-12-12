/**
 * pi-durable integration for Samsung Singapore: tools.samsung_sg_* in a `samsung_sg` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: SG trade-in values are
 * not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { SgSamsungService, type SgSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_SG_NAMESPACE = {
  name: "samsung_sg",
  description: "Samsung Singapore (samsung.com/sg) products: family buy pages and per-SKU pages with live SGD prices (9 % GST included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_sg_search({ query }) -> samsung_sg_get_product({ family }). Flagships (S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages; the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (h.buyUrl is the page, no galaxy-a series).",
    "Some models are only sold from per-SKU pages: samsung_sg_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_sg_get_sku_page({ modelCode }). Try it when samsung_sg_search finds nothing. Unlike Italy, Germany and Australia, the Galaxy A17 5G does have online prices in Singapore: Black, Gray and Blue 128 GB are $428 in Toko, and the saleable Blue page (SM-A176BZBJXSP) embeds a schema.org offer ($428, inStock). A second Blue code (SM-A176BZBHXSP) is $328 in Toko but its page is not saleable and embeds no offer, so do not quote it as the Blue price. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Five of the eight Galaxy Z Flip8 SKUs are priced: Mint 256 GB $1,678 (out of stock), Graphite 256 GB $1,678 / 512 GB $1,978, Cream 256 GB $1,678 / 512 GB $1,978; Mint 512 GB and both Pink SKUs have no online price. On the galaxy-s26 page the S26 Sky Blue 256/512 GB has no online price either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Awesome Navy, Awesome Lilac …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE, S26+ and S26 on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in SGD including 9 % GST (live.taxInfos sg-gst-tax-9). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked SG SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Singapore: trade-in values are only shown in the buy page's interactive flow. tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (up to $679 on the Flip8 page, $10 minimum), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_SG_CODEMODE_TIPS = [
  "Samsung Singapore: take family slugs from samsung_sg_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_sg_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_sg_get_product({ family: \"galaxy-z-flip8\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createSgSamsungTools(service: SgSamsungService) {
  return [...aemTokoTools(service, "samsung_sg", "Samsung Singapore"), ...aemSkuPageTools(service, "samsung_sg", "Samsung Singapore", { query: "galaxy a17", modelCode: "SM-A176BZBJXSP" })] as const;
}

export type SgSamsungExtensionOptions = SgSamsungServiceOptions & { service?: SgSamsungService };

/** `registry.install(createSgSamsungExtension())` */
export function createSgSamsungExtension(options: SgSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SgSamsungService(options);
  return defineExtension({
    name: "samsung_sg",
    namespace: SAMSUNG_SG_NAMESPACE,
    tools: createSgSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_sg", () => SAMSUNG_SG_CODEMODE_TIPS)],
  });
}

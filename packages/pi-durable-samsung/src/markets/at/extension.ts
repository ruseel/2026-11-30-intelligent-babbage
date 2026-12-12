/**
 * pi-durable integration for Samsung Austria: tools.samsung_at_* in a `samsung_at` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page. No trade-in tool: AT trade-in values are
 * not on a public endpoint, and the checked buy pages carry no trade-in notice at all.
 *
 * A promotion is running (checked 2026-12-12): live.promotionPrice is below live.price on every checked AT SKU
 * (Flip8 256 GB 1.299 € / 1.099 €, S26 256 GB 1.099 € / 799 €, A57 128 GB 579 € / 479 €). The A17 5G has no online price:
 * no family buy page (404), per-SKU pages without a schema.org offer, Toko skeleton entries. The S26 FE is a model option
 * (OPT-015) of the galaxy-s26 buy page; the S26+ 256 GB SKUs mostly have no page price (Pink Gold and Silver Shadow are
 * priced) and Toko answers skeleton entries for the unpriced ones.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { AtSamsungService, type AtSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_AT_NAMESPACE = {
  name: "samsung_at",
  description: "Samsung Austria (samsung.com/at) products: family buy pages and per-SKU pages with live EUR prices (20 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_at_search({ query }) -> samsung_at_get_product({ family }). Flagships and Galaxy A families (A57, A37 …) have family buy pages; A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "Some models are only sold from per-SKU pages: samsung_at_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_at_get_sku_page({ modelCode }). Try it when samsung_at_search finds nothing. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modell), OPT-007 storage (Speicher), colour (Farbe) OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Awesome Navy …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 20 % VAT (live.taxInfos at-gst-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. A promotion is running on samsung.com/at right now (checked 2026-12-12): every checked SKU has a promotionPrice below its list price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for the checked AT SKUs: the store shows no shipping note).",
    "There is no trade-in tool for Austria: trade-in values are only shown in the buy page's interactive flow, and the checked buy pages carry no trade-in notice at all (no tradeInText, no tradeInDiscountPrice). Do not quote a trade-in amount for Austria.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_AT_CODEMODE_TIPS = [
  "Samsung Austria: take family slugs from samsung_at_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_at_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_at_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createAtSamsungTools(service: AtSamsungService) {
  return [...aemTokoTools(service, "samsung_at", "Samsung Austria"), ...aemSkuPageTools(service, "samsung_at", "Samsung Austria", { query: "galaxy a17", modelCode: "SM-A176BZAAEUE" })] as const;
}

export type AtSamsungExtensionOptions = AtSamsungServiceOptions & { service?: AtSamsungService };

/** `registry.install(createAtSamsungExtension())` */
export function createAtSamsungExtension(options: AtSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new AtSamsungService(options);
  return defineExtension({
    name: "samsung_at",
    namespace: SAMSUNG_AT_NAMESPACE,
    tools: createAtSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_at", () => SAMSUNG_AT_CODEMODE_TIPS)],
  });
}

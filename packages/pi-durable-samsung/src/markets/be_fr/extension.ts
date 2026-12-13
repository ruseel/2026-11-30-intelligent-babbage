/**
 * pi-durable integration for Samsung Belgium, French storefront: tools.samsung_be_fr_* in a `samsung_be_fr` namespace.
 * Family buy pages through the shared AEM + Toko tools, per-SKU pages for models with no family buy page. No trade-in
 * tool: the storefront is in the buy pages' newHybrisGpvTradein list, but GPV sku-devices bel/be_fr answers 404
 * (StorePromoDetailsNotFound) and gbr/be_fr answers 404 too; the Belgian price map is served only under bel/be for
 * the Dutch storefront, so no per-device quote is built for be_fr. The buy page's reprise notice is general, not a
 * quote for one old device.
 *
 * Same store, same prices as the Dutch storefront (samsung.com/be): EUR including 21 % VAT. SKUs with no price on
 * the buy page (S26+ 256 GB, A57 512 GB Awesome Lilac) still have ARCHIVED Toko entries with a price: report them as
 * having no price on the buy page, never as buyable at the Toko price. The A57 colour axis is OPT-027 (Awesome Navy /
 * Awesome Gray / Awesome Icyblue / Awesome Lilac); the S26 FE is a model option (OPT-015) of the galaxy-s26 buy page;
 * A17 5G has no family buy page and is sold only from per-SKU pages. Option labels are French (Modèle, Stockage) and
 * storage is written in Go (256 Go), but colour names stay English (Mint, Awesome Gray …).
 */
import { defineExtension, defineTool, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { BeFrSamsungService, type BeFrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_BE_FR_NAMESPACE = {
  name: "samsung_be_fr",
  description: "Samsung Belgium, French storefront (samsung.com/be_fr) products: family buy pages and per-SKU pages with live EUR prices (21 % VAT included) and stock. The reference storefront for Luxembourg, which has no own Samsung site.",
  instructions: [
    "Flow: samsung_be_fr_search({ query }) -> samsung_be_fr_get_product({ family }). Flagships (Galaxy S26, S26 Ultra, Z Flip8) have family buy pages; Galaxy A families (A57 …) sit under /galaxy-a/ (h.series), h.buyUrl is the page. Some models are only sold from per-SKU pages: samsung_be_fr_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_be_fr_get_sku_page({ modelCode }). Try it when samsung_be_fr_search finds nothing. A SKU page's schema.org offer price is the store's current price; Toko's live.price is the list price and live.promotionPrice, when below it, is what the store charges.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26+ 256 GB SKUs and the A57 512 GB Awesome Lilac SKU have no price on the buy page, even though Toko lists them as ARCHIVED with a price: report them as having no price on the buy page, never as buyable at the Toko price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Modèle), OPT-007 storage (Stockage), colour OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Awesome Navy …). Storage is written in Go on this storefront (256 Go).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 21 % VAT (live.taxInfos be-vat-tax 21, plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08 (Flip8) / 0.18 (S26, A57, A17), all absolute). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked BE_FR SKU has a promotion price below its list price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for the checked BE_FR SKUs: the store shows no shipping note).",
    "There is no trade-in tool for this storefront: no public endpoint quotes one old device for be_fr (GPV bel/be_fr and gbr/be_fr both answer 404). The buy page's reprise notice is general, not a quote: tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice, not a quote for a device. Do not quote the Dutch storefront's bel/be price map as a be_fr quote.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_BE_FR_CODEMODE_TIPS = [
  "Samsung Belgium (French): take family slugs from samsung_be_fr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_be_fr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_be_fr_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createBeFrSamsungTools(service: BeFrSamsungService) {
  return [...aemTokoTools(service, "samsung_be_fr", "Samsung Belgium, French storefront"), ...aemSkuPageTools(service, "samsung_be_fr", "Samsung Belgium, French storefront", { query: "galaxy a17", modelCode: "SM-A176BZAAEUB" })] as const;
}

export type BeFrSamsungExtensionOptions = BeFrSamsungServiceOptions & { service?: BeFrSamsungService };

/** `registry.install(createBeFrSamsungExtension())` */
export function createBeFrSamsungExtension(options: BeFrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new BeFrSamsungService(options);
  return defineExtension({
    name: "samsung_be_fr",
    namespace: SAMSUNG_BE_FR_NAMESPACE,
    tools: createBeFrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_be_fr", () => SAMSUNG_BE_FR_CODEMODE_TIPS)],
  });
}

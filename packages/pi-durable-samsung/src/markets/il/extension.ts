/**
 * pi-durable integration for Samsung Israel: tools.samsung_il_* in a `samsung_il` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: IL trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { IlSamsungService, type IlSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_IL_NAMESPACE = {
  name: "samsung_il",
  description: "Samsung Israel (samsung.com/il) products: family buy pages and per-SKU pages with live ILS prices (18 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_il_search({ query }) -> samsung_il_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_il_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all, and no online price: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list the codes.",
    "Unlike Germany and Italy, the A17 5G has no online price in Israel either: Black, Gray and Light Blue 128 GB and 256 GB are all unpriced online. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Pink 256 GB and 512 GB have no price; the S26 FE Pistachio 128 GB and 512 GB have none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (מכשיר), OPT-007 storage (נפח אחסון), colour (צבע) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (ירוק/mint, ורוד/pink, שחור/graphite, קרם/cream, ורוד זהב/pink gold, כסוף/silver shadow, סגול/cobalt violet, כחול/sky blue, לבן/white, פיסטוק/Pistachio, אפור כהה/Graphite, סגול כהה/Blueberry …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. The S26 FE per-SKU pages carry schema.org Product offers (Blueberry 256 GB 2,649 ₪ inStock); the sitemap briefly listed a wrong code for that page (SM-S741BZVGTUR, HTTP 404) and now lists SM-S741BZVGMEC.",
    "live.price.value is the list price in ILS including 18 % VAT (live.taxInfos il-vat-tax 18). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked IL SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (Toko answers no shippingETA for the checked IL SKUs).",
    "There is no trade-in tool for Israel: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is its general trade-in notice (up to 4,440 ₪ for the old device on the Flip8 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_IL_CODEMODE_TIPS = [
  "Samsung Israel: take family slugs from samsung_il_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_il_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_il_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createIlSamsungTools(service: IlSamsungService) {
  return [...aemTokoTools(service, "samsung_il", "Samsung Israel"), ...aemSkuPageTools(service, "samsung_il", "Samsung Israel", { query: "galaxy a17", modelCode: "SM-A175FZKNMEC" })] as const;
}

export type IlSamsungExtensionOptions = IlSamsungServiceOptions & { service?: IlSamsungService };

/** `registry.install(createIlSamsungExtension())` */
export function createIlSamsungExtension(options: IlSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new IlSamsungService(options);
  return defineExtension({
    name: "samsung_il",
    namespace: SAMSUNG_IL_NAMESPACE,
    tools: createIlSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_il", () => SAMSUNG_IL_CODEMODE_TIPS)],
  });
}

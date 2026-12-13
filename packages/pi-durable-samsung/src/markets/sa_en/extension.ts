/**
 * pi-durable integration for Samsung Saudi Arabia, English: tools.samsung_sa_en_* in a `samsung_sa_en` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: SA_EN trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { SaEnSamsungService, type SaEnSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_SA_EN_NAMESPACE = {
  name: "samsung_sa_en",
  description: "Samsung Saudi Arabia, English (samsung.com/sa_en) products: family buy pages and per-SKU pages with live SAR prices (15 % VAT included), stock and shipping notes. The site is in English.",
  instructions: [
    "Flow: samsung_sa_en_search({ query }) -> samsung_sa_en_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_sa_en_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Türkiye, the A17 5G has no online price in Saudi Arabia at all: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list the codes. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "The Galaxy Z Flip8 likewise has no online price in Saudi Arabia: its buy page lists 8 SKUs (4 colours x 256/512 GB) with no page price, and Toko answers skeleton entries for all of them. The Galaxy S26 256 GB also has no online price; only its 512 GB is priced (5,299 SAR).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). S26+ 512 GB Cobalt Violet, Black and White have no price; A57 5G 128 GB Navy and Icyblue, 256 GB 12 GB Gray and Icyblue, and 256 GB 8 GB Navy have none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Color) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Awesome Navy, Awesome Icyblue, Awesome Gray, Awesome Lilac …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in SAR including 15 % VAT (live.taxInfos sa-vat-tax 15). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The S26 FE has promotion prices (128 GB 2,499 SAR vs 2,799 list, 256 GB 2,949 vs 3,199, 512 GB 3,699 vs 3,999). live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Saudi Arabia: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is the headline maximum (3,085 SAR on the Flip8 and S26 pages, 2,945 SAR on the A57 page), not a quote for a device. The A57 page's trade-in service states the maximum in words (up to 2,945 SAR cash refund).",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_SA_EN_CODEMODE_TIPS = [
  "Samsung Saudi Arabia, English: take family slugs from samsung_sa_en_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_sa_en_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_sa_en_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createSaEnSamsungTools(service: SaEnSamsungService) {
  return [...aemTokoTools(service, "samsung_sa_en", "Samsung Saudi Arabia, English"), ...aemSkuPageTools(service, "samsung_sa_en", "Samsung Saudi Arabia, English", { query: "galaxy a17", modelCode: "SM-A176BZKEMEA" })] as const;
}

export type SaEnSamsungExtensionOptions = SaEnSamsungServiceOptions & { service?: SaEnSamsungService };

/** `registry.install(createSaEnSamsungExtension())` */
export function createSaEnSamsungExtension(options: SaEnSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SaEnSamsungService(options);
  return defineExtension({
    name: "samsung_sa_en",
    namespace: SAMSUNG_SA_EN_NAMESPACE,
    tools: createSaEnSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_sa_en", () => SAMSUNG_SA_EN_CODEMODE_TIPS)],
  });
}

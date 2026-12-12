/**
 * pi-durable integration for Samsung Suomi: tools.samsung_fi_* in a `samsung_fi` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: FI trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { FiSamsungService, type FiSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_FI_NAMESPACE = {
  name: "samsung_fi",
  description: "Samsung Suomi (samsung.com/fi) products: family buy pages and per-SKU pages with live EUR prices (25.5 % ALV included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_fi_search({ query }) -> samsung_fi_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_fi_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany and Italy, the A17 5G does have online prices in Finland: every 128 GB variant is 299 € (Black is lowStock with 1 unit and no promotion price; Gray and Blue carry a 199 € promotion price). The 256 GB variants are the exception: their per-SKU pages embed no price and Toko returns skeleton entries for the codes, so they have no live fields. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Flip8 Mint 512 GB has no price; S26 and S26+ Pink Gold and Silver Shadow have none at either storage, nor does S26 White 512 GB; the S26 Ultra Pink Gold, Silver Shadow and White 1 TB and Cobalt Violet 512 GB have none either; the A57 5G Awesome Icyblue 128 GB has none either.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Malli), OPT-007 storage (Tallennustila), colour (Ekslusiivinen väri) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Pistachio, Blueberry, Awesome Gray, Awesome Navy, Awesome Icyblue, Awesome Lilac …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 25.5 % ALV (live.taxInfos fi-vat-tax 25.5). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. A promotion is running on the S26 (256 GB 899 € instead of 1 149 €, 512 GB 1 099 € instead of 1 349 €), S26+ (256 GB 999 € instead of 1 419 €, 512 GB 1 199 € instead of 1 619 €), S26 Ultra 256 GB (1 299 € instead of 1 619 €) and 512 GB (1 499 € instead of 1 819 €), S26 FE (128 GB 799 € instead of 819 €, 256 GB 899 € instead of 919 €), A57 5G (128 GB 449 € instead of 599 €, 256 GB 499 € instead of 679,01 €) and A17 5G 128 GB Gray and Blue (199 € instead of 299 €); the Flip8, the S26 Ultra 1 TB and the A17 5G 128 GB Black have no promotion price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; Toko returns an empty shippingETA for FI SKUs, so there is no store shipping note to report.",
    "There is no trade-in tool for Finland: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is the page's general headline figure (up to 872 € on the Flip8 page, up to 725 € on the S26 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_FI_CODEMODE_TIPS = [
  "Samsung Suomi: take family slugs from samsung_fi_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_fi_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_fi_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createFiSamsungTools(service: FiSamsungService) {
  return [...aemTokoTools(service, "samsung_fi", "Samsung Suomi"), ...aemSkuPageTools(service, "samsung_fi", "Samsung Suomi", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" })] as const;
}

export type FiSamsungExtensionOptions = FiSamsungServiceOptions & { service?: FiSamsungService };

/** `registry.install(createFiSamsungExtension())` */
export function createFiSamsungExtension(options: FiSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new FiSamsungService(options);
  return defineExtension({
    name: "samsung_fi",
    namespace: SAMSUNG_FI_NAMESPACE,
    tools: createFiSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_fi", () => SAMSUNG_FI_CODEMODE_TIPS)],
  });
}

/**
 * pi-durable integration for Samsung United Arab Emirates (Arabic): tools.samsung_ae_ar_* in a `samsung_ae_ar` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: UAE trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { AeArSamsungService, type AeArSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_AE_AR_NAMESPACE = {
  name: "samsung_ae_ar",
  description: "Samsung United Arab Emirates, Arabic (samsung.com/ae_ar) products: family buy pages and per-SKU pages with live AED prices (5 % VAT included), stock and shipping notes. The site is in Arabic (ar-AE, RTL).",
  instructions: [
    "Flow: samsung_ae_ar_search({ query }) -> samsung_ae_ar_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page. The store's default language is Arabic (ar-AE, RTL); option displayNames on the buy pages are Arabic (use the englishName in parentheses when you answer in another language). The English mirror at /ae/ carries identical prices and stock; this service only reads the Arabic pages.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_ae_ar_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all. The Galaxy A17 5G has no online price in the UAE at all: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list the codes. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "The Galaxy Z Flip8 is priced only at 512 GB: Mint (أخضر فاتح), Graphite (جرافيتي) and Cream (كريمي) are 5,499 AED in stock; Pink (زهري) 512 GB and every 256 GB SKU have no online price (no page price, Toko answers skeleton entries for them). The Galaxy S26 256 GB is 3,999 AED in stock except Black (أسود), which has no online price; S26 512 GB is priced only for Silver Shadow (فضي داكن) (4,799 AED, out of stock). The S26+ is priced only at 512 GB (Silver Shadow, Sky Blue (أزرق سماوي) and White (أبيض), 5,499 AED in stock); its 256 GB SKUs have no online price. The S26 Ultra is priced only at 1 TB (Sky Blue, Pink Gold (ذهبي وردي), Cobalt Violet (بنفسجي غامق) and White, 7,899 AED in stock); every 256 GB / 512 GB SKU and Black / Silver Shadow 1 TB have no online price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Storage is read from the option displayName, not the code suffix: on the galaxy-s26 page the S26+ 256 GB SKUs are the IMEA codes and its 512 GB SKUs the OMEA codes (the S26 is the other way round). The S26+ model option is written \"+Galaxy S26\" on the Arabic page (the plus comes first, RTL).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour (Colour) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint أخضر فاتح, Pink زهري, Graphite جرافيتي, Cream كريمي, Pink Gold ذهبي وردي, Silver Shadow فضي داكن, Cobalt Violet بنفسجي غامق, Black أسود, Sky Blue أزرق سماوي, White أبيض, Pistachio فستقي, Blueberry أزرق بلوبيري, Awesome Navy كحلي أوسوم, Awesome Icyblue أزرق ثلجي أوسوم, Awesome Gray رمادي أوسوم, Awesome Lilac ليلكي أوسوم …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in AED including 5 % VAT (live.taxInfos ae-vat-tax 5). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The S26 FE has no promotion price (256 GB 3,059 AED). live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for the UAE: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice, when the page has it, is the headline maximum (1,630 AED on the Flip8 page; the S26, S26 Ultra and A57 pages carry none), not a quote for a device. The A57 Navy 128 GB per-SKU page embeds a JSON-LD Product with no sku, so get_sku_page answers no_data for SM-A576BDBMMEA even though the family buy page prices it at 1,919 AED. The S26 FE per-SKU pages on the Arabic site carry a JSON-LD Product with a sku but no offer at all (unlike the English site, where the offer is the list price 3,059 AED), so the S26 FE price comes from the buy page and Toko, not from the per-SKU page.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_AE_AR_CODEMODE_TIPS = [
  "Samsung United Arab Emirates (Arabic): take family slugs from samsung_ae_ar_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ae_ar_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ae_ar_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createAeArSamsungTools(service: AeArSamsungService) {
  return [...aemTokoTools(service, "samsung_ae_ar", "Samsung United Arab Emirates (Arabic)"), ...aemSkuPageTools(service, "samsung_ae_ar", "Samsung United Arab Emirates (Arabic)", { query: "galaxy a17", modelCode: "SM-A176BZAEMEA" })] as const;
}

export type AeArSamsungExtensionOptions = AeArSamsungServiceOptions & { service?: AeArSamsungService };

/** `registry.install(createAeArSamsungExtension())` */
export function createAeArSamsungExtension(options: AeArSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new AeArSamsungService(options);
  return defineExtension({
    name: "samsung_ae_ar",
    namespace: SAMSUNG_AE_AR_NAMESPACE,
    tools: createAeArSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ae_ar", () => SAMSUNG_AE_AR_CODEMODE_TIPS)],
  });
}

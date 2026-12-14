/**
 * pi-durable integration for Samsung Slovakia: tools.samsung_sk_* in a `samsung_sk` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17, both the 5G SM-A176B and the
 * LTE SM-A175F) and for the Galaxy A57 5G's and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: SK trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { SkSamsungService, type SkSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_SK_NAMESPACE = {
  name: "samsung_sk",
  description: "Samsung Slovakia (samsung.com/sk) products: family buy pages and per-SKU pages with live EUR prices (23 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_sk_search({ query }) -> samsung_sk_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page. The Flip8 family slug is galaxy-z-flip8 (with the Z).",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series). The Galaxy A17 has no family buy page at all and its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms: the A17 5G (SM-A176B) 128 GB Black per-SKU page embeds a schema.org offer of 309 €, inStock, and Toko lists 309 € with no promotion price, inStock; Blue is 309 € outOfStock and Gray has no page offer and no Toko entry; the A17 LTE (SM-A175F) 128 GB per-SKU pages embed no offer and Toko has no entry for them. There is no 256 GB A17 in Slovakia.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1,129 € / promo 1,069 € in Black (inStock), Sky Blue and White (outOfStock), while Pink Gold, Silver Shadow and Cobalt Violet have no page price and no Toko entry at 256 GB; S26 512 GB is 1,329 € / promo 1,279 € in all six colours, inStock; S26+ 256 GB is 1,379 € / promo 1,299 € in Black, Sky Blue, Silver Shadow, Cobalt Violet and White, all outOfStock, while Pink Gold has no page price and no Toko entry, and S26+ 512 GB is 1,589 € / promo 1,509 € in all six colours, inStock; S26 FE 128 GB is 799 € / promo 759 € in Pistachio, Graphite and Blueberry, inStock, and 256 GB is 899 € / promo 854 € in Pistachio and Graphite, inStock, while Blueberry 256 GB has no page price and no Toko entry and there is no 512 GB S26 FE in Slovakia. On the galaxy-s26-ultra page, 256 GB is 1,589 € / promo 1,499 € and 512 GB 1,789 € / promo 1,699 € in all six colours, inStock, and 1 TB is 2,199 € / promo 2,099 € in Black, Silver Shadow, Cobalt Violet and White, inStock, while Pink Gold and Sky Blue 1 TB have no page price and no Toko entry.",
    "Galaxy Z Flip8: 256 GB is 1,329 € / promo 1,249 € and 512 GB 1,539 € / promo 1,469 € in all four colours (Mint, Pink, Graphite, Cream), inStock, every SKU with a promotion price. A57 5G: 128 GB is 589 € / promo 559 € and 256 GB 679 € / promo 645 € in all four colours; Awesome Navy and Awesome Gray are inStock in both sizes, Awesome Icyblue and Awesome Lilac are outOfStock in Toko in both sizes, and Awesome Navy 512 GB has no page price and no Toko entry.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Zariadenie), OPT-007 storage (Úložisko), colour OPT-031 (Exkluzívne farby) on most pages but OPT-027 (Farba) on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options in English colour names as the Slovak pages write them (Mint, Pink, Graphite, Cream, Black, Sky Blue, Cobalt Violet, White, Pink Gold, Silver Shadow, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac); the English colour name is also in the option item's englishName. get_product's color filter takes either name. A57 and S26 storage options carry RAM too (\"128 GB｜8 GB\", \"256 GB｜8 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 23 % VAT (live.taxInfos sk-vat-tax 23). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked SK SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Slovakia: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (705 € on the Flip8, S26, S26 Ultra and Fold8 pages; the A57 page has none), not a quote for a device; tradeInText is \"Odpredaj nám svoje staré zariadenie a ušetri\" on the Flip8/S26/S26 Ultra/Fold8 pages and \"Odpredaj nám svoje staré zariadenie a ušetri!\" on the A57 page. Instalments are 24 months at 0 % on Flip8/S26/S26 Ultra and A57.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_SK_CODEMODE_TIPS = [
  "Samsung Slovakia: take family slugs from samsung_sk_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_sk_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_sk_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createSkSamsungTools(service: SkSamsungService) {
  return [...aemTokoTools(service, "samsung_sk", "Samsung Slovakia"), ...aemSkuPageTools(service, "samsung_sk", "Samsung Slovakia", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type SkSamsungExtensionOptions = SkSamsungServiceOptions & { service?: SkSamsungService };

/** `registry.install(createSkSamsungExtension())` */
export function createSkSamsungExtension(options: SkSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SkSamsungService(options);
  return defineExtension({
    name: "samsung_sk",
    namespace: SAMSUNG_SK_NAMESPACE,
    tools: createSkSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_sk", () => SAMSUNG_SK_CODEMODE_TIPS)],
  });
}

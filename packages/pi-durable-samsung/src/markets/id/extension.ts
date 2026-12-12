/**
 * pi-durable integration for Samsung Indonesia: tools.samsung_id_* in a `samsung_id` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G,
 * whose family buy page carries no prices at all.
 * No trade-in tool: ID trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { IdSamsungService, type IdSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_ID_NAMESPACE = {
  name: "samsung_id",
  description: "Samsung Indonesia (samsung.com/id) products: family buy pages and per-SKU pages with live IDR prices (11 % PPN included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_id_search({ query }) -> samsung_id_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a57/buy/ (listed in im-sitemap.xml), but its BC_GROUP carries no prices at all: use samsung_id_search_sku_pages / samsung_id_get_sku_page for A57 prices (Toko lists them there). The Galaxy A17 5G has no family buy page at all and no online price: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list the codes.",
    "Unlike Türkiye, only Cream 256 GB of the Flip8 has an online price: 19.999.000 Rp, outOfStock. Mint, Pink and Graphite 256 GB have no page price and no Toko entry. All four 512 GB colours are 23.999.000 Rp; Mint, Pink and Graphite are inStock, Cream is outOfStock.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is priced only for Cobalt Violet and Black (17.499.000 Rp); S26+ 256/512 GB and S26 512 GB have no price. S26 FE 128 GB is 11.999.000 Rp and 256 GB 13.999.000 Rp; 512 GB only Graphite has a price (17.999.000 Rp).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Perangkat), OPT-007 storage (Kapasitas), colour (Warna) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Cobalt Violet, Black, Pistachio, Blueberry, Awesome Navy, Awesome Grey …). A57 storage options carry RAM too (\"8 GB | 128 GB\", \"8 GB | 256 GB\", \"12 GB | 256 GB\"); the storage filter matches the start of the option name.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model — and on the A57 page no SKU has a page price, so get_product returns no live fields there at all; use the per-SKU pages instead.",
    "live.price.value is the list price in IDR including 11 % PPN (live.taxInfos id-vat-tax 11). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked ID SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked ID SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment (e.g. 999.958 over 24 months for a Flip8 512 GB).",
    "There is no trade-in tool for Indonesia: trade-in values are only shown in the buy page's interactive flow. tradeInText, when the page has it, is its general notice (\"Lebih hemat Rp1 Juta hingga Rp8.9 Juta untuk Galaxy Flip8\"), and tradeInDiscountPrice is its cap (8.900.000 Rp on Flip8, 6.900.000 Rp on the S26 page, 13.600.000 Rp on S26 Ultra; minimum 1.000.000 Rp), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_ID_CODEMODE_TIPS = [
  "Samsung Indonesia: take family slugs from samsung_id_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_id_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_id_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createIdSamsungTools(service: IdSamsungService) {
  return [...aemTokoTools(service, "samsung_id", "Samsung Indonesia"), ...aemSkuPageTools(service, "samsung_id", "Samsung Indonesia", { query: "galaxy a17", modelCode: "SM-A176BZAJXID" })] as const;
}

export type IdSamsungExtensionOptions = IdSamsungServiceOptions & { service?: IdSamsungService };

/** `registry.install(createIdSamsungExtension())` */
export function createIdSamsungExtension(options: IdSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new IdSamsungService(options);
  return defineExtension({
    name: "samsung_id",
    namespace: SAMSUNG_ID_NAMESPACE,
    tools: createIdSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_id", () => SAMSUNG_ID_CODEMODE_TIPS)],
  });
}

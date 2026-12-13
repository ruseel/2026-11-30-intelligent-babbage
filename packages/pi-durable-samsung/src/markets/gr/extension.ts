/**
 * pi-durable integration for Samsung Greece: tools.samsung_gr_* in a `samsung_gr` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: GR trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { GrSamsungService, type GrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_GR_NAMESPACE = {
  name: "samsung_gr",
  description: "Samsung Greece (samsung.com/gr) products: family buy pages and per-SKU pages with live EUR prices (24 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_gr_search({ query }) -> samsung_gr_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 is sold in Greece as Galaxy A17 5G, model SM-A176B — not the LTE SM-A175F: it has no family buy page at all, its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms, and the 128 GB variants are 299 € inStock and the 256 GB variants 459 € inStock (Black, Blue, Gray; the schema.org offer and Toko agree, no promotion).",
    "No promotion price is running anywhere in Greece: every checked SKU's promotionPrice equals its list price in BC_GROUP and Toko returns no promotionPrice at all. Do not invent a promotion price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1.149 € and 512 GB 1.349 € (all five colours, inStock); S26+ is priced on the page in only 4 SKUs (256 GB Sky Blue and Black 1.399,01 €, 512 GB Cobalt Violet and Black 1.599 €, all inStock) and every other S26+ SKU has no page price and no Toko entry; S26 FE 128 GB is 798,99 € (Pistachio, Graphite, Blueberry, inStock), 256 GB 899 € (Graphite only, inStock) and 512 GB 1.099 € (Graphite only, inStock), while Pistachio and Blueberry 256 GB have no price and no Toko entry. On the galaxy-s26-ultra page there are only 12 SKUs: 256 GB 1.599 € (White, Cobalt Violet, Sky Blue, Black, inStock), 512 GB 1.799 € (Pink Gold, White, Cobalt Violet, Sky Blue, Black, inStock) and 1 TB 2.199 € (Black only, inStock); Silver Shadow 512 GB and 1 TB have no price and no Toko entry, and there is no Pink Gold or Silver Shadow 256 GB SKU at all.",
    "Flip8: 256 GB is 1.349 € and 512 GB 1.549 €, inStock in every colour except Pink 256 GB, which has no page price and no Toko entry. A57 5G: 128 GB is 589,91 € (all four colours, inStock) and 256 GB 669,90 € (Awesome Navy outOfStock, the other three inStock); there is no 512 GB in Greece. The A57 per-SKU page's JSON-LD offer says inStock for Navy 256 GB, but BC_GROUP and Toko say outOfStock — trust BC_GROUP/Toko for stock.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. Unpriced GR SKUs have skeleton Toko entries (no code, price or stock), not ARCHIVED listings.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Συσκευή), OPT-007 storage (Χωρητικότητα), colour (Χρώμα) OPT-031 on most pages but OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Pink, Graphite, Cream, Mint, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). A57 storage options carry RAM too (\"128GB｜8GB\", \"256GB｜8GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 24 % VAT (live.taxInfos gr-vat-tax 24) plus absolute gr-weee-tax 0.03 and gr-rb-tax (0.16 on S26, 0.24 on Flip8, 0.34 on S26+/S26 FE/S26 Ultra/A57/A17). live.promotionPrice.value is never below the list price in Greece. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked GR SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment (36-month EIP on every buy page).",
    "There is no trade-in tool for Greece: trade-in values are not on a public endpoint. The Flip8 page carries only a trade-in notice (tradeInDiscountPrice 0; tradeInText says Foxway values the returned device, even a broken or cracked one) and the S26 / S26 Ultra / A57 pages carry no tradeInDiscountPrice and no tradeInText at all; /offer/mobile-trade-in/ is a 404. Do not cite a trade-in amount or a per-device quote for Greece.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_GR_CODEMODE_TIPS = [
  "Samsung Greece: take family slugs from samsung_gr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_gr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_gr_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createGrSamsungTools(service: GrSamsungService) {
  return [...aemTokoTools(service, "samsung_gr", "Samsung Greece"), ...aemSkuPageTools(service, "samsung_gr", "Samsung Greece", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type GrSamsungExtensionOptions = GrSamsungServiceOptions & { service?: GrSamsungService };

/** `registry.install(createGrSamsungExtension())` */
export function createGrSamsungExtension(options: GrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new GrSamsungService(options);
  return defineExtension({
    name: "samsung_gr",
    namespace: SAMSUNG_GR_NAMESPACE,
    tools: createGrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_gr", () => SAMSUNG_GR_CODEMODE_TIPS)],
  });
}

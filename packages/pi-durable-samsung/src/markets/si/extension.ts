/**
 * pi-durable integration for Samsung Slovenia: tools.samsung_si_* in a `samsung_si` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: SI trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { SiSamsungService, type SiSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_SI_NAMESPACE = {
  name: "samsung_si",
  description: "Samsung Slovenia (samsung.com/si) products: family buy pages and per-SKU pages with live EUR prices (22 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_si_search({ query }) -> samsung_si_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The site's pages live under /si/ (Slovenian, the default language). The AEM siteCode and the Toko store code are both si.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 (5G and 4G) has no family buy page at all and its per-SKU pages carry a schema.org Product with a sku but no offer: Toko carries no entry at all (codeless) for any of its 10 codes, so no A17 variant can be bought online at all.",
    "The Galaxy Z Flip8 IS sold in Slovenia: 256 GB Graphite/Cream 1,299 € and 512 GB Graphite/Cream 1,499 €, all inStock. Pink (Rožnata) 256/512 GB has no price anywhere (no page price, Toko codeless). Do not quote a Pink Flip8 price; say it has no online price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1,099 € (all four colours, inStock) and 512 GB has no price anywhere; S26+ 256 GB is 1,349 € (Black and White inStock; Cobalt Violet and Sky Blue have no price) and 512 GB has no price anywhere; S26 FE 128 GB is 799 € (Graphite inStock; Blueberry and Pistachio have no price), 256 GB is 899 € (all three colours inStock) and 512 GB is 1,099 € (Graphite inStock; Blueberry and Pistachio have no price). On the galaxy-s26-ultra page, 256 GB Black is 1,549 € inStock and 1 TB Black is 2,149 € outOfStock; every other S26 Ultra SKU has no price anywhere. There is no promotion price anywhere in Slovenia.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. No SI SKU is ARCHIVED in Toko: unpriced SKUs are simply not listed (codeless entry), so say they have no online price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Model), OPT-007 storage (Shramba), colour (Barva) OPT-031 (OPT-027 on the A57 page). products[].optionMappings[].displayName names a SKU's options in Slovenian (Kobaltno vijolična, Črna, Nebesno modra, Bela, Pistacija, Borovnica, Grafitna, Rožnata, Kremna, Sivka, Vijolična senca, Izjemna mornarsko modra, Izjemna siva, Izjemna ledeno modra, Izjemna lila); the English colour name is in the option item's englishName (Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Graphite, Pink, Cream, Lavender, Violet Shadow, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). get_product's color filter takes either name. A57 storage options carry RAM too (\"128 GB | 8 GB\", \"256 GB | 8 GB\", \"512 GB | 12 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 22 % VAT (live.taxInfos si-vat-tax 22). No SI SKU carries a promotion price. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked SI SKU carries one). There are no instalments in Slovenia (eipUse N on every buy page), so live.lowestInstallmentAmount is never set.",
    "There is no trade-in tool for Slovenia: trade-in values are only shown in the buy page's interactive flow. There is no tradeInDiscountPrice anywhere; tradeInText on the S26 / S26 Ultra / A57 pages is \"Minimalna ocenjena vrednost vaše stare naprave mora biti večja od 40 €, da lahko sodelujete v programu odkupa.\" (the old device's minimum estimated value must exceed €40 to join the buyback program), and the Flip8 / Fold8 / Fold8 Ultra pages carry an empty tradeInText. That €40 is a programme condition, not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_SI_CODEMODE_TIPS = [
  "Samsung Slovenia: take family slugs from samsung_si_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_si_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_si_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createSiSamsungTools(service: SiSamsungService) {
  return [...aemTokoTools(service, "samsung_si", "Samsung Slovenia"), ...aemSkuPageTools(service, "samsung_si", "Samsung Slovenia", { query: "galaxy a17", modelCode: "SM-A176BZKDEUE" })] as const;
}

export type SiSamsungExtensionOptions = SiSamsungServiceOptions & { service?: SiSamsungService };

/** `registry.install(createSiSamsungExtension())` */
export function createSiSamsungExtension(options: SiSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SiSamsungService(options);
  return defineExtension({
    name: "samsung_si",
    namespace: SAMSUNG_SI_NAMESPACE,
    tools: createSiSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_si", () => SAMSUNG_SI_CODEMODE_TIPS)],
  });
}

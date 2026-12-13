/**
 * pi-durable integration for Samsung Switzerland (French storefront): tools.samsung_ch_fr_* in a `samsung_ch_fr`
 * namespace. Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy
 * page (Galaxy A17 5G) and for the Galaxy A57 5G's per-SKU variants.
 * This is the French mirror of the same Swiss store as samsung_ch (/ch/, German): same model codes, same CHF prices,
 * same Toko data — only the page language is French (fr-CH). Answer in French.
 * No trade-in tool: ch_fr trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { ChFrSamsungService, type ChFrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CH_FR_NAMESPACE = {
  name: "samsung_ch_fr",
  description: "Samsung Switzerland, French storefront (samsung.com/ch_fr) products: family buy pages and per-SKU pages with live CHF prices (8.1 % VAT included), stock and shipping notes. The site is in French; option names are French (Appareil, Stockage, Couleur), colour names stay English.",
  instructions: [
    "Flow: samsung_ch_fr_search({ query }) -> samsung_ch_fr_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_ch_fr_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "The Galaxy A17 5G has no online price in Switzerland: its per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list the codes. A SKU page without live has no Samsung.com online price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "The Galaxy A57 5G 128 GB variants likewise have no online price in Switzerland: their buy-page SKUs carry no price and Toko answers skeleton entries for all four. Their per-SKU pages carry stray JSON-LD offers (Awesome Navy 320.93 CHF, Awesome Gray 419 CHF, Awesome Icyblue 319 CHF, Awesome Lilac 419 CHF) with an empty list price; that figure is not a shop price and the buying tool cannot sell those SKUs — never quote it as the price.",
    "The Galaxy Z Flip8 Mint has no online price at either storage, and Pink 256 GB has none either; the other Flip8 SKUs are 256 GB 1,149 CHF (Graphite promotion 1,049 CHF) and 512 GB 1,299 CHF (promotion 1,199 CHF). The Galaxy S26 256 GB is 979 CHF and 512 GB 1,129 CHF in every colour; S26+ 256 GB is 1,159 CHF and 512 GB 1,309 CHF, but Sky Blue, Silver Shadow, Pink Gold 512 GB, Black 512 GB and White 256 GB have no price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26 FE 256 GB is 729 CHF (promotion 629 CHF) and 128 GB 649 CHF (promotion 549 CHF); Blueberry 128 GB has no price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Appareil), OPT-007 storage (Stockage, spelled Storage on the Flip8 page), colour (Couleur) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Pink, Graphite, Cream, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). Storage is written in Go (256 Go = 256 GB).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in CHF including 8.1 % VAT (live.taxInfos ch-vat-tax 8.1, plus the absolute ch-weee-tax 0.19 and ch-copy-tax 4.56 or 5.32 depending on the SKU). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Switzerland: trade-in values are only shown in the buy page's interactive flow. The buy pages' trade-in service states the headline maximum (\"Jusqu'à CHF 542* de valeur de reprise !\" on the Flip8, S26 and S26 Ultra pages), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CH_FR_CODEMODE_TIPS = [
  "Samsung Switzerland (French storefront): take family slugs from samsung_ch_fr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ch_fr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ch_fr_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createChFrSamsungTools(service: ChFrSamsungService) {
  return [...aemTokoTools(service, "samsung_ch_fr", "Samsung Switzerland (French)"), ...aemSkuPageTools(service, "samsung_ch_fr", "Samsung Switzerland (French)", { query: "galaxy a17", modelCode: "SM-A176BZKAEUE" })] as const;
}

export type ChFrSamsungExtensionOptions = ChFrSamsungServiceOptions & { service?: ChFrSamsungService };

/** `registry.install(createChFrSamsungExtension())` */
export function createChFrSamsungExtension(options: ChFrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new ChFrSamsungService(options);
  return defineExtension({
    name: "samsung_ch_fr",
    namespace: SAMSUNG_CH_FR_NAMESPACE,
    tools: createChFrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ch_fr", () => SAMSUNG_CH_FR_CODEMODE_TIPS)],
  });
}

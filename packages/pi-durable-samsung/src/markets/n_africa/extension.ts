/**
 * pi-durable integration for Samsung North Africa: tools.samsung_n_africa_* in a `samsung_n_africa` namespace.
 * Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy page
 * (Galaxy A17 5G, Galaxy A17, Galaxy S26 FE) and for the Galaxy A57 5G's per-SKU variants.
 * No trade-in tool: North Africa trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { NAfricaSamsungService, type NAfricaSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_N_AFRICA_NAMESPACE = {
  name: "samsung_n_africa",
  description: "Samsung North Africa (samsung.com/n_africa) products: the shared French-language storefront for Algeria, Morocco and Tunisia, with family buy pages and per-SKU pages with live MAD prices (20 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_n_africa_search({ query }) -> samsung_n_africa_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "This is one shared storefront for Algeria, Morocco and Tunisia (samsung.com/n_africa/, French, siteCode n_africa); there is no standalone Algerian site. The store is Morocco's: prices are in MAD (Moroccan dirhams), not DZD — never quote a DZD price. Toko answers under /v2/ma.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_n_africa_search finds it; its per-SKU pages are an alternative route. It sells only 256 GB|8 GB at 6 249 MAD with no promotion (Gray outOfStock); the 128 GB variant has no online price. The Galaxy A17 5G has no family buy page at all; its per-SKU pages sell 128 GB|4 Go 2 749.01 MAD, 128 GB|6 Go 3 249 MAD and 256 GB 4 249 MAD, all inStock. The A17 (4G) has per-SKU pages with no price at all.",
    "The Galaxy Z Flip8 is not sold in North Africa at all: no family page, no buy page and no sitemap entry. The newest Flip listed is the Galaxy Z Flip6, whose buy URL redirects to the Galaxy Z listing page with no prices, so it is not buyable online either. The Galaxy Z Flip9 is not sold either. Do not quote a Flip8 or Flip9 price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. The S26 FE 256 GB costs 7 990.01 MAD (Pistachio inStock, Blueberry outOfStock, Graphite unpriced; no promotion).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). S26+ 256 GB Cobalt Violet and Black, S26 256 GB Cobalt Violet, S26 512 GB Cobalt Violet and Black, S26 FE 256 GB Graphite and S26 Ultra 256 GB Pink Gold have no page price; Toko answers skeleton entries for them (not ARCHIVED with a price), so they are not buyable online.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Appareil), OPT-007 storage (Stockage; S26 storage names carry the RAM after a fullwidth bar, e.g. \"256 GB｜12 GB\"), colour OPT-031, or OPT-027 on the Galaxy A57 page (Awesome Navy, Awesome IcyBlue, Awesome Gray, Awesome Lilac). products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Cobalt Violet, Black, Sky Blue, White, Pistachio, Graphite, Blueberry, Pink Gold, Silver Shadow …).",
    "live.price.value is the list price in MAD including 20 % VAT (live.taxInfos ma-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. Priced S26, S26+ and S26 Ultra SKUs have a promotion price right now; the S26 FE and A57 have none. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for North Africa: trade-in values are only shown in the buy page's interactive flow. The buy pages carry no trade-in text at all (tradeinUse N). The /offer/mobile-trade-in/ page announces a 1 000 DH supplement on the trade-in value when buying a Galaxy S25 series phone, with no per-device amounts — never quote it as a value for a specific traded-in phone.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_N_AFRICA_CODEMODE_TIPS = [
  "Samsung North Africa: take family slugs from samsung_n_africa_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_n_africa_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_n_africa_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createNAfricaSamsungTools(service: NAfricaSamsungService) {
  return [...aemTokoTools(service, "samsung_n_africa", "Samsung North Africa"), ...aemSkuPageTools(service, "samsung_n_africa", "Samsung North Africa", { query: "galaxy a17", modelCode: "SM-A176BZKEMWD" })] as const;
}

export type NAfricaSamsungExtensionOptions = NAfricaSamsungServiceOptions & { service?: NAfricaSamsungService };

/** `registry.install(createNAfricaSamsungExtension())` */
export function createNAfricaSamsungExtension(options: NAfricaSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new NAfricaSamsungService(options);
  return defineExtension({
    name: "samsung_n_africa",
    namespace: SAMSUNG_N_AFRICA_NAMESPACE,
    tools: createNAfricaSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_n_africa", () => SAMSUNG_N_AFRICA_CODEMODE_TIPS)],
  });
}

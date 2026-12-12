/**
 * pi-durable integration for Samsung Portugal: tools.samsung_pt_* in a `samsung_pt` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: PT trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { PtSamsungService, type PtSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PT_NAMESPACE = {
  name: "samsung_pt",
  description: "Samsung Portugal (samsung.com/pt) products: family buy pages and per-SKU pages with live EUR prices (23 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_pt_search({ query }) -> samsung_pt_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml). The Galaxy A17 is sold in Portugal as Galaxy A17 (LTE), model SM-A175F — not A17 5G: it has no family buy page at all, its per-SKU pages are listed in im-sitemap.xml in both the plain and /buy/ forms, and the 128 GB variants (Preto 199,90 €, Cinzento and Azul claro 179,90 € in their schema.org offers) are outOfStock; only Preto is listed in Toko (269,90 € / promo 199,90 €). The 256 GB variants are 279,90 € in their offers and inStock in Toko (439,90 € / promo 279,90 €).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1.139,90 € / promo 849,90 € or 829,90 € and 512 GB 1.339,90 € / promo 929,90 € or 899,90 € (except Azul and Branco, which have no page price and no Toko entry — their per-SKU pages embed JSON-LD ghost offers that must not be cited as prices); S26+ is priced only in Preto (256 GB 1.399,90 € / promo 1.099,90 €, 512 GB 1.599,90 € / promo 1.199,90 €) and Violeta 256 GB has no page price but Toko lists it ARCHIVED, so say it has no price on the buy page; S26 FE 256 GB is 899,90 € / promo 699,90 € (Pistácio, Grafite, Azul escuro) and 512 GB Grafite and Azul escuro 1.099,90 € / promo 899,90 €, while Pistácio 512 GB has no page price and no Toko entry and there is no 128 GB S26 FE in Portugal. On the galaxy-s26-ultra page, all 18 SKUs are priced (256 GB 1.599,90 €, 512 GB 1.799,90 €, 1 TB 2.199,90 €, each with a promotion price); Azul 1 TB is outOfStock.",
    "Flip8: 256 GB is 1.349,90 € and 512 GB 1.549,90 € in all four colours (Menta, Rosa, Cinza, Creme), inStock, every SKU with a promotion price (949,90 € / 999,90 € at 256 GB, 1.199,90 € / 1.249,90 € at 512 GB). A57 5G: 128 GB is 599,90 € / promo 469,90 € (Azul Escuro and Cinzento outOfStock, Violeta inStock, Azul Claro has no price) and 256 GB 699,89 € / promo 529,90 € in all four colours, inStock; 512 GB has no page price and no Toko entry for any colour.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model — except S26+ Violeta 256 GB, which Toko lists as ARCHIVED with a price although the page has none: it still has no live, because only priced SKUs are sent to Toko.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Dispositivo), OPT-007 storage (Armazenamento), colour (Cor) OPT-031 on most pages but OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Menta, Rosa, Cinza, Creme, Preto, Azul, Branco, Violeta, Dourado, Pistácio, Grafite, Azul escuro, Azul Escuro, Cinzento, Azul Claro …). A57 storage options carry RAM too (\"128 GB｜8 GB\", \"256 GB｜8 GB\", \"512 GB｜12 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 23 % VAT (live.taxInfos pt-vat-tax 23) plus an absolute pt-copyright-tax of 15 EUR. live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked PT SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment (e.g. 48,40 € over 24 months for a Flip8 256 GB).",
    "There is no trade-in tool for Portugal: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (700 € on the Flip8 / S26 / S26 Ultra pages, 500 € on the A57 page), not a quote for a device; the S26 page also carries a trade-in promotion text (\"Consiga até 743 € ao trocar um dispositivo elegível!\"), which is a headline, not a quote. The trade-in service is named Retomas.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_PT_CODEMODE_TIPS = [
  "Samsung Portugal: take family slugs from samsung_pt_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_pt_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_pt_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPtSamsungTools(service: PtSamsungService) {
  return [...aemTokoTools(service, "samsung_pt", "Samsung Portugal"), ...aemSkuPageTools(service, "samsung_pt", "Samsung Portugal", { query: "galaxy a17", modelCode: "SM-A175FZKBEUB" })] as const;
}

export type PtSamsungExtensionOptions = PtSamsungServiceOptions & { service?: PtSamsungService };

/** `registry.install(createPtSamsungExtension())` */
export function createPtSamsungExtension(options: PtSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PtSamsungService(options);
  return defineExtension({
    name: "samsung_pt",
    namespace: SAMSUNG_PT_NAMESPACE,
    tools: createPtSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_pt", () => SAMSUNG_PT_CODEMODE_TIPS)],
  });
}

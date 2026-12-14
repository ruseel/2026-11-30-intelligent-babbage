/**
 * pi-durable integration for Samsung Bulgaria: tools.samsung_bg_* in a `samsung_bg` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: BG trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { BgSamsungService, type BgSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_BG_NAMESPACE = {
  name: "samsung_bg",
  description: "Samsung Bulgaria (samsung.com/bg) products: family buy pages and per-SKU pages with live EUR prices (20 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_bg_search({ query }) -> samsung_bg_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The site's pages live under /bg/ (Bulgarian, the default language). The AEM siteCode and the Toko store code are both bg.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 has no family buy page at all and its per-SKU pages carry a schema.org Product with a sku but no offer for the 256 GB variants: Toko has no entry for them, while the 128 GB variants are priced (A17 5G 128 GB 299 EUR inStock, A17 4G 128 GB 249 EUR) and carry an Offer on their per-SKU pages.",
    "The Galaxy Z Flip8 Mint 256 GB (SM-F776BLGGEUE) has no online price anywhere in Bulgaria: its buy page carries no price for it and Toko answers a skeleton entry for it. The other Flip8 256 GB colours (Pink, Graphite, Cream) are 1,299 EUR and Mint 512 GB is 1,499 EUR. Do not quote a Mint 256 GB price; say it has no online price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 1,099 EUR and 512 GB is 1,299 EUR (all six colours, all inStock); S26+ 256 GB is 1,349 EUR and 512 GB is 1,549 EUR; S26 FE 128 GB is 799 EUR, 256 GB is 899 EUR and 512 GB is 1,099 EUR (all three colours, all inStock). There is no promotion price anywhere on the page: every promotion price equals its list price. On the galaxy-s26-ultra page, 256 GB is 1,549 EUR, 512 GB 1,749 EUR and 1 TB 2,149 EUR, with no promotion price anywhere; all 18 SKUs are inStock.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Модел), OPT-007 storage (Памет), colour (Цвят) OPT-031, except on the A57 page where colour is OPT-027. products[].optionMappings[].displayName names a SKU's options in Bulgarian (Мента, Розово, Графит, Кремаво, Розово злато, Сребристо, Кобалтово виолетово, Черно, Небесносиньо, Бяло, Пистачо, Графит, Боровинка, Морскосиньо, Светлосиньо, Светлосиво, Светлолилаво); the English colour name is in the option item's englishName (Mint, Pink, Graphite, Cream, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Awesome Navy, Awesome Gray, Awesome Lilac, Awesome Icyblue). get_product's color filter takes either name. A57 storage options carry RAM too (\"128 GB｜8 GB\", \"256 GB｜8 GB\", \"512 GB｜12 GB\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in EUR including 20 % VAT (live.taxInfos bg-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one; in Bulgaria the promotion price always equals the list price, so there is no promotion. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked BG SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Bulgaria: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (565 EUR on the S26 / S26 Ultra pages, 386 EUR on Flip8, 655 EUR on Fold8 / Fold8 Ultra, 162 EUR on A57), not a quote for a device; tradeInText is \"Вземи незабавна отстъпка с Trade-In. Можеш да замениш телефон, таблет или часовник.\" on the S26 / S26 Ultra pages and \"Вземи незабавна отстъпка, когато върнеш стария си смартфон, таблет или часовник.\" on the Flip8 page. The trade-in service is named Trade-In. Instalments are not offered: eipUse is N on every buy page.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_BG_CODEMODE_TIPS = [
  "Samsung Bulgaria: take family slugs from samsung_bg_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_bg_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_bg_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createBgSamsungTools(service: BgSamsungService) {
  return [...aemTokoTools(service, "samsung_bg", "Samsung Bulgaria"), ...aemSkuPageTools(service, "samsung_bg", "Samsung Bulgaria", { query: "galaxy a17", modelCode: "SM-A176BZKDEUE" })] as const;
}

export type BgSamsungExtensionOptions = BgSamsungServiceOptions & { service?: BgSamsungService };

/** `registry.install(createBgSamsungExtension())` */
export function createBgSamsungExtension(options: BgSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new BgSamsungService(options);
  return defineExtension({
    name: "samsung_bg",
    namespace: SAMSUNG_BG_NAMESPACE,
    tools: createBgSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_bg", () => SAMSUNG_BG_CODEMODE_TIPS)],
  });
}

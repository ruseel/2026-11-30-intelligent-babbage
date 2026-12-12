/**
 * pi-durable integration for Samsung Kazakhstan: tools.samsung_kz_* in a `samsung_kz` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: KZ trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { KzSamsungService, type KzSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_KZ_NAMESPACE = {
  name: "samsung_kz",
  description: "Samsung Kazakhstan (samsung.com/kz_ru) products: family buy pages and per-SKU pages with live KZT prices (16 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_kz_search({ query }) -> samsung_kz_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The site's pages live under /kz_ru/ (Russian, the default language); the /kz_kz/ Kazakh mirror carries identical data. The AEM siteCode is kz_ru but the Toko store code is kz.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 has no family buy page at all and its per-SKU pages carry a schema.org Product with a sku but no offer: Toko lists four of its codes ARCHIVED (128 GB 139,990 ₸, 256 GB 169,990 ₸, all outOfStock) and has no entry for Black 128 GB or Light Blue 128 GB, so those two cannot be bought online at all.",
    "The Galaxy Z Flip8 has no online price anywhere in Kazakhstan: its buy page carries no price for any of its 8 SKUs (Mint, Pink, Graphite, Cream × 256/512 GB) and Toko answers skeleton entries for all of them. Do not quote a Flip8 price; say it has no online price.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 617,990 ₸ (all six colours) and 512 GB is 737,990 ₸, except Pink Gold 512 GB, which has no page price while Toko lists it ARCHIVED 737,990 ₸ outOfStock; S26+ is priced on the page in only 4 SKUs, all outOfStock (Pink Gold 256 GB 724,990 ₸, Cobalt Violet 256 GB 724,990 ₸, Black 512 GB 844,990 ₸, Pink Gold 512 GB 844,990 ₸), and every other S26+ SKU is ARCHIVED in Toko at the same prices; S26 FE 128 GB is 429,990 ₸ / promo 399,990 ₸ and 256 GB 489,990 ₸ / promo 459,990 ₸ (Graphite inStock in both sizes), while Blueberry 128/256 GB and Pistachio 256 GB have no price and no Toko entry. No S26/S26+/S26 FE SKU has a promotion price except S26 FE. On the galaxy-s26-ultra page, 256 GB is 879,990 ₸, 512 GB 999,990 ₸ and 1 TB 1,179,990 ₸, with no promotion price anywhere; 1 TB SKUs are preOrder or outOfStock.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Модель), OPT-007 storage (Память), colour (Цвет) OPT-031. products[].optionMappings[].displayName names a SKU's options in Russian (Мятный, Розовый, Серый, Бежевый, Розовое золото, Серебристый, Лавандовый, Черный, Голубой, Белый, Синий, Фисташка); the English colour name is in the option item's englishName (Mint, Pink, Graphite, Cream, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue, White, Blueberry, Pistachio, Awesome Navy, Awesome Gray, Awesome Lilac, Awesome Icyblue). get_product's color filter takes either name. A57 storage options carry RAM too (\"128 ГБ｜8 ГБ\", \"256 ГБ｜8 ГБ\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in KZT including 16 % VAT (live.taxInfos kz-vat-tax 16). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (no checked KZ SKU carries one). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Kazakhstan: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (500,000 ₸ on the Flip8 / S26 / S26 Ultra pages; the A57 page has none), not a quote for a device; tradeInText is \"От 40 000 ₸ за любое устройство, включая разбитые\" on the Flip8/S26 pages and \"Обменяйте старый смартфон\" on the S26 Ultra/A57 pages. The trade-in service is named Трейд-ин. Instalments are 24 months at 0 % on Flip8/S26/S26 Ultra and 6 months at 0 % on A57.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_KZ_CODEMODE_TIPS = [
  "Samsung Kazakhstan: take family slugs from samsung_kz_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_kz_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_kz_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createKzSamsungTools(service: KzSamsungService) {
  return [...aemTokoTools(service, "samsung_kz", "Samsung Kazakhstan"), ...aemSkuPageTools(service, "samsung_kz", "Samsung Kazakhstan", { query: "galaxy a17", modelCode: "SM-A175FZKCSKZ" })] as const;
}

export type KzSamsungExtensionOptions = KzSamsungServiceOptions & { service?: KzSamsungService };

/** `registry.install(createKzSamsungExtension())` */
export function createKzSamsungExtension(options: KzSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new KzSamsungService(options);
  return defineExtension({
    name: "samsung_kz",
    namespace: SAMSUNG_KZ_NAMESPACE,
    tools: createKzSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_kz", () => SAMSUNG_KZ_CODEMODE_TIPS)],
  });
}

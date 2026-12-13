/**
 * pi-durable integration for Samsung Ukraine: tools.samsung_ua_* in a `samsung_ua` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17) and for the Galaxy A57 5G's
 * and Galaxy S26 FE's per-SKU variants.
 * No trade-in tool: UA trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { UaSamsungService, type UaSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_UA_NAMESPACE = {
  name: "samsung_ua",
  description: "Samsung Ukraine (samsung.com/ua) products: family buy pages and per-SKU pages with live UAH prices (20 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_ua_search({ query }) -> samsung_ua_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The site's pages live under /ua/ (Ukrainian, the default language). The AEM siteCode and the Toko store code are both ua.",
    "The Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series) and carries prices. The Galaxy A17 has no family buy page at all (its /buy/ is a 404) but its per-SKU pages DO carry a schema.org Product with an offer: Black 128 GB (SM-A175FZKBEUC, 4/128 ГБ) 9,899 ₴ outOfStock and Gray 256 GB (SM-A175FZAEEUC, 8/256 ГБ) 16,199 ₴ outOfStock, and Toko lists both PURCHASABLE at the same prices.",
    "The Galaxy Z Flip8 is not sold online in Ukraine: its /buy/ page answers 404, its family page carries no buy link, there are no Flip8 phone per-SKU pages in im-sitemap.xml, and Toko answers skeleton entries for its variant codes. Do not quote a Flip8 price; say it is not sold online. The Galaxy Z Flip9 is not sold in Ukraine either: its /buy/ page is a 404 and it appears in no sitemap.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. On the galaxy-s26 page, S26 256 GB is 50,599 ₴ / promo 42,999 ₴ and 512 GB is 61,999 ₴ / promo 52,699 ₴ (all four colours inStock); S26+ 256 GB is 60,499 ₴ / promo 51,399 ₴ and 512 GB is 70,999 ₴ / promo 60,299 ₴ (all inStock); S26 FE 128 GB is 34,999 ₴ (Graphite promo 31,499 ₴ inStock; Pistachio 34,999 ₴ with no promo, outOfStock), 256 GB is 39,499 ₴ / promo 35,499 ₴ and 512 GB is 48,499 ₴ / promo 43,599 ₴ (all inStock). On the galaxy-s26-ultra page, 256 GB is 71,499 ₴ / promo 60,799 ₴, 512 GB is 81,999 ₴ / promo 69,699 ₴ and 1 TB is 99,999 ₴ / promo 84,999 ₴ (all inStock).",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). A SKU without live has no Toko entry even when the page lists a price for another variant of the same model. A SKU whose live.salesStatus is ARCHIVED is listed by Toko but not purchasable: say it has no buyable online price, and give the ARCHIVED figure only as Toko's archived listing, never as a current price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Пристрій), OPT-007 storage (Сховище), colour (Колір) OPT-031. products[].optionMappings[].displayName names a SKU's options in Ukrainian (Кобальтовий фіолетовий, Чорний, Небесно-блакитний, Білий, Фісташковий, Чорничний, Графіт, Синій, Сірий, Крижаний блакитний, Бузковий); the English colour name is in the option item's englishName (Cobalt Violet, Black, Sky Blue, White, Pistachio, Blueberry, Graphite, Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac). get_product's color filter takes either name. A57 storage options carry RAM too (\"128 ГБ｜8 ГБ\", \"256 ГБ｜8 ГБ\", \"512 ГБ｜12 ГБ\"); the storage filter matches the start of the option name.",
    "live.price.value is the list price in UAH including 20 % VAT (live.taxInfos ua-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (\"Відправлення: 1-3 робочі дні\" on the checked SKUs). live.lowestInstallmentAmount is the cheapest monthly instalment.",
    "There is no trade-in tool for Ukraine: trade-in values are only shown in the buy page's interactive flow. tradeInDiscountPrice is the page's headline maximum (42,099 ₴ on the S26 page, 43,499 ₴ on the S26 Ultra page, 43,999 ₴ on the Fold8 page; the A57 page has none), not a quote for a device; tradeInText is \"Обмінюйте свій пристрій (приймаємо навіть пошкоджені або розбиті) та отримуйте до 38 499 грн зарахування на картку за нього й до 3 600 грн додаткової вигоди в кошику\" on the S26 page (5 000 грн on S26 Ultra, 5 500 грн on Fold8) and \"Обмінюйте до 3-х вживаних пристроїв (приймаємо навіть пошкоджені або розбиті)\" on the A57 page. The trade-in service is named Trade-in. Instalments are 25 months at 0 % on S26/S26 Ultra/Fold8 and 20 months on A57.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_UA_CODEMODE_TIPS = [
  "Samsung Ukraine: take family slugs from samsung_ua_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ua_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ua_get_product({ family: \"galaxy-s26\", storage: \"256\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createUaSamsungTools(service: UaSamsungService) {
  return [...aemTokoTools(service, "samsung_ua", "Samsung Ukraine"), ...aemSkuPageTools(service, "samsung_ua", "Samsung Ukraine", { query: "galaxy a17", modelCode: "SM-A175FZKBEUC" })] as const;
}

export type UaSamsungExtensionOptions = UaSamsungServiceOptions & { service?: UaSamsungService };

/** `registry.install(createUaSamsungExtension())` */
export function createUaSamsungExtension(options: UaSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new UaSamsungService(options);
  return defineExtension({
    name: "samsung_ua",
    namespace: SAMSUNG_UA_NAMESPACE,
    tools: createUaSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ua", () => SAMSUNG_UA_CODEMODE_TIPS)],
  });
}

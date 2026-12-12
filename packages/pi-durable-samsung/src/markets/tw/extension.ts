/**
 * pi-durable integration for Samsung Taiwan: tools.samsung_tw_* in a `samsung_tw` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A57 5G, Galaxy A17 5G) and for
 * the Galaxy S26 FE's per-SKU variants. No trade-in tool: TW trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { TwSamsungService, type TwSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_TW_NAMESPACE = {
  name: "samsung_tw",
  description: "Samsung Taiwan (samsung.com/tw) products: family buy pages and per-SKU pages with live TWD prices (5% VAT included), stock and shipping notes. The site is in Traditional Chinese; option names are Traditional Chinese (English names in parentheses).",
  instructions: [
    "Flow: samsung_tw_search({ query }) -> samsung_tw_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy S26+ and Galaxy S26 FE have no family buy page: they are model options (OPT-015 系列) of the galaxy-s26 buy page, so samsung_tw_get_product({ family: \"galaxy-s26\" }) lists them. The Galaxy A57 5G and Galaxy A17 5G have no family buy page at all: use samsung_tw_search_sku_pages / samsung_tw_get_sku_page for them.",
    "The Galaxy Z Flip8 薄荷綠 (Mint) has no 256GB SKU: 256GB NT$38,900 comes in 櫻花粉, 石墨灰 and 奶油白 only; 512GB NT$44,900 comes in all four colours, all in stock. The Galaxy S26 256GB is NT$33,900 (four colours) and its 512GB is NT$39,900 (six colours); in Toko the 512GB 漫遊藍 and 漫遊金 are preOrder, the rest in stock. The Galaxy S26+ 256GB is NT$42,900 and its 512GB is NT$48,900, all in stock. The Galaxy S26 FE 256GB|8GB is NT$25,900 (開心果綠, 藍莓紫, 巧酥黑 — 巧酥黑 is preOrder in Toko); Taiwan sells no 128GB S26 FE. The Galaxy S26 Ultra 256GB is NT$49,900, its 512GB is NT$55,900 and its 1TB is NT$67,900 (漫遊紫, 漫遊黑, 漫遊金 only).",
    "The Galaxy A57 5G 256GB|8GB is NT$19,990 (休閒藍, 雅痞藍, 莫蘭紫), its 256GB|12GB is NT$22,490 (all four colours, including 工裝灰) and its 512GB|12GB is NT$26,990 (休閒藍 and 雅痞藍 only). The Galaxy A17 5G 128GB is NT$10,490 with 6GB RAM and NT$11,490 with 8GB RAM (逆襲黑, 追浪藍, 快閃灰), all in stock. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (系列), OPT-007 storage (容量), colour (顏色) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (櫻花粉, 石墨灰, 奶油白, 薄荷綠, 漫遊紫, 漫遊黑, 漫遊藍, 漫遊白, 漫遊金, 漫遊銀, 開心果綠, 藍莓紫, 巧酥黑, 休閒藍, 雅痞藍, 工裝灰, 莫蘭紫, 逆襲黑, 追浪藍, 快閃灰 …) or its English name.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ and Galaxy S26 FE on galaxy-s26): when search has no hit, its note and didYouMean name that family. There is no Galaxy Z Flip9 in Taiwan: no buy page, no sitemap entry (say so; do not take a price from elsewhere).",
    "live.price.value is the list price in TWD; prices include 5% VAT (live.taxInfos tw-vat-tax 5). No promotion price runs on any Taiwan SKU: live.promotionPrice is absent, so give the list price. Cart and coupon discounts on the buy pages (APP1M, 512GB 最高現折 NT$9,500) are not a promotionPrice. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (for example 2027/01/08 起陸續出貨).",
    "There is no trade-in tool for Taiwan: trade-in values are only shown in the buy page's interactive flow. The pages' general notice is 舊換新 up to NT$26,300 off; that is not a quote for a device. Toko buyBackPrice is 0 on the Taiwan SKUs.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_TW_CODEMODE_TIPS = [
  "Samsung Taiwan: take family slugs from samsung_tw_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_tw_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_tw_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createTwSamsungTools(service: TwSamsungService) {
  return [...aemTokoTools(service, "samsung_tw", "Samsung Taiwan"), ...aemSkuPageTools(service, "samsung_tw", "Samsung Taiwan", { query: "galaxy a17", modelCode: "SM-A1760ZKCBRI" })] as const;
}

export type TwSamsungExtensionOptions = TwSamsungServiceOptions & { service?: TwSamsungService };

/** `registry.install(createTwSamsungExtension())` */
export function createTwSamsungExtension(options: TwSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new TwSamsungService(options);
  return defineExtension({
    name: "samsung_tw",
    namespace: SAMSUNG_TW_NAMESPACE,
    tools: createTwSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_tw", () => SAMSUNG_TW_CODEMODE_TIPS)],
  });
}

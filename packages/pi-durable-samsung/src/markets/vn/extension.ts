/**
 * pi-durable integration for Samsung Vietnam: tools.samsung_vn_* in a `samsung_vn` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants.
 * No trade-in tool: VN trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { VnSamsungService, type VnSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_VN_NAMESPACE = {
  name: "samsung_vn",
  description: "Samsung Vietnam (samsung.com/vn) products: family buy pages and per-SKU pages with live VND prices (8 % VAT included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_vn_search({ query }) -> samsung_vn_get_product({ family }). Flagships have family buy pages; the Galaxy A57 5G buy page sits at /smartphones/galaxy-a57/buy/ (h.series is empty for it).",
    "The Galaxy A17 5G has no family buy page at all: its per-SKU pages are the only route. Their schema.org offers say 128 GB is 5.189.000 ₫ (outOfStock), Blue 256 GB 7.490.000 ₫ and Gray 256 GB 10.190.000 ₫ (outOfStock). Toko lists no A17 code, so an A17 SKU page has no live fields: give the page offer and say there is no live price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26 256 GB Vàng Hồng and Bạc Shadow, the S26+ 256 GB Bạc Shadow, the S26+ 512 GB Vàng Hồng / Tím Cobalt / Đen Classic / Xanh Sky Blue / Trắng Classic, the S26 FE 512 GB Graphite and every A57 256 GB 12 GB RAM SKU have no price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Thiết bị), OPT-007 storage (Bộ nhớ), colour (Màu sắc) OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Xanh Mint, Hồng Rosé, Đen Graphite, Trắng Cream, Vàng Hồng, Bạc Shadow, Xanh Đêm, Xanh Băng, Xám Khói, Tím Ngọc …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in VND including 8 % VAT (live.taxInfos vn-vat-tax-new-8% 8). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. The A57 5G runs one: 128 GB lists 13.490.280 ₫ and charges 12.990.000 ₫; 256 GB (8 GB RAM) lists 15.490.440 ₫ and charges 14.990.000 ₫. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Vietnam: trade-in values are only shown in the buy page's interactive flow. The Flip8 page's general Thu Cũ Đổi Mới notice is an offer of up to 3 triệu (tradeInDiscountPrice 21.250.000), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_VN_CODEMODE_TIPS = [
  "Samsung Vietnam: take family slugs from samsung_vn_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_vn_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_vn_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createVnSamsungTools(service: VnSamsungService) {
  return [...aemTokoTools(service, "samsung_vn", "Samsung Vietnam"), ...aemSkuPageTools(service, "samsung_vn", "Samsung Vietnam", { query: "galaxy a17", modelCode: "SM-A176BZAHXXV" })] as const;
}

export type VnSamsungExtensionOptions = VnSamsungServiceOptions & { service?: VnSamsungService };

/** `registry.install(createVnSamsungExtension())` */
export function createVnSamsungExtension(options: VnSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new VnSamsungService(options);
  return defineExtension({
    name: "samsung_vn",
    namespace: SAMSUNG_VN_NAMESPACE,
    tools: createVnSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_vn", () => SAMSUNG_VN_CODEMODE_TIPS)],
  });
}

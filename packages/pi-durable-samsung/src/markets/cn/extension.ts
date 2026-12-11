/** pi-durable integration for Samsung China: tools.samsung_cn_* in a `samsung_cn` namespace. No trade-in tool: samsung.com.cn has no trade-in price map. */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { CnSamsungService, type CnSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CN_NAMESPACE = {
  name: "samsung_cn",
  description: "Samsung China (samsung.com.cn) products: search families, buy-page options and SKUs with live CNY prices, coupons and delivery promises.",
  instructions: [
    "Flow: samsung_cn_search({ query }) -> samsung_cn_get_product({ family }).",
    "Search takes English (galaxy z flip8), Chinese words (盖乐世, 小折叠, 心系天下 W26) or a model-code prefix (SM-F776).",
    "products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model, OPT-007 storage, OPT-031 color. products[].optionMappings[].displayName names a SKU's options.",
    "live.price.value is the current price in CNY; live.availableCoupons, live.shippingETA (empty = no promised date) and services[].optionItems text come from the store as written.",
    "There is no trade-in tool for China.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CN_CODEMODE_TIPS = [
  "Samsung China: take family slugs from samsung_cn_search (r.hits[].family; r.note says why hits is empty); never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_cn_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, eta: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createCnSamsungTools(service: CnSamsungService) {
  return aemTokoTools(service, "samsung_cn", "Samsung China");
}

export type CnSamsungExtensionOptions = CnSamsungServiceOptions & { service?: CnSamsungService };

/** `registry.install(createCnSamsungExtension())` */
export function createCnSamsungExtension(options: CnSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new CnSamsungService(options);
  return defineExtension({
    name: "samsung_cn",
    namespace: SAMSUNG_CN_NAMESPACE,
    tools: createCnSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_cn", () => SAMSUNG_CN_CODEMODE_TIPS)],
  });
}

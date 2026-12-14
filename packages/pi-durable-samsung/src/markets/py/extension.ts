/**
 * pi-durable integration for Samsung Paraguay: tools.samsung_py_* in a `samsung_py` namespace. Shop products
 * through the shared Magento tools (home-page index + PDP pages). No trade-in tool: the store declares
 * trade-in_no (MAGENTO_SITES.py tradeIn { kind: "none" }).
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { magentoGuidance, magentoTools } from "../../platforms/magento/tools.ts";
import { PySamsungService, type PySamsungServiceOptions } from "./service.ts";

export const SAMSUNG_PY_NAMESPACE = {
  name: "samsung_py",
  description: "Samsung Paraguay store (shop.samsung.com/latin/py) products: shop product pages with live PYG prices (IVA 10 % included) and stock.",
  instructions: [
    "Flow: samsung_py_search({ query }) -> samsung_py_get_product({ family }) or samsung_py_get_sku_page({ modelCode }). One product is one storage variant (galaxy-s25-5g-256gb-py is the Galaxy S25 256 GB); pick the linkText whose storage and model match the question.",
    "Paraguay prices (checked 2026-12-15, PYG, IVA included; every sampled PDP said 'Sin Stock'): S25 5G 256 GB Gs. 6,625,999.6 (list 7,939,999.1); S25+ 256 GB 8,690,000 (list 9,585,999.5); S25 Ultra 256 GB 9,900,000 (list 11,445,999.4); Z Flip7 512 GB 9,644,999.1; Z Flip7 FE 256 GB 7,461,999.6; Z Fold7 512 GB 17,190,999.1; A56 5G 8/256 3,559,000.5 (list 3,964,999.5); A36 8/256 2,880,999. Never quote another country view's price for Paraguay.",
    "The Galaxy S26 is not sold in the Paraguay store (its PDP slug answers 404). samsung.com/py is a brochure/Where-To-Buy site with no prices; the store is shop.samsung.com/latin/py.",
    "get_product products[] keeps the listed SKU; its price is the final price in PYG, listPrice the old/list price (equal when there is no promotion). isAvailable false means the PDP says 'Sin Stock'. colors lists the AEC.SUPER colour options as the store spells them.",
    "There is no trade-in program and no installment (cuotas) line in this store: never state a trade-in value or a cuotas plan for Paraguay.",
    "Quote prices in Gs. (PYG) with fetchedAt and the shop URL.",
    magentoGuidance({ currency: "PYG", paymentLine: "There is no cuotas/installment line on Paraguay PDPs.", tradeInLine: "There is no trade-in program in this store (trade-in_no); never state a trade-in value." }),
  ].join("\n"),
} as const;

export const SAMSUNG_PY_CODEMODE_TIPS = [
  "Samsung Paraguay: take product linkTexts from samsung_py_search (r.hits[].linkText; r.note says why hits is empty) and model codes from get_product products[].modelCode; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  '  const p = await tools.samsung_py_get_product({ family: "galaxy-s25-5g-256gb-py" });',
  "  console.log(p.url, p.fetchedAt, p.products.map((s) => ({ sku: s.modelCode, storage: s.storage, price: s.price, list: s.listPrice, stock: s.isAvailable })), p.colors);",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createPySamsungTools(service: PySamsungService) {
  return [
    ...magentoTools(service, "samsung_py", "Samsung Paraguay", {
      currency: "PYG",
      paymentLine: "There is no cuotas/installment line on Paraguay PDPs.",
      tradeInLine: "There is no trade-in program in this store (trade-in_no); never state a trade-in value.",
      includeTradeIn: false,
      familyExample: "galaxy-s25-5g-256gb-py",
    }),
  ] as const;
}

export type PySamsungExtensionOptions = PySamsungServiceOptions & { service?: PySamsungService };

/** `registry.install(createPySamsungExtension())` */
export function createPySamsungExtension(options: PySamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new PySamsungService(options);
  return defineExtension({
    name: "samsung_py",
    namespace: SAMSUNG_PY_NAMESPACE,
    tools: createPySamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_py", () => SAMSUNG_PY_CODEMODE_TIPS)],
  });
}

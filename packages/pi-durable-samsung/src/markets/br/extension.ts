/**
 * pi-durable integration for Samsung Brazil: tools.samsung_br_* in a `samsung_br` namespace. Shop products through the
 * shared VTEX tools (sitemap index + public catalog search API). No trade-in tool: BR trade-in values are not on a
 * public endpoint (only the PDP's general Troca Smart maximum).
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { VTEX_GUIDANCE, vtexTools } from "../../platforms/vtex/tools.ts";
import { BrSamsungService, type BrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_BR_NAMESPACE = {
  name: "samsung_br",
  description: "Samsung Brazil (shop.samsung.com/br) products: shop product pages with live BRL prices (Brazilian taxes embedded), stock, Pix and installment prices.",
  instructions: [
    "Flow: samsung_br_search({ query }) -> samsung_br_get_product({ family }). One product is one storage variant: galaxy-z-flip8 is 256 GB and galaxy-z-flip8-512gb is 512 GB; pick the linkText whose storage matches the question.",
    "The Galaxy A17 5G does have an online price in Brazil (R$ 1.999 for 128 GB, R$ 2.749 for 256 GB): its products are galaxy-a17-5g and galaxy-a17-5g-256gb. A product without isAvailable SKUs is out of stock (keep it, report it as out of stock); the Flip8 256 GB is out of stock in all four colours.",
    "get_product products[] keeps every SKU of the product; a SKU's price is the card/installment price in BRL, listPrice the list price, pixPrice the Pix at-sight price (10 % below price when in stock), installments the longest interest-free card plan (e.g. 18x).",
    "tradeIn, when present, is the page's general Troca Smart notice (a maximum, e.g. R$ 4.000), not a quote for a device: never state a trade-in value for a specific old phone.",
    "Prices are BRL consumer prices with Brazilian taxes embedded; there is no VAT-style breakdown (the catalog offer's Tax is 0.0). Quote prices in R$ with fetchedAt and the shop URL.",
    VTEX_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_BR_CODEMODE_TIPS = [
  "Samsung Brazil: take product linkTexts from samsung_br_search (r.hits[].linkText; r.note says why hits is empty) and model codes from get_product products[].modelCode; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_br_get_product({ family: \"galaxy-z-flip8-512gb\", color: \"rosa\" });",
  "  console.log(p.url, p.catalogFetchedAt, p.tradeIn, p.products.map((s) => ({ sku: s.modelCode, color: s.color, storage: s.storage, price: s.price, list: s.listPrice, pix: s.pixPrice, stock: s.isAvailable, qty: s.availableQuantity, inst: s.installments })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createBrSamsungTools(service: BrSamsungService) {
  return [...vtexTools(service, "samsung_br", "Samsung Brazil")] as const;
}

export type BrSamsungExtensionOptions = BrSamsungServiceOptions & { service?: BrSamsungService };

/** `registry.install(createBrSamsungExtension())` */
export function createBrSamsungExtension(options: BrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new BrSamsungService(options);
  return defineExtension({
    name: "samsung_br",
    namespace: SAMSUNG_BR_NAMESPACE,
    tools: createBrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_br", () => SAMSUNG_BR_CODEMODE_TIPS)],
  });
}

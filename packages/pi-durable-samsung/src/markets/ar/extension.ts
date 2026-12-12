/**
 * pi-durable integration for Samsung Argentina: tools.samsung_ar_* in a `samsung_ar` namespace. Shop products through
 * the shared VTEX tools (sitemap index + public catalog search API). No trade-in tool: AR trade-in values are not on
 * a public endpoint (only the catalog's general Plan Canje maximum saving percentage).
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { VTEX_AR_GUIDANCE, vtexTools } from "../../platforms/vtex/tools.ts";
import { ArSamsungService, type ArSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_AR_NAMESPACE = {
  name: "samsung_ar",
  description: "Samsung Argentina (shop.samsung.com/ar) products: shop product pages with live ARS prices (IVA 21 % embedded), stock and 24x interest-free installments.",
  instructions: [
    "Flow: samsung_ar_search({ query }) -> samsung_ar_get_product({ family }). One product is one storage variant: galaxy-s26 is 256 GB, galaxy-s26- (trailing dash) is the Galaxy S26+; pick the linkText whose storage matches the question. A 'galaxy s26 plus' name search returns only Care+ accessories (the S26+ slug has no 'plus' word); resolve the phone by model code (SM-S947…).",
    "The Galaxy Z Flip8 and Flip9 are not sold in Argentina at all: no shop page, no sitemap entry, no catalog entry. The current Flip is the Galaxy Z Flip7 (512 GB only, $2.399.999, all colours out of stock on 2026-12-12).",
    "The Galaxy A17 5G does have an online price in Argentina ($1.049.999 for 256 GB, all three colours in stock) and so does the 4G A17 ($499.999 for 128 GB, list $579.999). The A57 5G is 256 GB only ($1.499.999; Awesome Lilac is out of stock).",
    "get_product products[] keeps every SKU of the product; a SKU's price is the card/installment price in ARS, listPrice the list price, installments the longest interest-free card plan (up to 24x). There is no Pix price in Argentina.",
    "tradeIn, when present, is the product's general Plan Canje notice (a maximum saving percentage, e.g. 44 %), not a quote for a device: never state a trade-in value for a specific old phone.",
    "Prices are ARS consumer prices with IVA (21 %) embedded; there is no VAT-style breakdown (the catalog offer's Tax is 0.0). The listing pages also show a 'Precio sin impuestos nacionales' ≈ price / 1.21. Quote prices in $ with fetchedAt and the shop URL.",
    VTEX_AR_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_AR_CODEMODE_TIPS = [
  "Samsung Argentina: take product linkTexts from samsung_ar_search (r.hits[].linkText; r.note says why hits is empty) and model codes from get_product products[].modelCode; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ar_get_product({ family: \"galaxy-s26-ultra\", color: \"black\" });",
  "  console.log(p.url, p.catalogFetchedAt, p.tradeIn, p.products.map((s) => ({ sku: s.modelCode, color: s.color, storage: s.storage, price: s.price, list: s.listPrice, stock: s.isAvailable, qty: s.availableQuantity, inst: s.installments })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createArSamsungTools(service: ArSamsungService) {
  return [
    ...vtexTools(service, "samsung_ar", "Samsung Argentina", {
      currency: "ARS",
      paymentLine: "installments.count/value is the longest interest-free card plan (up to 24x). There is no Pix price in Argentina; a 15 % single-payment discount is advertised on some products but is not in the catalog API, so do not quote a computed single-payment price.",
      tradeInLine: "tradeIn, when present, is the catalog's general Plan Canje notice (a maximum saving percentage in ARS), not a quote for a device.",
    }),
  ] as const;
}

export type ArSamsungExtensionOptions = ArSamsungServiceOptions & { service?: ArSamsungService };

/** `registry.install(createArSamsungExtension())` */
export function createArSamsungExtension(options: ArSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new ArSamsungService(options);
  return defineExtension({
    name: "samsung_ar",
    namespace: SAMSUNG_AR_NAMESPACE,
    tools: createArSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ar", () => SAMSUNG_AR_CODEMODE_TIPS)],
  });
}

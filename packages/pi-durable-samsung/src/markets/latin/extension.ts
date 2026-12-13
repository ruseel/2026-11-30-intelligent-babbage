/**
 * pi-durable integration for Samsung Latin America (Ecuador view): tools.samsung_latin_* in a `samsung_latin`
 * namespace. Shop products through the shared Magento tools (category index + PDP pages); trade-in quotes come from
 * the PDP's Rapicart trade-in table (samsung_latin_get_trade_in).
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { MAGENTO_LATIN_GUIDANCE, magentoTools } from "../../platforms/magento/tools.ts";
import { LatinSamsungService, type LatinSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_LATIN_NAMESPACE = {
  name: "samsung_latin",
  description: "Samsung Latin America, Ecuador store (shop.samsung.com/latin/ecu/ec) products: shop product pages with live USD prices (IVA included), stock and 15x interest-free installments.",
  instructions: [
    "Flow: samsung_latin_search({ query }) -> samsung_latin_get_product({ family }) or samsung_latin_get_sku_page({ modelCode }). One product is one storage variant: galaxy-s26-5g-512gb-ec is the Galaxy S26 512 GB, galaxy-s26-5g-512gb is the Galaxy S26+ 512 GB (the two slugs differ only by the -ec suffix); pick the linkText whose storage and model match the question. A 'galaxy s26 plus' name search returns the S26+ slug; a bare 'galaxy s26' returns the base S26.",
    "Ecuador prices (2026-12-13, all in stock, all with 15 cuotas sin intereses): S26 5G 512 GB $1,089.99 (list $1,464.98); S26+ 5G 512 GB $1,299.99 (list $1,785.00); S26 Ultra 5G 512 GB $1,555.00 (list $2,024.99); Galaxy Z Flip8 256 GB $1,399.99 (list $1,600.00); Galaxy Z Fold8 256 GB $1,999.99 (list $2,749.98); Galaxy Z Fold8 Ultra 512 GB $2,454.99 (list $3,024.03); Galaxy A57 5G 12 GB 256 GB $639.99 (list $769.99); Galaxy A37 5G 8 GB 256 GB $520.00 (list $609.99); Galaxy A27 5G 8 GB 256 GB $509.99 (list $583.00). These are the Ecuador view's prices: other country views differ (Panamá S26 512 GB is $895), so never quote another view's price for Ecuador.",
    "The Galaxy S26 FE, Galaxy Z Flip9 and Galaxy A17 are not sold in the Ecuador store: catalogsearch finds no such phone and the samsung.com/latin /buy/ pages are 404.",
    "get_product products[] keeps the listed SKU; its price is the final (promotion) price in USD, listPrice the 'Precio habitual' list price, installments the longest interest-free plan (up to 15x). colors lists the swatch colours as the store spells them (some with a trailing dot, e.g. 'Graphite.'). The Ultra's listed SKU is named 'Sky Black' in the store's variant data (swatch label 'Black').",
    "Trade-in quotes (Eco Canje) come from the PDP's Rapicart trade-in table (get_trade_in): priceTradeIn is the old device's value in USD and uniqueBonus the extra bonus for this new phone (S26 Ultra: $200 for S-series devices; S26: $130; S26+: $152; A57: $100; A37: $85). The table lists 164 devices on the S26, S26+, S26 Ultra, A57 and A37 PDPs; the Flip8, Fold8, Fold8 Ultra and A27 PDPs carry no table. Never state a trade-in value for a device not in the table.",
    "Prices are USD consumer prices with IVA included at the current rate (condiciones-de-compra). Quote prices in US$ with fetchedAt and the shop URL.",
    MAGENTO_LATIN_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_LATIN_CODEMODE_TIPS = [
  "Samsung Latin America (Ecuador): take product linkTexts from samsung_latin_search (r.hits[].linkText; r.note says why hits is empty) and model codes from get_product products[].modelCode; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_latin_get_product({ family: \"galaxy-s26-5g-512gb-ec\", color: \"black\" });",
  "  console.log(p.url, p.fetchedAt, p.tradeIn, p.products.map((s) => ({ sku: s.modelCode, color: s.color, storage: s.storage, price: s.price, list: s.listPrice, stock: s.isAvailable, inst: s.installments })), p.colors);",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createLatinSamsungTools(service: LatinSamsungService) {
  return [
    ...magentoTools(service, "samsung_latin", "Samsung Latin America (Ecuador)", {
      currency: "USD",
      paymentLine: "installments.count/value is the longest interest-free card plan (up to 15x).",
      tradeInLine: "tradeIn, when present, is the PDP's Rapicart trade-in table (deviceCount devices); use get_trade_in for a specific old device, never state a value for a device not in the table.",
    }),
  ] as const;
}

export type LatinSamsungExtensionOptions = LatinSamsungServiceOptions & { service?: LatinSamsungService };

/** `registry.install(createLatinSamsungExtension())` */
export function createLatinSamsungExtension(options: LatinSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new LatinSamsungService(options);
  return defineExtension({
    name: "samsung_latin",
    namespace: SAMSUNG_LATIN_NAMESPACE,
    tools: createLatinSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_latin", () => SAMSUNG_LATIN_CODEMODE_TIPS)],
  });
}

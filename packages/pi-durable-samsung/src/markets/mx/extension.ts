/**
 * pi-durable integration for Samsung Mexico: tools.samsung_mx_* in a `samsung_mx` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A57 5G and Galaxy A17 5G). No
 * trade-in tool: MX trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { MxSamsungService, type MxSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_MX_NAMESPACE = {
  name: "samsung_mx",
  description: "Samsung México (samsung.com/mx) products: family buy pages and per-SKU pages with live MXN prices (16 % IVA included), stock and shipping notes.",
  instructions: [
    "Flow: samsung_mx_search({ query }) -> samsung_mx_get_product({ family }). Flagships have family buy pages; the Galaxy S26 page also sells the S26+ and the S26 FE as model options (OPT-015).",
    "The Galaxy A57 5G has no family buy page in Mexico (/smartphones/galaxy-a/galaxy-a57-5g/buy/ is a 404): it is sold from per-SKU pages only, like the Galaxy A17 5G. Use samsung_mx_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_mx_get_sku_page({ modelCode }) for both. Their SKU pages embed a schema.org Product with a sku but no offer: say the page shows no price. Toko lists the A57 codes ($10,999 for 128 GB, $12,399 for 256 GB) and the A17 codes ($4,599.01) but outOfStock (the A57 Navy 256 GB shows inStock with salesStatus ARCHIVED, so it is not orderable either): report a Toko price as listed-but-not-orderable, never as buyable.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced; do not take a price from elsewhere). The Galaxy S26 and S26+ have no online price on the galaxy-s26 buy page: only the S26 FE 256 GB SKUs are priced there ($19,299). The Galaxy Z Flip8 512 GB Rosa is in stock at $32,999 and Grafito 512 GB is the same price on pre-order; Menta and Crema 512 GB have no page price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Dispositivo), OPT-007 storage (Almacenamiento), colour (Color) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Menta, Rosa, Grafito, Crema, Pistache, Mora azul …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in MXN including 16 % IVA (live.taxInfos mx-vat-tax 16). No promotionPrice was found on any live-checked MX SKU: when live has no promotionPrice there is no running promotion to report. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Mexico: trade-in values are only shown in the buy page's interactive flow (Galaxy Canje). tradeInText / tradeInDiscountPrice, when the page has them, are its general trade-in notice (a bonus from $200 to $16,930 on the Flip8 page), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_MX_CODEMODE_TIPS = [
  "Samsung México: take family slugs from samsung_mx_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_mx_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_mx_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createMxSamsungTools(service: MxSamsungService) {
  return [...aemTokoTools(service, "samsung_mx", "Samsung México"), ...aemSkuPageTools(service, "samsung_mx", "Samsung México", { query: "galaxy a17", modelCode: "SM-A176BZKRLTM" })] as const;
}

export type MxSamsungExtensionOptions = MxSamsungServiceOptions & { service?: MxSamsungService };

/** `registry.install(createMxSamsungExtension())` */
export function createMxSamsungExtension(options: MxSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new MxSamsungService(options);
  return defineExtension({
    name: "samsung_mx",
    namespace: SAMSUNG_MX_NAMESPACE,
    tools: createMxSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_mx", () => SAMSUNG_MX_CODEMODE_TIPS)],
  });
}

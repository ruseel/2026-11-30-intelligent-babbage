/**
 * pi-durable integration for Samsung Ireland: tools.samsung_ie_* in a `samsung_ie` namespace. Shop products through
 * the shared Samsung Shop tools (sitemap index + per-variant product pages). No trade-in tool: IE trade-in values are
 * not on a public endpoint (only the page's general trade-in maximum).
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { SHOP_GUIDANCE, shopTools } from "../../platforms/shop/tools.ts";
import { IeSamsungService, type IeSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_IE_NAMESPACE = {
  name: "samsung_ie",
  description: "Samsung Ireland (shop.samsung.com/ie) products: shop product pages with live EUR prices (23 % VAT included), stock, cashback and finance plans.",
  instructions: [
    "Flow: samsung_ie_search({ query }) -> samsung_ie_get_product({ family }). One product is one colour × storage variant: galaxy-z-flip8-mint-256gb is Mint 256 GB and galaxy-z-flip8-mint-512gb is Mint 512 GB; pick the slug whose colour and storage match the question.",
    "The Galaxy A17 5G does have an online price in Ireland (€209 for 128 GB, was €309, save €100), but Black and Grey are out of stock and only Blue is in stock. The Galaxy S26+ 256 GB is out of stock in every colour while its 512 GB is in stock. A product with isAvailable false is out of stock (keep it, report it as out of stock).",
    "get_product products[] has the one SKU of the page; price is the EUR price the store charges (VAT included), listPrice the \"Was\" price, cashback the amount claimed after purchase (cashbackPrice is the price after that claim, not a checkout discount), installments the longest 0 % APR finance plan (Humm). colors lists the colour options for this storage; storages lists the memory options for this colour with their price and stock.",
    "tradeIn, when present, is the page's general trade-in notice (a maximum, e.g. €462 on the Flip8 256 GB page), not a quote for a device: never state a trade-in value for a specific old phone.",
    "Prices are EUR consumer prices including 23 % VAT. Quote prices in € with fetchedAt and the shop URL.",
    SHOP_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_IE_CODEMODE_TIPS = [
  "Samsung Ireland: take product slugs from samsung_ie_search (r.hits[].slug; r.note says why hits is empty) and model codes from get_product products[].modelCode; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ie_get_product({ family: \"galaxy-z-flip8-mint-256gb\" });",
  "  console.log(p.url, p.fetchedAt, p.tradeIn, p.products.map((s) => ({ sku: s.modelCode, color: s.color, storage: s.storage, price: s.price, list: s.listPrice, cashback: s.cashback, afterCashback: s.cashbackPrice, stock: s.isAvailable, inst: s.installments })), p.colors, p.storages);",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createIeSamsungTools(service: IeSamsungService) {
  return [...shopTools(service, "samsung_ie", "Samsung Ireland")] as const;
}

export type IeSamsungExtensionOptions = IeSamsungServiceOptions & { service?: IeSamsungService };

/** `registry.install(createIeSamsungExtension())` */
export function createIeSamsungExtension(options: IeSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new IeSamsungService(options);
  return defineExtension({
    name: "samsung_ie",
    namespace: SAMSUNG_IE_NAMESPACE,
    tools: createIeSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ie", () => SAMSUNG_IE_CODEMODE_TIPS)],
  });
}

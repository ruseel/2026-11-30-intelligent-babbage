/**
 * pi-durable integration for Samsung Belgium: tools.samsung_be_* in a `samsung_be` namespace. Family buy pages
 * through the shared AEM + Toko tools, per-SKU pages for models with no family buy page, and the GPV trade-in price map.
 *
 * Trade-in shape (checked 2026-12-12): GPV sku-devices bel/be answers 200 with one row per device; exchange_discount
 * is a single amount (exchange_discount.amount — €0 for every device in the live check), while discount_range is
 * {min, max}, a floor and a maximum. Do not copy the UK schema verbatim (UK exchange_discount is {min, max}) or the
 * JP schema (per-condition tiers). Prices are EUR including 21 % VAT. SKUs with no price on the buy page (S26+ 256 GB,
 * S26+ 512 GB Pink Gold, A57 512 GB Awesome Lilac) still have ARCHIVED Toko entries with a price: report them as
 * having no price on the buy page, never as buyable at the Toko price. The A57 colour axis is OPT-027 (Awesome Navy /
 * Awesome Gray / Awesome Icyblue / Awesome Lilac); the S26 FE is a model option (OPT-015) of the galaxy-s26 buy page;
 * A17 5G has no family buy page and is sold only from per-SKU pages.
 */
import { defineExtension, defineTool, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { arr, int, num, obj, opt, str } from "@earendil-works/pi-schema";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools, runTool, withError } from "../../platforms/aem-toko/tools.ts";
import { BeSamsungService, type BeSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_BE_NAMESPACE = {
  name: "samsung_be",
  description: "Samsung Belgium (samsung.com/be) products: family buy pages and per-SKU pages with live EUR prices (21 % VAT included), stock and trade-in credit per old device.",
  instructions: [
    "Flow: samsung_be_search({ query }) -> samsung_be_get_product({ family }) -> pick a Samsung.com SKU (modelCode ends in EUB, has live.price) -> samsung_be_get_trade_in({ sku, query }).",
    "Flagships (Galaxy S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages; Galaxy A families (A57 …) sit under /galaxy-a/ (h.series), h.buyUrl is the page. Some models are only sold from per-SKU pages: samsung_be_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_be_get_sku_page({ modelCode }). Try it when samsung_be_search finds nothing. A SKU page's schema.org offer price is the store's current price; Toko's live.price is the list price and live.promotionPrice, when below it, is what the store charges.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The S26+ 256 GB SKUs, the S26+ 512 GB Pink Gold SKU and the A57 512 GB Awesome Lilac SKU have no price on the buy page, even though Toko lists them as ARCHIVED with a price: report them as having no price on the buy page, never as buyable at the Toko price.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Toestel), OPT-007 storage (Opslagcapaciteit), colour OPT-031, or OPT-027 on the Galaxy A57 page. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Awesome Navy …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in EUR including 21 % VAT (live.taxInfos be-vat-tax 21, plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08 (Flip8) / 0.18 (S26, A57, A17), all absolute). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. No checked BE SKU has a promotion price right now. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written (empty for the checked BE SKUs: the store shows no shipping note).",
    "samsung_be_get_trade_in lists old devices Samsung takes toward that SKU: estimated_discount.total is the maximum credit (= discount_range.max); discount_range.min is the floor for the worst accepted condition. estimated_discount.exchange_discount is a single amount, not a range. The BE map has no per-condition good / fair tiers: do not quote them.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_BE_CODEMODE_TIPS = [
  "Samsung Belgium: take family slugs from samsung_be_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_be_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_be_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

const tradeInAmount = obj({ amount: num(), currency: str() });
const beRange = obj({ min: tradeInAmount, max: tradeInAmount });
const gpvDeviceSchema = obj(
  {
    id: str(),
    category: str(),
    brand: str(),
    name: str(),
    memory: str(),
    model: str(),
    estimated_discount: obj({ exchange_value: tradeInAmount, exchange_discount: tradeInAmount, total: tradeInAmount }, { open: true }),
    discount_range: beRange,
    tenant_id: str(),
  },
  { open: true },
);
export const beTradeInSchema = obj({ siteCode: str(), sku: str(), fetchedAt: str(), total: num(), matched: num(), brands: arr(str()), devices: arr(gpvDeviceSchema) });

export function createBeSamsungTools(service: BeSamsungService) {
  return [
    ...aemTokoTools(service, "samsung_be", "Samsung Belgium"),
    ...aemSkuPageTools(service, "samsung_be", "Samsung Belgium", { query: "galaxy a17", modelCode: "SM-A176BZAAEUB" }),
    defineTool({
      name: "samsung_be_get_trade_in",
      description: "Trade-in credit toward one Samsung.com SKU (…EUB) for old devices Samsung Belgium accepts. query (e.g. 'iPhone 15 Pro', 'Galaxy Z Fold7') narrows to matching devices, best match first; without it, highest credit first. discount_range.max is the maximum credit, discount_range.min the floor; exchange_discount is a single amount.",
      parameters: obj({
        sku: str({ pattern: "^[A-Za-z0-9][A-Za-z0-9-]*$", description: "Samsung.com SKU from samsung_be_get_product products[].modelCode, e.g. SM-F776BZKGEUB" }),
        query: opt(str({ minLength: 1, maxLength: 80, description: "Old device name, e.g. iPhone 15 Pro 128GB" })),
        limit: opt(int({ minimum: 1, maximum: 50 })),
      }),
      structuredOutputSchema: withError(beTradeInSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, "samsung_be_get_trade_in", ctx, () =>
          service.getTradeInDevices(a.sku, { ...(a.query ? { query: a.query } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) }),
        ),
    }),
  ] as const;
}

export type BeSamsungExtensionOptions = BeSamsungServiceOptions & { service?: BeSamsungService };

/** `registry.install(createBeSamsungExtension())` */
export function createBeSamsungExtension(options: BeSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new BeSamsungService(options);
  return defineExtension({
    name: "samsung_be",
    namespace: SAMSUNG_BE_NAMESPACE,
    tools: createBeSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_be", () => SAMSUNG_BE_CODEMODE_TIPS)],
  });
}

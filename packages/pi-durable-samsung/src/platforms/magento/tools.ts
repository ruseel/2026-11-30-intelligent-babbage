/**
 * Schemas and tool builders shared by the Magento market extensions (LATIN). Each market names its own tools
 * (samsung_latin_*) and writes its own namespace text; the shapes are the platform's native ones.
 */
import { defineTool } from "@earendil-works/pi-durable";
import { arr, bool, int, num, obj, opt, str, union, type Schema } from "@earendil-works/pi-schema";
import { toToolError } from "../../core/errors.ts";
import type { MagentoService } from "./service.ts";

const toolErrorSchema = obj({ code: str(), message: str(), didYouMean: opt(arr(str())) });
/** A tool's value is its result or `{ error }`: a failed call resolves in a script, so `Promise.all` siblings keep their results. */
export const withError = <T>(schema: Schema<T>) => union([schema, obj({ error: toolErrorSchema })]);

export async function runTool<T>(service: MagentoService, tool: string, ctx: { abortSignal?: AbortSignal | undefined }, call: () => Promise<T>) {
  try {
    const value = await call();
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never };
  } catch (e) {
    if (ctx.abortSignal?.aborted) throw e; // cancelled: not an answer
    const value = { error: toToolError(e) };
    service.http.observe?.({ type: "tool_error", tool, code: value.error.code });
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never, isError: true };
  }
}

const open = { open: true } as const;

/** Namespace instruction lines every Magento market shares, parameterized by market (Ecuador's Eco Canje). */
export const magentoGuidance = (opts: { currency: "USD" | "PYG"; paymentLine: string; tradeInLine: string }): string =>
  [
    "get_product takes sku or color to return only the SKU asked about (smaller output).",
    "One product is one storage variant (galaxy-s26-5g-512gb-ec is 512 GB, galaxy-s26-5g-512gb is the S26+ 512 GB): search lists both; pick the linkText whose storage and model match the question.",
    `products[].price is what the store charges in ${opts.currency} (taxes embedded); listPrice is the "Precio habitual" list price. ${opts.paymentLine} isAvailable is current (PDP, at most 10 min old).`,
    opts.tradeInLine,
  ].join("\n");

/** Latin America's guidance (15x interest-free installments, Eco Canje trade-in table). */
export const MAGENTO_LATIN_GUIDANCE = magentoGuidance({
  currency: "USD",
  paymentLine: "installments is the longest interest-free card plan (up to 15x).",
  tradeInLine: "tradeIn, when present, is the PDP's Rapicart trade-in table (deviceCount devices): priceTradeIn is the old device's value and uniqueBonus the extra bonus for this new phone. Use get_trade_in for a specific old device; never state a trade-in value for a device not in the table, and never add value and bonus into a single 'total' unless the question asks for the sum of the two listed figures.",
});

export const productHitSchema = obj({
  linkText: str(),
  name: str(),
  url: str(),
  score: num(),
  modelCodes: opt(arr(str(), { description: "Model codes that matched a model-code query" })),
});

export const productSearchSchema = obj({
  hits: arr(productHitSchema),
  note: opt(str({ description: "Why hits is empty, or how a model code was matched" })),
  didYouMean: opt(arr(str(), { description: "Product linkTexts sharing some query words" })),
});

export const magentoProductSchema = obj({
  siteCode: str(),
  family: str({ description: "Product linkText, e.g. galaxy-s26-5g-512gb-ec" }),
  productId: str(),
  name: str(),
  url: str(),
  currency: str(),
  priceTaxIncluded: bool({ description: "Whether prices include tax: true, local taxes are embedded in the price" }),
  products: arr(
    obj(
      {
        itemId: str(),
        modelCode: str(),
        name: str(),
        color: opt(str({ description: "Colour of the listed SKU (the default colour), e.g. Black / Graphite" })),
        storage: opt(str({ description: "Storage, e.g. 512 GB" })),
        price: num({ description: "Final (promotion) price (what the store charges; below listPrice during a promotion)" }),
        listPrice: num({ description: "\"Precio habitual\" list price" }),
        availableQuantity: num(),
        isAvailable: bool(),
        installments: opt(obj({ count: num({ description: "Longest interest-free installment count, e.g. 15" }), value: num({ description: "Per-installment value" }) }, open)),
      },
      open,
    ),
  ),
  colors: arr(str(), { description: "Colour names as the store's swatch config spells them (some carry a trailing dot, e.g. \"Graphite.\")" }),
  skuCount: opt(num({ description: "SKUs on the product when a filter left out some" })),
  tradeIn: opt(
    obj(
      {
        program: str({ description: "Eco Canje" }),
        deviceCount: opt(num({ description: "Devices in the PDP's Rapicart trade-in table; absent when the PDP carries no table" })),
      },
      open,
    ),
  ),
  fetchedAt: str(),
  catalogFetchedAt: opt(str()),
}, open);

export const magentoTradeInSchema = obj({
  siteCode: str(),
  family: str(),
  productId: str(),
  url: str(),
  device: str({ description: "Old device, as the trade-in table names it, e.g. \"Galaxy S24 ULTRA 256 GB\"" }),
  brand: str(),
  priceTradeIn: num({ description: "The old device's trade-in value in USD" }),
  uniqueBonus: num({ description: "The extra bonus for this new phone in USD" }),
  currency: str(),
  fetchedAt: str(),
}, open);

export const magentoSkuPageSchema = obj({
  siteCode: str(),
  category: str(),
  modelCode: str(),
  url: str(),
  name: str(),
  colors: arr(str()),
  offers: obj({ price: num(), priceCurrency: str(), availability: str() }, open),
  installments: opt(obj({ count: num(), value: num() }, open)),
  fetchedAt: str(),
}, open);

const familyParamFor = (example: string) => str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: `Product linkText from search hits[].linkText, e.g. ${example}` });

/** samsung_<market>_search, samsung_<market>_get_product, samsung_<market>_get_trade_in and samsung_<market>_get_sku_page. `opts` localizes the currency/payment/trade-in wording (defaults: Latin America). */
export function magentoTools(service: MagentoService, prefix: string, label: string, opts: { currency?: "USD" | "PYG"; paymentLine?: string; tradeInLine?: string; includeTradeIn?: boolean; familyExample?: string } = {}) {
  const currency = opts.currency ?? "USD";
  const paymentLine =
    opts.paymentLine ??
    "installments.count/value is the longest interest-free card plan.";
  const tradeInLine =
    opts.tradeInLine ?? "tradeIn, when present, is the PDP's Rapicart trade-in table; use get_trade_in for a specific old device, never state a value for a device not in the table.";
  const familyParam = familyParamFor(opts.familyExample ?? "galaxy-s26-5g-512gb-ec");
  return [
    defineTool({
      name: `${prefix}_search`,
      description: `Find ${label} products by name (Spanish words) or by model-code prefix (SM-F776…). Returns { hits } with product linkTexts and shop URLs from the shop category pages; an empty hits comes with a note (and didYouMean linkTexts) saying why.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(productSearchSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search`, ctx, () => service.search(a.query, { ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: `${prefix}_get_product`,
      description: [
        `${label} product page for one linkText: the SKU (products[]: modelCode, color, storage, ${currency} prices, stock) and the colour list. Pass sku or color to get only the SKU you need.`,
        `One product is one storage variant: galaxy-s26-5g-512gb-ec is the S26 512 GB and galaxy-s26-5g-512gb is the S26+ 512 GB. price is what the store charges (taxes embedded in ${currency}); listPrice is the "Precio habitual" list price — when price is below listPrice a promotion is running, give the promo price and name the list price as the regular one. ${paymentLine}`,
        tradeInLine,
        "SKUs with isAvailable false are out of stock; keep them and say so.",
      ].join(" "),
      parameters: obj({
        family: familyParam,
        sku: opt(str({ minLength: 3, maxLength: 40, description: "Only SKUs whose modelCode starts with this" })),
        color: opt(str({ minLength: 1, maxLength: 40, description: "Only SKUs whose colour contains this" })),
      }),
      structuredOutputSchema: withError(magentoProductSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_product`, ctx, () =>
          service.getProduct(
            { family: a.family },
            {
              ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}),
              ...(a.sku || a.color ? { filter: { ...(a.sku ? { sku: a.sku } : {}), ...(a.color ? { color: a.color } : {}) } } : {}),
            },
          ),
        ),
    }),
    ...(opts.includeTradeIn === false ? [] : [defineTool({
      name: `${prefix}_get_trade_in`,
      description: [
        `Trade-in quote for one old device towards one new ${label} phone, from the new phone PDP's Rapicart trade-in table: priceTradeIn is the old device's value in ${currency}, uniqueBonus the extra bonus for this new phone.`,
        "The table lists 164 devices on the S26, S26+, S26 Ultra, A57 and A37 PDPs; the Flip8, Fold8, Fold8 Ultra and A27 PDPs carry no table. Pass the old device by model words (e.g. \"Galaxy S24 Ultra 256 GB\").",
      ].join(" "),
      parameters: obj({
        family: familyParam,
        device: str({ minLength: 3, maxLength: 120, description: "Old device by model words, e.g. Galaxy S24 Ultra 256 GB" }),
      }),
      structuredOutputSchema: withError(magentoTradeInSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_trade_in`, ctx, () => service.getTradeIn({ family: a.family, device: a.device }, { ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    })]),
    defineTool({
      name: `${prefix}_get_sku_page`,
      description: `One model code's PDP on ${label}: the live ${currency} price and stock for that SKU, plus the colour list. Use it to confirm a price for a specific model code (SM-S942BZKUGTO…).`,
      parameters: obj({ modelCode: str({ minLength: 3, maxLength: 40 }) }),
      structuredOutputSchema: withError(magentoSkuPageSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_sku_page`, ctx, () => service.getSkuPage(a.modelCode, { ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
  ] as const;
}

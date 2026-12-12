/**
 * Schemas and tool builders shared by the VTEX market extensions (BR). Each market names its own tools
 * (samsung_br_*) and writes its own namespace text; the shapes are the platform's native ones.
 */
import { defineTool } from "@earendil-works/pi-durable";
import { arr, bool, int, num, obj, opt, str, union, type Schema } from "@earendil-works/pi-schema";
import { toToolError } from "../../core/errors.ts";
import type { VtexService } from "./service.ts";

const toolErrorSchema = obj({ code: str(), message: str(), didYouMean: opt(arr(str())) });
/** A tool's value is its result or `{ error }`: a failed call resolves in a script, so `Promise.all` siblings keep their results. */
export const withError = <T>(schema: Schema<T>) => union([schema, obj({ error: toolErrorSchema })]);

export async function runTool<T>(service: VtexService, tool: string, ctx: { abortSignal?: AbortSignal | undefined }, call: () => Promise<T>) {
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

/** Namespace instruction lines every VTEX market shares, parameterized by market (Brazil's Pix/Troca Smart vs Argentina's Plan Canje). */
export const vtexGuidance = (opts: { currency: "BRL" | "ARS"; paymentLine: string; tradeInLine: string }): string =>
  [
    "get_product takes sku or color to return only the SKUs asked about (smaller output).",
    "One product is one storage variant (galaxy-z-flip8 is 256 GB, galaxy-z-flip8-512gb is 512 GB): search lists both; pick the linkText whose Memória matches the storage asked about.",
    `products[].price is what the store charges on card/installments in ${opts.currency} (taxes embedded); listPrice is the list price. ${opts.paymentLine} isAvailable + availableQuantity are current (catalog, at most 60 s old).`,
    opts.tradeInLine,
  ].join("\n");

/** Brazil's guidance (Pix at sight, Troca Smart maximum). */
export const VTEX_GUIDANCE = vtexGuidance({
  currency: "BRL",
  paymentLine: "pixPrice is the Pix at-sight price (10 % below price when in stock).",
  tradeInLine: "tradeIn, when the PDP carries it, is the page's general Troca Smart notice (a maximum, e.g. R$ 4.000), not a quote for a device: never state a trade-in value for a specific old phone.",
});

/** Argentina's guidance (24x installments, Plan Canje maximum saving percentage). */
export const VTEX_AR_GUIDANCE = vtexGuidance({
  currency: "ARS",
  paymentLine: "installments is the longest interest-free card plan (up to 24x); there is no Pix price in Argentina. A 15 % single-payment discount is advertised on some products (cluster highlight '15% OFF en 1 pago') but is not in the catalog API, so do not quote a computed single-payment price as a catalog price.",
  tradeInLine: "tradeIn, when the catalog carries it, is the product's general Plan Canje notice (a maximum saving percentage, e.g. 44 %), not a quote for a device: never state a trade-in value for a specific old phone.",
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

export const vtexProductSchema = obj({
  siteCode: str(),
  family: str({ description: "Product linkText, e.g. galaxy-z-flip8-512gb" }),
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
        ean: opt(str()),
        color: opt(str({ description: "Colour (Cor/Color variation), e.g. Rosa / Black" })),
        storage: opt(str({ description: "Storage (Memória/Memoria variation), e.g. 512 GB" })),
        price: num({ description: "Card/installment price (what the store charges; below listPrice during a promotion)" }),
        listPrice: num({ description: "List price" }),
        availableQuantity: num(),
        isAvailable: bool(),
        pixPrice: opt(num({ description: "Pix at-sight price (Brazil only, 10 % below price when in stock)" })),
        installments: opt(obj({ count: num({ description: "Longest interest-free card installment count, e.g. 18 (BR) / 24 (AR)" }), value: num({ description: "Per-installment value" }) }, open)),
      },
      open,
    ),
  ),
  skuCount: opt(num({ description: "SKUs on the product when a filter left out some" })),
  tradeIn: opt(
    obj(
      {
        program: str(),
        maxValue: opt(num({ description: "General Troca Smart maximum (Brazil only), not a quote for a device" })),
        maxSavingPercent: opt(num({ description: "General Plan Canje maximum saving percentage (Argentina only), not a quote for a device" })),
        currency: str(),
      },
      open,
    ),
  ),
  fetchedAt: str(),
  catalogFetchedAt: opt(str()),
}, open);

const familyParam = str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "Product linkText from search hits[].linkText, e.g. galaxy-z-flip8-512gb" });

/** samsung_<market>_search and samsung_<market>_get_product. `opts` localizes the currency/payment/trade-in wording (defaults: Brazil). */
export function vtexTools(service: VtexService, prefix: string, label: string, opts: { currency?: "BRL" | "ARS"; paymentLine?: string; tradeInLine?: string } = {}) {
  const currency = opts.currency ?? "BRL";
  const paymentLine =
    opts.paymentLine ??
    "pixPrice is the Pix at-sight price (10 % below price when the SKU is in stock). installments.count/value is the longest interest-free card plan.";
  const tradeInLine =
    opts.tradeInLine ?? "tradeIn, when present, is the page's general Troca Smart notice (a maximum in BRL), not a quote for a device.";
  return [
    defineTool({
      name: `${prefix}_search`,
      description: `Find ${label} products by name (Spanish, Portuguese or English words) or by model-code prefix (SM-F776…). Returns { hits } with product linkTexts and shop URLs from the shop sitemap; an empty hits comes with a note (and didYouMean linkTexts) saying why.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(productSearchSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search`, ctx, () => service.search(a.query, { ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: `${prefix}_get_product`,
      description: [
        `${label} product page for one linkText: the SKUs (products[]: modelCode, color, storage, ${currency} prices, stock). Pass sku or color to get only the SKUs you need.`,
        `One product is one storage variant: galaxy-z-flip8 is 256 GB and galaxy-z-flip8-512gb is 512 GB. price is what the store charges on card/installments (taxes embedded in ${currency}); listPrice is the list price — when price is below listPrice a promotion is running, give the promo price and name the list price as the regular one. ${paymentLine}`,
        tradeInLine,
        "SKUs with isAvailable false are out of stock; keep them and say so.",
      ].join(" "),
      parameters: obj({
        family: familyParam,
        sku: opt(str({ minLength: 3, maxLength: 40, description: "Only SKUs whose modelCode starts with this" })),
        color: opt(str({ minLength: 1, maxLength: 40, description: "Only SKUs whose colour contains this (local or English name)" })),
      }),
      structuredOutputSchema: withError(vtexProductSchema),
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
  ] as const;
}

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

/** Namespace instruction lines every VTEX market shares. */
export const VTEX_GUIDANCE = [
  "get_product takes sku or color to return only the SKUs asked about (smaller output).",
  "One product is one storage variant (galaxy-z-flip8 is 256 GB, galaxy-z-flip8-512gb is 512 GB): search lists both; pick the linkText whose Memória matches the storage asked about.",
  "products[].price is what the store charges on card/installments in BRL (taxes embedded); listPrice is the list price, pixPrice the Pix at-sight price (10 % below price when in stock). isAvailable + availableQuantity are current (catalog, at most 60 s old).",
  "tradeIn, when the PDP carries it, is the page's general Troca Smart notice (a maximum, e.g. R$ 4.000), not a quote for a device: never state a trade-in value for a specific old phone.",
].join("\n");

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
  priceTaxIncluded: bool({ description: "Whether prices include tax: true, Brazilian taxes are embedded in the BRL price" }),
  products: arr(
    obj(
      {
        itemId: str(),
        modelCode: str(),
        name: str(),
        ean: opt(str()),
        color: opt(str({ description: "Colour (Cor variation), e.g. Rosa" })),
        storage: opt(str({ description: "Storage (Memória variation), e.g. 512 GB" })),
        price: num({ description: "Card/installment price in BRL (what the store charges; below listPrice during a promotion)" }),
        listPrice: num({ description: "List price in BRL" }),
        availableQuantity: num(),
        isAvailable: bool(),
        pixPrice: opt(num({ description: "Pix at-sight price in BRL (10 % below price when in stock)" })),
        installments: opt(obj({ count: num({ description: "Longest interest-free card installment count, e.g. 18" }), value: num({ description: "Per-installment value in BRL" }) }, open)),
      },
      open,
    ),
  ),
  skuCount: opt(num({ description: "SKUs on the product when a filter left out some" })),
  tradeIn: opt(obj({ program: str(), maxValue: num({ description: "General Troca Smart maximum in BRL, not a quote for a device" }), currency: str() }, open)),
  fetchedAt: str(),
  catalogFetchedAt: opt(str()),
}, open);

const familyParam = str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "Product linkText from search hits[].linkText, e.g. galaxy-z-flip8-512gb" });

/** samsung_<market>_search and samsung_<market>_get_product. */
export function vtexTools(service: VtexService, prefix: string, label: string) {
  return [
    defineTool({
      name: `${prefix}_search`,
      description: `Find ${label} products by name (Portuguese or English words) or by model-code prefix (SM-F776…). Returns { hits } with product linkTexts and shop URLs from the shop sitemap; an empty hits comes with a note (and didYouMean linkTexts) saying why.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(productSearchSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search`, ctx, () => service.search(a.query, { ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: `${prefix}_get_product`,
      description: [
        `${label} product page for one linkText: the SKUs (products[]: modelCode, color, storage, BRL prices, stock). Pass sku or color to get only the SKUs you need.`,
        "One product is one storage variant: galaxy-z-flip8 is 256 GB and galaxy-z-flip8-512gb is 512 GB. price is what the store charges on card/installments (taxes embedded in BRL); listPrice is the list price — when price is below listPrice a promotion is running, give the promo price and name the list price as the regular one. pixPrice is the Pix at-sight price (10 % below price when the SKU is in stock). installments.count/value is the longest interest-free card plan. isAvailable + availableQuantity are current (catalog, at most 60 s old).",
        "tradeIn, when present, is the page's general Troca Smart notice (a maximum in BRL), not a quote for a device.",
        "SKUs with isAvailable false are out of stock; keep them and say so.",
      ].join(" "),
      parameters: obj({
        family: familyParam,
        sku: opt(str({ minLength: 3, maxLength: 40, description: "Only SKUs whose modelCode starts with this" })),
        color: opt(str({ minLength: 1, maxLength: 40, description: "Only SKUs whose colour contains this (Portuguese or English name)" })),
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

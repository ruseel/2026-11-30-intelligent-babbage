/**
 * Schemas and tool builders shared by the Samsung Shop market extensions (IE). Each market names its own tools
 * (samsung_ie_*) and writes its own namespace text; the shapes are the platform's native ones.
 */
import { defineTool } from "@earendil-works/pi-durable";
import { arr, bool, int, num, obj, opt, str, union, type Schema } from "@earendil-works/pi-schema";
import { toToolError } from "../../core/errors.ts";
import type { ShopService } from "./service.ts";

const toolErrorSchema = obj({ code: str(), message: str(), didYouMean: opt(arr(str())) });
/** A tool's value is its result or `{ error }`: a failed call resolves in a script, so `Promise.all` siblings keep their results. */
export const withError = <T>(schema: Schema<T>) => union([schema, obj({ error: toolErrorSchema })]);

export async function runTool<T>(service: ShopService, tool: string, ctx: { abortSignal?: AbortSignal | undefined }, call: () => Promise<T>) {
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

/** Namespace instruction lines every Shop market shares. */
export const SHOP_GUIDANCE = [
  "One product is one colour × storage variant (galaxy-z-flip8-mint-256gb is Mint 256 GB): search lists every variant; pick the slug whose colour and storage match the question.",
  "products[] has the one SKU of the page: price is what the store charges in EUR (VAT included); listPrice is the \"Was\" price when the page carries one — when price is below listPrice a promotion is running, give the promo price and name the list price as the regular one. cashback is a claim after purchase (not a discount at checkout); cashbackPrice is the price after that claim. tradeIn, when present, is the page's general trade-in notice (a maximum, e.g. €462), not a quote for a device: never state a trade-in value for a specific old phone.",
  "colors lists the colour options for this storage (no price or stock in the selector); storages lists the memory options for this colour with their price and stock (inStock false means currently out of stock). isAvailable is current (the page's schema.org availability). installments.count/value is the longest 0 % APR finance plan (Humm).",
].join("\n");

export const productHitSchema = obj({
  slug: str(),
  name: str(),
  url: str(),
  score: num(),
  modelCodes: opt(arr(str(), { description: "Model codes that matched a model-code query" })),
});

export const productSearchSchema = obj({
  hits: arr(productHitSchema),
  note: opt(str({ description: "Why hits is empty, or how a model code was matched" })),
  didYouMean: opt(arr(str(), { description: "Product slugs sharing some query words" })),
});

const variantSchema = obj(
  {
    name: str(),
    url: str(),
    price: opt(num({ description: "Variant price in EUR (memory options only)" })),
    inStock: opt(bool({ description: "Whether the variant is in stock (memory options only)" })),
  },
  open,
);

export const shopProductSchema = obj({
  siteCode: str(),
  family: str({ description: "Product slug, e.g. galaxy-z-flip8-mint-256gb" }),
  name: str(),
  url: str(),
  currency: str(),
  priceTaxIncluded: bool({ description: "Whether prices include tax: true, VAT is included in the EUR price" }),
  products: arr(
    obj(
      {
        modelCode: str(),
        name: str(),
        color: opt(str({ description: "Colour, e.g. Mint" })),
        storage: opt(str({ description: "Storage, e.g. 256GB" })),
        price: num({ description: "Price in EUR (what the store charges; VAT included)" }),
        listPrice: num({ description: "List (\"Was\") price in EUR" }),
        save: opt(num({ description: "\"Save €X\" amount in EUR" })),
        cashback: opt(num({ description: "\"Claim €N Cashback\" amount in EUR (claimed after purchase)" })),
        cashbackPrice: opt(num({ description: "The page's \"After Cashback\" price in EUR" })),
        isAvailable: bool(),
        installments: opt(obj({ count: num({ description: "Longest 0 % APR finance plan in months, e.g. 24" }), value: num({ description: "Per-month value in EUR" }) }, open)),
      },
      open,
    ),
  ),
  colors: opt(arr(variantSchema, { description: "Colour options for this storage" })),
  storages: opt(arr(variantSchema, { description: "Memory options for this colour, with price and stock" })),
  tradeIn: opt(obj({ program: str(), maxValue: num({ description: "General trade-in maximum in EUR, not a quote for a device" }), currency: str() }, open)),
  fetchedAt: str(),
}, open);

const familyParam = str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "Product slug from search hits[].slug, e.g. galaxy-z-flip8-mint-256gb" });

/** samsung_<market>_search and samsung_<market>_get_product. */
export function shopTools(service: ShopService, prefix: string, label: string) {
  return [
    defineTool({
      name: `${prefix}_search`,
      description: `Find ${label} products by name (English words). Returns { hits } with product slugs and shop URLs from the shop sitemap; an empty hits comes with a note (and didYouMean slugs) saying why. Model-code queries are not supported: the sitemap lists product pages without model codes.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(productSearchSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search`, ctx, () => service.search(a.query, { ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: `${prefix}_get_product`,
      description: [
        `${label} product page for one slug: the one SKU (products[]: modelCode, color, storage, EUR prices, stock), the colour and memory options of its selectors, and the page's general trade-in notice.`,
        "One product is one colour × storage variant: galaxy-z-flip8-mint-256gb is Mint 256 GB and galaxy-z-flip8-mint-512gb is Mint 512 GB. price is what the store charges in EUR (VAT included); listPrice is the \"Was\" price — when price is below listPrice a promotion is running, give the promo price and name the list price as the regular one. cashback is claimed after purchase (not a checkout discount); cashbackPrice is the price after that claim. installments.count/value is the longest 0 % APR finance plan. isAvailable is current (the page's schema.org availability).",
        "tradeIn, when present, is the page's general trade-in notice (a maximum in EUR), not a quote for a device.",
        "A SKU with isAvailable false is out of stock; keep it and say so. colors has no price or stock; storages has both.",
      ].join(" "),
      parameters: obj({ family: familyParam }),
      structuredOutputSchema: withError(shopProductSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_product`, ctx, () => service.getProduct({ family: a.family }, { ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
  ] as const;
}

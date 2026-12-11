/** pi-durable integration for Samsung Japan: tools.samsung_jp_* in a `samsung_jp` namespace. */
import { defineExtension, defineTool, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { arr, int, num, obj, opt, str } from "@earendil-works/pi-schema";
import { AEM_TOKO_GUIDANCE, aemTokoTools, runTool, withError } from "../../platforms/aem-toko/tools.ts";
import { JpSamsungService, type JpSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_JP_NAMESPACE = {
  name: "samsung_jp",
  description: "Samsung Japan (samsung.com/jp) products: search families, buy-page options and SKUs with live JPY prices, and trade-in credit per old device.",
  instructions: [
    "Flow: samsung_jp_search({ query }) -> samsung_jp_get_product({ family }) -> pick a Samsung.com SKU (modelCode ends in SJP, has live.price) -> samsung_jp_get_trade_in({ sku, query }).",
    "Search takes English (galaxy z flip8), katakana (ギャラクシー フリップ8) or a model-code prefix (SM-F776).",
    "products[] keeps every SKU of the page. Carrier SKUs (docomo DCM, au KDI, SoftBank SBM, Rakuten RKT) have no price: they are sold on the carrier's site; say so, do not drop them.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model, OPT-007 storage, OPT-031 (A57: OPT-027) color, OPT-002 sales site. products[].optionMappings[].displayName names a SKU's options.",
    "live.price.value is the current Samsung.com price in JPY, tax included (taxInfos gives the rate); quote fetchedAt / liveFetchedAt.",
    "samsung_jp_get_trade_in lists old devices Samsung takes toward that SKU: estimated_discount.total is the maximum credit (= discount_range.upto); good and fair are lower amounts by condition, recycle is the floor.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_JP_CODEMODE_TIPS = [
  "Samsung Japan: take family slugs from samsung_jp_search (r.hits[].family; r.note says why hits is empty); never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_jp_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.products.filter((s) => s.live).map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live.price?.value, stock: s.live.stock?.stockLevelStatus })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

const tradeInAmount = obj({ amount: num(), currency: str() });
const gpvDeviceSchema = obj(
  {
    id: str(),
    category: str(),
    brand: str(),
    name: str(),
    memory: str(),
    model: str(),
    estimated_discount: obj({ exchange_value: tradeInAmount, exchange_discount: tradeInAmount, total: tradeInAmount }, { open: true }),
    discount_range: obj({ recycle: tradeInAmount, fair: tradeInAmount, good: tradeInAmount, upto: tradeInAmount }, { open: true }),
    tenant_id: str(),
  },
  { open: true },
);
export const jpTradeInSchema = obj({ siteCode: str(), sku: str(), fetchedAt: str(), total: num(), matched: num(), brands: arr(str()), devices: arr(gpvDeviceSchema) });

export function createJpSamsungTools(service: JpSamsungService) {
  return [
    ...aemTokoTools(service, "samsung_jp", "Samsung Japan"),
    defineTool({
      name: "samsung_jp_get_trade_in",
      description: "Trade-in credit toward one Samsung.com SKU (…SJP) for old devices Samsung Japan accepts. query (e.g. 'iPhone 15 Pro', 'Galaxy S24', 'アイフォン 14') narrows to matching devices, best match first; without it, highest credit first.",
      parameters: obj({
        sku: str({ pattern: "^[A-Za-z0-9][A-Za-z0-9-]*$", description: "Samsung.com SKU from samsung_jp_get_product products[].modelCode, e.g. SM-F776QLGASJP" }),
        query: opt(str({ minLength: 1, maxLength: 80, description: "Old device name, e.g. iPhone 15 Pro 256GB" })),
        limit: opt(int({ minimum: 1, maximum: 50 })),
      }),
      structuredOutputSchema: withError(jpTradeInSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, "samsung_jp_get_trade_in", ctx, () =>
          service.getTradeInDevices(a.sku, { ...(a.query ? { query: a.query } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) }),
        ),
    }),
  ] as const;
}

export type JpSamsungExtensionOptions = JpSamsungServiceOptions & { service?: JpSamsungService };

/** `registry.install(createJpSamsungExtension())` */
export function createJpSamsungExtension(options: JpSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new JpSamsungService(options);
  return defineExtension({
    name: "samsung_jp",
    namespace: SAMSUNG_JP_NAMESPACE,
    tools: createJpSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_jp", () => SAMSUNG_JP_CODEMODE_TIPS)],
  });
}

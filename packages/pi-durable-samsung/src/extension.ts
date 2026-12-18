/**
 * pi-durable integration: one Extension, twelve tools, a `samsung` code-mode namespace.
 * Codemode scripts cannot import modules or fetch (packages/codemode/README.md), so the library is exposed as host-side
 * tools with `structuredOutputSchema`; scripts call `await tools.samsung_get_specs({...})` and get typed objects.
 */
import { defineExtension, defineTool, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { arr, bool, int, obj, oneOf, opt, str, union, type Schema } from "@earendil-works/pi-schema";
import { toToolError } from "./core/errors.ts";
import { SamsungService, type ProductRef, type SamsungServiceOptions } from "./service.ts";
import {
  comparisonSchema,
  deliveryOptionsSchema,
  deviceFactsSchema,
  familyHitSchema,
  faqSheetSchema,
  featureSheetSchema,
  footnoteSheetSchema,
  financingSchema,
  galaxyCardSchema,
  policyPageSchema,
  groupInfoSchema,
  offerGuideSchema,
  productSchema,
  reviewSummarySchema,
  skuInfoSchema,
  specSheetSchema,
  toolErrorSchema,
  tradeInQuoteSchema,
  tradeInInfoSchema,
} from "./schemas.ts";

export const SAMSUNG_NAMESPACE = {
  name: "samsung",
  description: "Samsung US (samsung.com/us) products: search families, variants & live prices, full specs, offers, reviews, compare, the Samsung Galaxy Card, Samsung Financing, return policy and Samsung Care+.",
  instructions: [
    "Hierarchy: groupId (BuySpaId) = one /buy/ page bundle; some groups host multiple models (e.g. S26 + S26+ + S26 FE share one groupId), while others are single-model (S26 Ultra, Z Fold8, Z Fold8 Ultra, Z Flip8 each have their own groupId). family = one model slug; sku (modelCode) = one exact variant (model + storage + color + carrier).",
    "Products are identified by { family, category?, sku? }: family = URL slug like 'galaxy-s26-ultra', category defaults to 'smartphones'.",
    "One buy page can serve several models (S26 / S26+ / S26 FE): each slug returns only its own SKUs, default SKU and specs; samsung_search finds every slug (also 'plus', '+', 'fe', 플러스, 에프이).",
    "Flow: samsung_search({ query }) -> samsung_get_product({ family }) (variants: color/storage/carrier, price, savings, availability) -> pick a sku ->",
    "samsung_get_specs / samsung_get_offers / samsung_get_reviews({ family, sku }). samsung_compare({ products: [...] }).",
    "Starting from a SKU or groupId (B2C): samsung_lookup_sku({ sku }) resolves family/groupFamilies/sharedBuyPage, URL, groupId and sibling SKUs from cached BuySpaIds; samsung_get_group_skus({ groupId }) lists every family and SKU in a group; samsung_get_delivery_options({ sku | groupId | family }) reads live delivery date, in-store pickup (BOPIS), white-glove/installation services and stock directly from ecom-data.",
    "The spec table (samsung_get_specs) has NO water-resistance row and no S Pen row. For those use samsung_get_device_facts (IP rating, S Pen, storage/RAM options),",
    "samsung_get_product.waterResistance (legal footnote: depth, minutes, 'not for beach or pool'), and samsung_get_faq({ family, query: 's pen' }) (product Q&A from the landing page).",
    "samsung_get_trade_in: max instant credit, promo windows and the 15-day ship-back / charge-back rules. Offers' maxInstantTradeInCredit is Samsung's instant credit for that SKU (all carriers, applied at checkout); carrierCredits are separate gated monthly bill credits (carrier, plan, months, needs a trade-in or not) that the instant credit cannot be combined with. samsung_get_trade_in_quote({ family, query }) looks up one named old device in that SKU's instant and carrier price maps: instantCredit is that device's credit, not the SKU max; a carrier quote with listed:false is not eligible for that offer's maximum.",
    "Audio (soundbars, Music Frame, Wi-Fi speakers): category is the two-level path audio-devices/soundbar (or audio-devices/music-frame, …). samsung_search finds series pages (s-series-soundbars) and model slugs; there is no /buy/ URL. samsung_get_faq returns the series FAQ and listedProducts (model name + url) — use that to see which models include a subwoofer versus all-in-one.",
    "samsung_get_galaxy_card: Samsung Galaxy Card (Barclays Visa credit card): cash-reward rates (5% Samsung / 3% Samsung Wallet / 2% streaming / 1% other), sign-up bonus, $0 annual fee, APR and fees, how rewards are redeemed, VIP Advantage perk, application FAQ.",
    "samsung_get_financing: Samsung Financing / 0% APR financing (samsung.com/us/financing/ + a buy page): how to apply at checkout, Affirm pay-over-time APR range (0% not guaranteed) vs Pay in 4 0% APR with Samsung's $800 example, buy-page monthly plans (term/APR), Pay in 4 providers and excluded states, and the separate TD Bank Samsung Financing account offers (0% APR equal payments, deferred-interest 'No Interest if Paid in Full', standard APR). Optional { family, category } picks the buy page (default galaxy-s26-ultra).",
    "TVs, refrigerators, washers have a product page per SKU and no /buy/ page: samsung_lookup_sku({ sku }) then samsung_get_specs({ family, category, sku }) (dimensions, VESA, weight, energy kWh/yr, ENERGY STAR, warranty, accessibility rows).",
    "samsung_get_policy({ topic: 'returns' | 'care_plus' | 'tv_trade_in', query? }): Samsung's return policy (return window, restocking fee by category, damage reporting), Samsung Care+ (plans, cracked-screen fee, theft/loss deductible, when you can buy it) and the TV trade-in haul-away terms (old TV pickup at delivery).",
    "A variant with selectable=false is shown as 'Out of Stock' on samsung.com (not hidden): report it as unavailable, do not drop it. inStock is stricter than selectable.",
    "variant.samsungComExclusive / product.exclusiveColors = colors sold only at Samsung.com and Samsung Experience Stores.",
    "samsung_get_offers returns { summary, groups } ranked instant_discount, trade_in, addon_deals, app_perks, conditional (gated: campaign/carrier/tier/coupon, never a public price). Pass detail:true only when the user asks for the fine print (it adds the raw list).",
    "Specs are per SKU (storage/RAM differ by SKU). Prices are USD and change: quote fetchedAt.",
    "Requests to samsung.com are rate-limited by Akamai: prefer one samsung_compare over many separate calls, and avoid loops over many families.",
    "In a script, print only the fields the question needs (filter variants, pick compare rows); never JSON.stringify a whole product/compare/specs/offers object. See the samsung prompt section.",
  ].join("\n"),
} as const;

/** Prompt section shipped with the extension: how to use the tools and what to print. Resent every turn, so keep short.
 *  Namespace `instructions` stay the longer how-to, returned only by `describeNamespace()` (pi-durable does not inline them).
 */
export const SAMSUNG_CODEMODE_TIPS = [
  "Take family slugs from samsung_search (h.family), relatedFamilies, or samsung_lookup_sku; SKUs from p.variants or samsung_get_group_skus; never guess a slug.",
  "Write ONE script that gathers everything the question needs. Run independent calls with `await Promise.all([...])`: a failed samsung call resolves (never rejects) to { error: { code, message, didYouMean } }; check r.error, use the rest.",
  "Broad question (갤럭시, Galaxy phones) = the current lineup: search \"galaxy s26\", \"z fold8\", \"z flip8\", use relatedFamilies; do not walk every family (old models have no buy page).",
  "Print only the fields the question needs. Never JSON.stringify a whole product, compare, specs, or offers object. Always include fetchedAt and the samsung.com URL. For a family page also print product.relatedFamilies.",
  "Example — unlocked 256GB price:",
  "  const hits = await tools.samsung_search({ query: \"galaxy s26\" }); const p = await tools.samsung_get_product({ family: hits[0].family });",
  "  const v = p.variants.filter((x) => x.storage === \"256GB\" && x.carrier === \"Unlocked\");",
  "  console.log({ fetchedAt: p.fetchedAt, url: p.url, variants: v.map(({ sku, color, price, listPrice, availability }) => ({ sku, color, price, listPrice, availability })) });",
  "For compare, print only the asked rows, e.g. cmp.rows.filter((r) => /Camera|Battery/.test(r.field)).",
  "Each slug is one model (S26 vs S26+ / FE / Ultra) with its own prices: answer for the model asked; list relatedFamilies in one short line (name + priceFrom), never mixing their prices or specs in.",
  "Prices, discounts, stock and options come from samsung_get_product (not device facts). samsung_get_specs has no water-resistance or S Pen rows: use samsung_get_device_facts, product.waterResistance, or samsung_get_faq. selectable=false is shown as \"Out of Stock\"; do not drop it.",
  "Benefit / offer / deal / 혜택 questions: use samsung_get_offers and answer from o.summary + o.groups, never the raw list: const o = await tools.samsung_get_offers({ family, sku }); console.log(o.asOf, o.summary, o.groups.map((g) => g.items)). Quote saves/price/listPrice as given, never re-subtract a discount; vs_standalone = vs the current solo price; valueUnknown = no stated saving. conditional = special code/plan only: not a public price, not on top of public offers. A bundle price is the whole bundle (never add up parts). notes/exclusiveWith = pick one. Never say offers stack unless the data says so. endsOn is a US Eastern date; asOf is UTC. detail:true only for fine print.",
].join("\n");

const ref = {
  family: str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed" }),
  category: opt(str({ pattern: "^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$", description: "URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar." })),
  sku: opt(str({ description: "Model code from product.variants[].sku. Default: the family's default SKU" })),
};
const toRef = (a: { family: string; category?: string | undefined; sku?: string | undefined }): ProductRef => ({
  family: a.family,
  ...(a.category ? { category: a.category } : {}),
  ...(a.sku ? { sku: a.sku } : {}),
});
/** A tool's value is its result or `{ error }`: a failed call resolves in a script, so `Promise.all` siblings keep their results. */
const withError = <T>(schema: Schema<T>) => union([schema, obj({ error: toolErrorSchema })]);
async function run<T>(service: SamsungService, tool: string, ctx: { abortSignal?: AbortSignal | undefined }, call: () => Promise<T>) {
  try {
    const value = await call();
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never };
  } catch (e) {
    if (ctx.abortSignal?.aborted) throw e; // cancelled: not an answer
    const value = { error: toToolError(e) };
    service.api.observe?.({ type: "tool_error", tool, code: value.error.code });
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never, isError: true };
  }
}

export function createSamsungTools(service: SamsungService) {
  return [
    defineTool({
      name: "samsung_search",
      description: "Find Samsung US product families by name keywords (e.g. 'galaxy s26 ultra', 'z flip'). Slug match only; returns family ids.",
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), category: opt(str()), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(arr(familyHitSchema)),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_search", ctx, () => service.search(a.query, { ...(a.category ? { category: a.category } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_product",
      description: "Family overview: option axes, every variant of THIS family (SKU, color, storage, carrier, price, list price, savings, availability incl. 'Out of Stock', exclusive color, delivery), IP rating footnote, rating and review AI summary, relatedFamilies (sibling models on the same page).",
      parameters: obj({ ...ref, live: opt(bool({ description: "Refresh price/stock from ecom-data (default true)" })) }),
      structuredOutputSchema: withError(productSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_product", ctx, () => service.getProduct(toRef(a), { ...(a.live === false ? { live: false } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_specs",
      description: "Full spec sheet of one SKU (groups like Processor, Display, Camera, Battery, Physical specification; for TVs/appliances also Dimensions, Weight, Energy, Warranty, Accessibility) plus 2 highlights. TVs and appliances need the sku (no /buy/ page).",
      parameters: obj(ref),
      structuredOutputSchema: withError(specSheetSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_specs", ctx, () => service.getSpecs(toRef(a), ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_features",
      description: "What's in the box, the product FAQ, and key-feature image URLs for one SKU (feature copy is in images; use samsung_get_product keySummary for text).",
      parameters: obj(ref),
      structuredOutputSchema: withError(featureSheetSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_features", ctx, () => service.getFeatures(toRef(a), ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_offers",
      description: "Curated offers for one SKU on samsung.com/us: `summary` (quotable) and `groups` ranked instant_discount, trade_in, addon_deals (named, with price/listPrice/saves), app_perks, conditional (gated: not general prices). Items with valueUnknown have no stated saving. Pass `detail:true` only when the user asks for the fine print (adds the raw list as `details`).",
      parameters: obj({
        ...ref,
        campaigns: opt(arr(str(), { description: "Active campaign ids (offerCID) of the visitor; default none = anonymous" })),
        includeGated: opt(bool({ description: "Default true; false drops gated offers" })),
        detail: opt(bool({ description: "Default false. Pass true only when the user asks for the fine print: adds the raw offer list as `details`" })),
      }),
      structuredOutputSchema: withError(offerGuideSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_offers", ctx, () =>
          service.getOfferGuide(toRef(a), {
            ...(a.campaigns ? { campaigns: a.campaigns } : {}),
            ...(a.detail ? { detail: true } : {}),
            ...(a.includeGated === false ? { includeGated: false } : {}),
            ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}),
          }),
        ),
    }),
    defineTool({
      name: "samsung_get_reviews",
      description: "Rating statistics, AI review summary, secondary ratings and a page of customer reviews (BazaarVoice).",
      parameters: obj({ ...ref, page: opt(int({ minimum: 1, maximum: 50 })), limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(reviewSummarySchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_reviews", ctx, () => service.getReviews(toRef(a), { ...(a.page ? { page: a.page } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_faq",
      description: "Product or series-page Q&A from FAQPage JSON-LD (S Pen, colors, storage, soundbar subwoofer inclusion, …). `query` keeps matching Q&As. Series pages (e.g. S-Series soundbars) also return `listedProducts` (model name + url).",
      parameters: obj({ family: ref.family, category: ref.category, query: opt(str({ maxLength: 120, description: "Keywords; matches question or answer" })) }),
      structuredOutputSchema: withError(faqSheetSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_faq", ctx, () => service.getFaq(toRef(a), { ...(a.query ? { query: a.query } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_device_facts",
      description: "Curated Compare-table facts for the SKU's device: IP rating, S Pen support, colors, storage and RAM options, display, build, dimensions, camera, battery. Source of IP rating and S Pen yes/no.",
      parameters: obj(ref),
      structuredOutputSchema: withError(deviceFactsSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_device_facts", ctx, () => service.getDeviceFacts(toRef(a), ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_footnotes",
      description: "Legal footnotes the buy page prints for one SKU (water-resistance depth/time, battery and screen-size claims, offer terms). `query` filters by keywords, e.g. 'water' or 'IP68'.",
      parameters: obj({ ...ref, query: opt(str({ maxLength: 120 })) }),
      structuredOutputSchema: withError(footnoteSheetSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_footnotes", ctx, () => service.getFootnotes(toRef(a), { ...(a.query ? { query: a.query } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_trade_in",
      description: "Samsung Trade-In program (samsung.com/us/trade-in): headline credits per device ('up to $800 instant credit or $350 without trade-in') with promo dates, the days to ship the old device before a charge-back, the deduction for a rejected device, and the program FAQ.",
      parameters: obj({}),
      structuredOutputSchema: withError(tradeInInfoSchema),
      replay: "safe",
      execute: async (_a, _api, ctx) => run(service, "samsung_get_trade_in", ctx, () => service.getTradeInInfo(ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_trade_in_quote",
      description: "Look up a named old device (e.g. 'iPhone SE') in this SKU's Samsung instant trade-in price map and in each gated carrier TradeIn offer's eligible-device list. instantCredit is that device's credit, not the SKU maximum. listed:false on a carrier quote means the device is not in that offer's list: do not assume it gets the offer maximum. An empty matches list means the catalog does not name that device (including a generation that is not listed).",
      parameters: obj({
        ...ref,
        query: str({ minLength: 1, maxLength: 120, description: "Old device name, e.g. 'iPhone SE' or 'iPhone SE (3rd Generation)'" }),
        includeGated: opt(bool({ description: "Default true; false drops gated carrier quotes" })),
      }),
      structuredOutputSchema: withError(tradeInQuoteSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_trade_in_quote", ctx, () =>
          service.getTradeInQuote(toRef(a), {
            query: a.query,
            ...(a.includeGated === false ? { includeGated: false } : {}),
            ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}),
          }),
        ),
    }),
    defineTool({
      name: "samsung_get_policy",
      description: "Samsung.com purchase policies as sections. topic 'returns': return window, time to ship back, restocking fee by product category (phones, appliances, TVs), damage/defect reporting deadline. topic 'care_plus': Samsung Care+ / Care+ with Theft and Loss (cracked-screen repair fee, theft/loss deductible and claim limit, eligible devices, when you can buy it). topic 'tv_trade_in': TV trade-in haul-away and recycling terms (old TV picked up at delivery, factory reset, one TV per purchase, no return of the old TV). `query` filters sections by keywords.",
      parameters: obj({ topic: oneOf(["returns", "care_plus", "tv_trade_in"]), query: opt(str({ maxLength: 120 })) }),
      structuredOutputSchema: withError(policyPageSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_policy", ctx, () => service.getPolicy(a.topic, { ...(a.query ? { query: a.query } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_get_galaxy_card",
      description: "Samsung Galaxy Card (Samsung's credit card, issued by Barclays on Visa; samsung.com/us/samsung-card): cash-reward rates by category, the sign-up bonus (spend and days), annual fee, APR range and other fees, how cash rewards are redeemed and where, the VIP Advantage perk, pre-qualify link, and the application/benefits FAQ.",
      parameters: obj({}),
      structuredOutputSchema: withError(galaxyCardSchema),
      replay: "safe",
      execute: async (_a, _api, ctx) => run(service, "samsung_get_galaxy_card", ctx, () => service.getGalaxyCard(ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_financing",
      description: "Samsung Financing and 0% APR financing terms (samsung.com/us/financing/ plus one buy page's payment plans and legal disclaimers): how to apply (choose Samsung Financing during checkout, apply in seconds, monthly statements), Affirm pay-over-time APR range vs Pay in 4 APR with Samsung's worked $800 example, eligibility/down-payment conditions, the buy page's monthly financing plans (term months, APR), Pay in 4 providers with excluded states, and the separate TD Bank Samsung Financing account offers (0% APR equal payments with repayment factors, deferred-interest 'No Interest if Paid in Full' terms, standard purchase APR). Optional family/category selects the buy page (default galaxy-s26-ultra); terms are select-products.",
      parameters: obj({ family: opt(str({ description: "Buy-page family slug, e.g. galaxy-s26-ultra (default)" })), category: opt(str({ description: "URL category, default smartphones" })) }),
      structuredOutputSchema: withError(financingSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_financing", ctx, () => service.getFinancing({ family: a.family ?? "galaxy-s26-ultra", ...(a.category ? { category: a.category } : {}) }, ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_compare",
      description: "Compare 2-4 SKUs side by side: price, rating and every spec row (optionally only some spec groups).",
      parameters: obj({
        products: arr(obj(ref), { minItems: 2, maxItems: 4 }),
        specGroups: opt(arr(str(), { description: "e.g. [\"Display\",\"Camera\",\"Battery\"]" })),
      }),
      structuredOutputSchema: withError(comparisonSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_compare", ctx, () => service.compare(a.products.map(toRef), { ...(a.specGroups ? { specGroups: a.specGroups } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: "samsung_lookup_sku",
      description: "Resolve a B2C SKU (modelCode, e.g. 'SM-S948UZVEXAA') to its model family, BuySpaId (== groupId), sibling families sharing that groupId (e.g. S26/S26+/S26 FE), URL, and all group SKUs, from the cached BuySpaIds table.",
      parameters: obj({
        sku: str({ minLength: 2, maxLength: 60, description: "Model code, e.g. SM-S948UZVEXAA" }),
      }),
      structuredOutputSchema: withError(skuInfoSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_lookup_sku", ctx, () => service.lookupSku(a.sku, ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_group_skus",
      description: "List all model families (note: some groupIds host multiple models like S26/S26+/S26 FE while S26 Ultra/Fold8/Flip8 have separate groupIds) and every SKU belonging to a B2C BuySpaId (== groupId), from the cached BuySpaIds table.",
      parameters: obj({
        groupId: str({ minLength: 1, maxLength: 40, description: "BuySpaId / group_id, e.g. 579584" }),
      }),
      structuredOutputSchema: withError(groupInfoSchema),
      replay: "safe",
      execute: async (a, _api, ctx) => run(service, "samsung_get_group_skus", ctx, () => service.getGroupSkus(a.groupId, ctx.abortSignal)),
    }),
    defineTool({
      name: "samsung_get_delivery_options",
      description: "Live delivery methods, shipping costs, estimated delivery dates, nearest store pickup, and installation/haul-away/white-glove service fees. Pass zipCode (5-digit US ZIP) + sku/skus/family for ZIP-specific options (Toko EDD API); without zipCode, returns group-level defaults from ecom-data.",
      parameters: obj({
        zipCode: opt(str({ pattern: "^[0-9]{5}$", description: "5-digit US ZIP code (e.g. '90001', '60601', '77056') for ZIP-specific delivery modes, dates, pickup store, and service prices" })),
        sku: opt(str({ minLength: 2, maxLength: 60, description: "Single SKU (e.g. SM-S948UZVEXAA, RF18A5101S9/AA, QN65QN1EHAFXZA)" })),
        skus: opt(arr(str({ minLength: 2, maxLength: 60 }), { minItems: 1, maxItems: 10, description: "Multiple SKUs to query together for one zipCode" })),
        groupId: opt(str({ minLength: 1, maxLength: 40, description: "BuySpaId / group_id, e.g. 579584" })),
        family: opt(ref.family),
        category: ref.category,
      }),
      structuredOutputSchema: withError(deliveryOptionsSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        run(service, "samsung_get_delivery_options", ctx, () =>
          service.getDeliveryOptions(
            {
              ...(a.zipCode ? { zipCode: a.zipCode } : {}),
              ...(a.sku ? { sku: a.sku } : {}),
              ...(a.skus ? { skus: a.skus } : {}),
              ...(a.groupId ? { groupId: a.groupId } : {}),
              ...(a.family ? { family: a.family } : {}),
              ...(a.category ? { category: a.category } : {}),
            },
            ctx.abortSignal,
          ),
        ),
    }),
  ] as const;
}

export type SamsungExtensionOptions = SamsungServiceOptions & { service?: SamsungService };

/** `registry.install(createSamsungExtension())` */
export function createSamsungExtension(options: SamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new SamsungService(options);
  return defineExtension({
    name: "samsung",
    namespace: SAMSUNG_NAMESPACE,
    tools: createSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung", () => SAMSUNG_CODEMODE_TIPS)],
  });
}

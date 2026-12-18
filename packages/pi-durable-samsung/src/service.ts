/**
 * High-level Samsung US product service: turns the raw endpoint responses into compact views (src/views.ts).
 * Rendering map this follows (from the buy-spa bundles, see research/ANALYSIS.md):
 *   title/options/gallery/badge ← __NEXT_DATA__.productData ; price/stock/delivery ← ecom-data (overrides SSR) ;
 *   spec table ← bridge-data Specs ; key features / in-box / FAQ ← FeatureBenefits ; offers & trade-in ← Offer,ExchangeDevices ;
 *   rating / reviews ← initialReviewsData (SSR) then bv/* for more pages.
 */
import { SamsungApiError, SamsungUsApi, type SamsungApiOptions } from "./api/client.ts";
import { endpoints, ORIGIN } from "./api/endpoints.ts";
import type { BuyPageProps, CompareFeatures, EcomDataResponse, EcomSku, NextData, Offer, OfferExchangeResponse, RelationOption, SsrProduct } from "./api/types.ts";
import { Catalog } from "./catalog.ts";
import { BuySpaCatalog } from "./buyspa.ts";
import { compareFacts, contentFragmentFor, findCompareDevice, parseFaqJsonLd, parseFinancing, parseFootnotes, parseGalaxyCard, parseItemListJsonLd, parsePolicySections, parseSamsungTime, parseTradeInPage, waterResistanceFromFootnotes } from "./parse.ts";
import { addonPrices, buildOfferGuide, carrierCredits, maxInstantTradeIn, skuNames, tradeInMax } from "./offers.ts";
import { tradeInQuote } from "./trade-in-quote.ts";
import { stripHtml } from "./text.ts";
import { TtlCache, type Fetched } from "./core/ttl-cache.ts";
import { SamsungLookupError, toToolError } from "./core/errors.ts";
import type { Comparison, DeliveryOptions, DeviceFacts, FamilyHit, FaqSheet, FeatureSheet, Footnote, FootnoteSheet, Financing, GalaxyCard, GroupInfo, OfferGate, OfferGuide, OfferSummary, PolicyPage, ProductOverview, ReviewSummary, SkuDeliveryOption, SkuInfo, SpecSheet, TradeInInfo, TradeInQuote, Variant } from "./views.ts";

const GALAXY_CARD_BENEFITS_ANSWER = "ANS10013111";
const GALAXY_CARD_APPLY_ANSWER = "ANS10013094";

export type ProductRef = { family: string; category?: string; sku?: string };
export type SamsungServiceOptions = SamsungApiOptions & {
  api?: SamsungUsApi;
  now?: () => Date;
  pageTtlMs?: number;
  /** TTL for the big non-API documents (Compare JSON, landing pages, trade-in page). Default 1 h. */
  docTtlMs?: number;
  /** TTL for live price/stock (ecom-data): long enough to share between the calls of one answer, short enough to stay live. Default 60 s. */
  liveTtlMs?: number;
  /** Reuse another service's family catalog (the sitemap list is the same for every task, so sharing it is not a cache-scope leak). */
  catalog?: Catalog;
  /** Reuse another service's BuySpaIds SKU<->groupId index (global mapping, safe to share across tasks). */
  buySpa?: BuySpaCatalog;
};

export type OfferOptions = {
  /** Campaign ids that are active for the visitor (`?offerCID=…`). Offers gated on other campaigns are marked, not public. */
  campaigns?: string[];
  /** Samsung store site id; `applicable_sites` / `exclude_sites` are only enforced by the page when it has one. */
  siteId?: string | number;
  /** Default true: gated offers are returned with `public:false` and a `gated` reason. false drops them. */
  includeGated?: boolean;
  signal?: AbortSignal;
};

export const POLICY_TOPICS = ["returns", "care_plus", "tv_trade_in"] as const;
export type PolicyTopic = (typeof POLICY_TOPICS)[number];
const POLICY_URLS: Record<PolicyTopic, () => string> = { returns: endpoints.returnPolicy, care_plus: endpoints.carePlusPage, tv_trade_in: endpoints.tvTradeInTerms };

type OfferData = { pp: BuyPageProps; p: SsrProduct; res: OfferExchangeResponse; kept: Offer[]; excluded: OfferSummary["excluded"]; now: number; fetchedAt: string };

export class SamsungService {
  readonly api: SamsungUsApi;
  readonly catalog: Catalog;
  readonly buySpa: BuySpaCatalog;
  readonly #now: () => Date;
  readonly #pageTtl: number;
  readonly #docTtl: number;
  readonly #liveTtl: number;
  /** Buy pages, documents and live data, keyed `page:` / document name / `ecom:`; parallel callers share one request. */
  readonly #cache: TtlCache;

  constructor(options: SamsungServiceOptions = {}) {
    this.api = options.api ?? new SamsungUsApi(options);
    this.catalog = options.catalog ?? new Catalog(this.api);
    this.#now = options.now ?? (() => new Date());
    this.buySpa = options.buySpa ?? new BuySpaCatalog(this.api, { now: () => this.#now().getTime() });
    this.#pageTtl = options.pageTtlMs ?? 10 * 60_000;
    this.#docTtl = options.docTtlMs ?? 60 * 60_000;
    this.#liveTtl = options.liveTtlMs ?? 60_000;
    this.#cache = new TtlCache(() => this.#now().getTime());
  }

  /** Cached fetch+parse of a big document, keyed by name, with the time samsung.com sent it (a hit keeps that time). */
  async #doc<T>(key: string, load: () => Promise<Fetched<T>>, signal?: AbortSignal, ttl = this.#docTtl): Promise<Fetched<T>> {
    const { hit, value } = this.#cache.get(key, ttl, load, undefined, signal);
    this.api.observe?.({ type: "cache", layer: "doc", key, hit });
    return value;
  }

  /**
   * Sitemap slug match, then the top hits' buy pages add the sibling families they serve (S26 page -> S26+ and S26 FE), because the
   * sitemap lists only some of them. Page fetches are cached and are needed for the follow-up call anyway.
   */
  async search(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal } = {}): Promise<FamilyHit[]> {
    const first = await this.catalog.search(query, { ...opts, limit: 20 });
    const extra: { family: string; category: string; name: string }[] = [];
    // The top hits' pages are independent: fetch them together (the shared limiter still caps the request rate).
    const pages = await Promise.all(first.slice(0, 3).map((hit) => this.#page({ family: hit.family, category: hit.category }, opts.signal).then((pp) => ({ hit, pp }), () => undefined)));
    for (const got of pages) {
      if (!got) continue; // a hit whose page cannot be read still stays in the list
      for (const x of got.pp.productData.products) {
        const slug = slugOf(x);
        if (slug && !extra.some((e) => e.family === slug)) extra.push({ family: slug, category: got.hit.category, name: x.familyMktName ?? slug });
      }
    }
    return this.catalog.search(query, { ...opts, extra });
  }

  /** Resolve a B2C SKU (modelCode) to its product identity, BuySpaId (== groupId), sibling families, and group SKUs via the cached BuySpaIds table. */
  lookupSku(sku: string, signal?: AbortSignal): Promise<SkuInfo> {
    return this.buySpa.lookupSku(sku, signal);
  }

  /** List all model families and SKUs belonging to a B2C BuySpaId (== groupId) via the cached BuySpaIds table. */
  getGroupSkus(groupId: string, signal?: AbortSignal): Promise<GroupInfo> {
    return this.buySpa.getGroup(groupId, signal);
  }

  /**
   * Live delivery methods, costs, estimated delivery dates, store pickup, and add-on delivery services (installation, haul-away, white glove).
   * - With `zipCode` (5-digit US ZIP): calls Toko Commerce `getEddForProductsAndDeliveryModes` for ZIP-specific modes, prices, pickup store, and dates.
   * - Without `zipCode`: reads group-level default delivery/stock/pickup flags from `ecom-data` (`inventory` + `catalog`).
   */
  async getDeliveryOptions(
    ref: { zipCode?: string; sku?: string; skus?: string[]; groupId?: string; family?: string; category?: string },
    signal?: AbortSignal,
  ): Promise<DeliveryOptions> {
    const zip = ref.zipCode?.trim();
    if (zip) {
      let skus = (ref.skus ?? (ref.sku ? [ref.sku] : [])).map((s) => s.trim().toUpperCase()).filter(Boolean);
      if (!skus.length && ref.family) {
        const pp = await this.#page({ family: ref.family, ...(ref.category ? { category: ref.category } : {}) }, signal);
        skus = [this.#sku(pp, { family: ref.family }).modelCode];
      } else if (!skus.length && ref.groupId) {
        skus = (await this.buySpa.getGroup(ref.groupId, signal)).skus.slice(0, 10);
      }
      if (!skus.length) throw new SamsungLookupError("no_data", "Provide sku, skus, family, or groupId with zipCode");

      const cacheKey = `edd:${zip}:${skus.join(",")}`;
      const { hit, value } = this.#cache.get(cacheKey, this.#liveTtl, () => this.api.getDeliveryModes(skus, zip), undefined, signal);
      this.api.observe?.({ type: "cache", layer: "live", key: cacheKey, hit });
      const { value: rows, fetchedAt } = await value;

      const items: SkuDeliveryOption[] = rows.map((r) => {
        const modes = (r.deliveryName ?? []).map((d) => {
          if (typeof d === "string") {
            const [code = "", name = code, cost = "0", availableDate = "", pickup = ""] = d.split(":");
            return {
              ...(code ? { code } : {}),
              name: name || code,
              cost: Number.isFinite(Number(cost)) ? Number(cost) : 0,
              ...(availableDate ? { availableDate } : {}),
              storePickup: pickup === "true",
            };
          }
          const costNum = Number(d.cost ?? 0);
          return {
            ...(d.code ? { code: d.code } : {}),
            name: d.name ?? d.code ?? "",
            cost: Number.isFinite(costNum) ? costNum : 0,
            ...(d.availableDate ? { availableDate: d.availableDate.trim() } : {}),
            storePickup: d.storePickupAvailable === true,
          };
        });
        const services = (r.availableDeliveryServices ?? []).map((s) => {
          const p = s.price ?? s.deliveryServiceCost;
          return {
            ...(s.code ? { code: s.code } : {}),
            serviceType: s.serviceType ?? "SERVICE",
            name: s.name ?? s.code ?? "",
            ...(typeof p?.value === "number" ? { price: p.value } : {}),
            ...(p?.formattedValue ? { formattedPrice: p.formattedValue } : {}),
          };
        });
        const msg = r.formattedAvailableDate?.trim();
        const pickupStore = r.pickupStore?.trim();
        const pickupMsg = r.availabilityMessage?.trim();
        const hasPickup = Boolean(pickupStore) || r.isStorePickup === true || modes.some((m) => m.storePickup && m.availableDate);
        return {
          sku: r.product,
          ...(msg ? { deliveryMessage: msg } : {}),
          ...(r.deliveryDate ? { earliestDeliveryDate: r.deliveryDate } : {}),
          inStorePickup: hasPickup,
          ...(pickupStore ? { pickupStore } : {}),
          ...(r.city?.trim() ? { pickupCity: r.city.trim() } : {}),
          ...(pickupMsg ? { pickupMessage: pickupMsg } : {}),
          ...(typeof r.distance?.value === "number" ? { pickupDistanceKm: r.distance.value } : {}),
          modes,
          services,
          ...(r.supportedAvailableServices?.length ? { availableServices: r.supportedAvailableServices } : {}),
        };
      });
      return { source: "toko-edd", zipCode: zip, fetchedAt: new Date(fetchedAt).toISOString(), items };
    }

    let groupId = ref.groupId?.trim();
    const targetSku = ref.sku?.trim().toUpperCase();
    if (!groupId && targetSku) {
      groupId = (await this.buySpa.lookupSku(targetSku, signal)).groupId;
    } else if (!groupId && ref.family) {
      const pp = await this.#page({ family: ref.family, ...(ref.category ? { category: ref.category } : {}) }, signal);
      groupId = pp.groupId;
    }
    if (!groupId) throw new SamsungLookupError("no_data", "Provide at least one of zipCode+sku, groupId, sku, or family");

    const { value: ecom, fetchedAt } = await this.#ecom(groupId, signal);
    const rows = targetSku ? ecom.data.filter((x) => x.sku.toUpperCase() === targetSku) : ecom.data;
    if (targetSku && !rows.length) throw new SamsungLookupError("no_data", `No ecom-data delivery row for SKU '${targetSku}' in group ${groupId}`);

    const items: SkuDeliveryOption[] = rows.map((x) => {
      const inv = x.inventory;
      const cat = x.catalog;
      const msg = (inv.edd_custom_stock_message ?? inv.esd_custom_stock_message)?.trim();
      const svcSkus = inv.delivery_service_skus && Object.keys(inv.delivery_service_skus).length > 0 ? inv.delivery_service_skus : undefined;
      return {
        sku: x.sku,
        inStock: inv.status === "Y" && cat.ecom_flag !== false && inv.max_quantity_allowed > 0,
        stockStatus: inv.status,
        ...(cat.salesStatus ? { salesStatus: cat.salesStatus } : {}),
        ...(msg ? { deliveryMessage: msg } : {}),
        ...(inv.earliest_delivery_date ? { earliestDeliveryDate: inv.earliest_delivery_date } : {}),
        ...(inv.earliest_ship_date ? { earliestShipDate: inv.earliest_ship_date } : {}),
        ...(cat.online_to_offline !== undefined ? { inStorePickup: cat.online_to_offline } : {}),
        ...(cat.ha_deliver_flag !== undefined ? { homeDelivery: cat.ha_deliver_flag } : {}),
        ...(typeof inv.white_glove_enabled === "boolean" ? { whiteGloveEnabled: inv.white_glove_enabled } : {}),
        ...(svcSkus ? { deliveryServiceSkus: svcSkus } : {}),
        maxQuantityAllowed: inv.max_quantity_allowed,
        ...(cat.available_services?.length ? { availableServices: cat.available_services } : {}),
      };
    });
    return { source: "ecom-data", groupId, fetchedAt: new Date(fetchedAt).toISOString(), items };
  }

  async #page(ref: ProductRef, signal?: AbortSignal): Promise<BuyPageProps> {
    return (await this.#pageAt(ref, signal)).value;
  }

  /** The buy page with the time it was fetched. */
  #pageAt(ref: ProductRef, signal?: AbortSignal): Promise<Fetched<BuyPageProps>> {
    const category = ref.category ?? "smartphones";
    const key = `${category}/${ref.family}`;
    const { hit, value } = this.#cache.get(`page:${key}`, this.#pageTtl, async () => {
      let data: Fetched<NextData>;
      try {
        data = await this.api.getBuyPage(category, ref.family);
      } catch (e) {
        if (!(e instanceof SamsungApiError) || e.status !== 404) throw e;
        const hits = await this.catalog.search(ref.family.replace(/-/g, " "), { category, limit: 6 }).catch(() => []);
        const names = hits.map((h) => h.family).filter((f) => f !== ref.family);
        const others = names.length ? ` Did you mean: ${names.join(", ")}?` : " Use samsung_search to find the slug.";
        // The sitemap lists families samsung.com no longer sells online: say so, so the model does not retry the same slug.
        if (hits.some((h) => h.family === ref.family)) throw new SamsungLookupError("no_data", `'${ref.family}' has no buy page on samsung.com/us (not sold online now; samsung_get_faq may still work).${names.length ? others : ""}`, names);
        throw new SamsungLookupError("unknown_family", `Unknown family '${ref.family}' in ${category}.${others}`, names);
      }
      return { value: data.value.props.pageProps, fetchedAt: data.fetchedAt };
    }, isLookup, signal); // a 404 slug or a non-buy page is remembered for the page TTL: asking again would get the same answer
    this.api.observe?.({ type: "cache", layer: "page", key, hit });
    return value;
  }

  /** Live price/stock for a product group, shared for `liveTtlMs`. */
  #ecom(groupId: string, signal?: AbortSignal): Promise<Fetched<EcomDataResponse>> {
    const key = `ecom:${groupId}`;
    const { hit, value } = this.#cache.get(key, this.#liveTtl, () => this.api.getEcomData(groupId), undefined, signal);
    this.api.observe?.({ type: "cache", layer: "live", key, hit });
    return value;
  }

  /**
   * One buy page serves a whole product group (S26, S26+ and S26 FE share groupId 580878 and the same __NEXT_DATA__ whatever slug
   * you ask for). Each SKU's own `pagePath` carries its real family slug, so the requested family is that subset of the page.
   */
  #family(pp: BuyPageProps, family: string): SsrProduct[] {
    const all = pp.productData.products;
    const mine = all.filter((x) => slugOf(x) === family);
    if (mine.length) return mine;
    const slugs = [...new Set(all.map(slugOf).filter((x): x is string => !!x))];
    if (slugs.length <= 1) return all; // one family on the page: the slug is an alias of it
    throw new SamsungLookupError("unknown_family", `'${family}' is not a family on this page. Families here: ${slugs.join(", ")}`, slugs);
  }

  /** The family's own default SKU: the page default if it belongs to the family, else the cheapest-storage unlocked SKU. */
  #defaultSku(pp: BuyPageProps, mine: SsrProduct[]): SsrProduct {
    const page = mine.find((x) => x.modelCode === pp.productData.defaultModelCode);
    if (page) return page;
    const unlocked = (x: SsrProduct) => /-unlocked-/.test(x.pagePath);
    const gb = (x: SsrProduct) => {
      const m = /^(\d+)\s*(GB|TB)/i.exec(x.attributes?.Storage ?? "");
      return m ? Number(m[1]) * (m[2]!.toUpperCase() === "TB" ? 1024 : 1) : Infinity;
    };
    return [...mine].sort((a, b) => Number(unlocked(b)) - Number(unlocked(a)) || gb(a) - gb(b))[0]!;
  }

  #sku(pp: BuyPageProps, ref: ProductRef): SsrProduct {
    const mine = this.#family(pp, ref.family);
    if (ref.sku) {
      const sku = ref.sku.toUpperCase();
      const p = mine.find((x) => x.modelCode.toUpperCase() === sku);
      if (p) return p;
      const other = pp.productData.products.find((x) => x.modelCode.toUpperCase() === sku);
      const owner = other && slugOf(other);
      throw owner
        ? new SamsungLookupError("unknown_sku", `SKU ${ref.sku} belongs to ${owner}, not ${ref.family}`, [owner])
        : new SamsungLookupError("unknown_sku", `SKU ${ref.sku} is not in ${ref.family}. Known: ${mine.map((x) => x.modelCode).join(", ")}`, mine.map((x) => x.modelCode));
    }
    return this.#defaultSku(pp, mine);
  }

  async getProduct(ref: ProductRef, opts: { live?: boolean; signal?: AbortSignal } = {}): Promise<ProductOverview> {
    const page = await this.#pageAt(ref, opts.signal);
    const pp = page.value;
    const pd = pp.productData;
    let ecom: Map<string, EcomSku> | undefined;
    let liveAt: number | undefined;
    if (opts.live !== false) {
      const res = await this.#ecom(pp.groupId, opts.signal);
      ecom = new Map(res.value.data.map((d) => [d.sku, d]));
      liveAt = res.fetchedAt;
    }
    const exclusive = new Set(pp.staticData?.relation?.applicableSKUsExclusiveColor ?? []);
    const now = this.#now().getTime();
    const mine = this.#family(pp, ref.family);
    const mineSkus = new Set(mine.map((x) => x.modelCode));
    const all = pd.products.map((p) => ({ p, v: toVariant(p, ecom?.get(p.modelCode), { exclusive, now }) }));
    const variants = all.filter((x) => mineSkus.has(x.p.modelCode)).map((x) => x.v);
    const prices = variants.map((v) => v.price).filter((n): n is number => typeof n === "number");
    const first = this.#defaultSku(pp, mine);
    const selected = this.#sku(pp, ref);
    const axes = optionAxes(pd.relation[0]?.options ?? [], mine);
    // The page's SSR reviews belong to its default SKU; use them only when that SKU is in the requested family.
    const ssrStats = pp.initialReviewsData?.statistics;
    const stats = ssrStats && mineSkus.has(ssrStats.productId ?? pd.defaultModelCode) ? ssrStats : undefined;
    const out: ProductOverview = {
      family: ref.family,
      category: ref.category ?? "smartphones",
      name: first.familyMktName ?? pd.bizProductFamily ?? pp.family,
      groupId: pp.groupId,
      defaultSku: first.modelCode,
      options: axes,
      variants,
      exclusiveColors: [...new Set(variants.filter((v) => v.samsungComExclusive && v.color).map((v) => v.color!))],
      outOfStockOptions: outOfStockOptions(axes, variants),
      priceSource: ecom ? "ecom-data" : "buy-page-ssr",
      url: `${ORIGIN}${first.pagePath.replace(/\/buy\/.*$/, "/buy/")}`,
      // prices come from ecom-data (live, at most liveTtlMs old) or, with live:false, from the cached page: each with its own fetch time
      fetchedAt: new Date(liveAt ?? page.fetchedAt).toISOString(),
    };
    const siblings = new Map<string, { name: string; prices: number[]; unlocked: number[] }>();
    for (const { p, v } of all) {
      const slug = slugOf(p);
      if (!slug || slug === ref.family) continue;
      const e = siblings.get(slug) ?? { name: p.familyMktName ?? slug, prices: [], unlocked: [] };
      if (v.price !== undefined) (e.prices.push(v.price), /-unlocked-/.test(p.pagePath) && e.unlocked.push(v.price));
      siblings.set(slug, e);
    }
    if (siblings.size) {
      out.relatedFamilies = [...siblings].map(([family, e]) => {
        const pool = e.unlocked.length ? e.unlocked : e.prices;
        return { family, name: e.name, ...(pool.length ? { priceFrom: Math.min(...pool) } : {}) };
      });
    }
    if (first.schemaId) out.schemaId = first.schemaId;
    if (prices.length) out.priceRange = { min: Math.min(...prices), max: Math.max(...prices), currency: "USD" };
    const wr = waterResistanceFromFootnotes(this.#footnotes(pp, selected.modelCode));
    if (wr) out.waterResistance = wr;
    if (typeof pp.treatment === "string") out.treatment = pp.treatment;
    if (stats) {
      out.rating = { average: stats.averageRating, count: stats.totalReviewCount };
      if (stats.recommendationPercentage !== undefined) out.rating.recommendPercent = stats.recommendationPercentage;
      if (stats.aiSummary?.summary) out.reviewAiSummary = stats.aiSummary.summary;
    } else if (first.reviews && Number(first.reviews.reviewCount) > 0) {
      out.rating = { average: Number(first.reviews.starRating), count: Number(first.reviews.reviewCount) };
    }
    if (stats && pp.initialReviewsData?.keywordsData) out.reviewKeywords = pp.initialReviewsData.keywordsData;
    if (first.keySummary?.length) out.keySummary = first.keySummary.map((k) => k.desc);
    return out;
  }

  #footnotes(pp: BuyPageProps, sku: string): Footnote[] {
    const text = contentFragmentFor(pp.staticData, sku)?.disclaimer?.description?.plaintext;
    return text ? parseFootnotes(text) : [];
  }

  /** The legal footnotes the buy page prints for this SKU (IP rating, battery, screen-size, offer terms…), optionally filtered by keywords. */
  async getFootnotes(ref: ProductRef, opts: { query?: string; signal?: AbortSignal } = {}): Promise<FootnoteSheet> {
    const { value: pp, fetchedAt } = await this.#pageAt(ref, opts.signal);
    const p = this.#sku(pp, ref);
    const all = this.#footnotes(pp, p.modelCode);
    const out: FootnoteSheet = { sku: p.modelCode, footnotes: matchBy(all, opts.query, (f) => f.text), total: all.length, url: `${ORIGIN}${p.pagePath}`, fetchedAt: new Date(fetchedAt).toISOString() };
    const wr = waterResistanceFromFootnotes(all);
    if (wr) out.waterResistance = wr;
    return out;
  }

  async getSpecs(ref: ProductRef, signal?: AbortSignal): Promise<SpecSheet> {
    let pp: BuyPageProps;
    try {
      pp = await this.#page(ref, signal);
    } catch (e) {
      // TVs, refrigerators, washers… have a product page per SKU (…-sku-<sku>) and no /buy/ page: read the spec table by groupId instead.
      if (ref.sku && e instanceof SamsungLookupError && (e.code === "no_data" || e.code === "unknown_family")) return this.#specsBySku(ref.sku, signal);
      throw e;
    }
    const p = this.#sku(pp, ref);
    // Cached for the page TTL (samsung.com sends cache-control max-age 190-900 s): a hit keeps its real fetch time.
    const specsKey = `specs:${pp.groupId}:${p.modelCode}`;
    const { value: all, fetchedAt } = await this.#doc(specsKey, () => this.api.getSpecs(pp.groupId, p.modelCode), signal, this.#pageTtl);
    // The Specs response covers every region's SKUs of the family (Fold8: 75 vs 31 on the US page). Use the SKU, never a fallback.
    const known = new Set(pp.productData.products.map((x) => x.modelCode));
    const us = all.filter((x) => known.has(x.modelCode));
    const s = us.find((x) => x.modelCode === p.modelCode);
    if (!s) throw new SamsungLookupError("no_data", `No specs returned for ${p.modelCode} (${all.length} SKUs in the response, ${all.length - us.length} non-US ignored)`);
    return specSheet(s, `${ORIGIN}${p.pagePath}`, fetchedAt);
  }

  /** Spec table of a SKU whose product page is not a /buy/ page (TVs, appliances): BuySpaIds gives the groupId, bridge-data the specs. */
  async #specsBySku(sku: string, signal?: AbortSignal): Promise<SpecSheet> {
    const info = await this.buySpa.lookupSku(sku, signal);
    const { value: all, fetchedAt } = await this.#doc(`specs:${info.groupId}:${info.sku}`, () => this.api.getSpecs(info.groupId, info.sku), signal, this.#pageTtl);
    const s = all.find((x) => x.modelCode.toUpperCase() === info.sku.toUpperCase());
    if (!s) throw new SamsungLookupError("no_data", `No specs returned for ${info.sku} in group ${info.groupId}`);
    return specSheet(s, info.url, fetchedAt);
  }

  /** Product-specific Q&A from the landing page's FAQPage JSON-LD (S Pen support, colors, storage options…). `query` keeps matching Q&As. */
  async getFaq(ref: ProductRef, opts: { query?: string; signal?: AbortSignal } = {}): Promise<FaqSheet> {
    const category = ref.category ?? "smartphones";
    const url = endpoints.landingPage(category, ref.family);
    const key = `landing:${category}/${ref.family}`;
    const { value: page, fetchedAt } = await this.#doc(key, async () =>
      mapFetched(await this.api.getLandingPage(category, ref.family), (html) => ({ faq: parseFaqJsonLd(html), listedProducts: parseItemListJsonLd(html) })), opts.signal,
    );
    if (!page.faq.length && !page.listedProducts.length) throw new SamsungLookupError("no_data", `No FAQPage JSON-LD on ${url} (not every family has one; try samsung_get_features for the generic buying FAQ)`);
    return {
      family: ref.family,
      url,
      faq: matchBy(page.faq, opts.query, (f) => `${f.question} ${f.answer}`),
      total: page.faq.length,
      ...(page.listedProducts.length ? { listedProducts: page.listedProducts } : {}),
      fetchedAt: new Date(fetchedAt).toISOString(),
    };
  }

  /** Curated Compare-table facts for a SKU's device (IP rating, S Pen, display, storage/RAM options), from the Compare iframe JSON. */
  async getDeviceFacts(ref: ProductRef, signal?: AbortSignal): Promise<DeviceFacts> {
    const category = ref.category ?? "smartphones";
    const pp = await this.#page(ref, signal);
    const p = this.#sku(pp, ref);
    const key = `compare:${category}`;
    const { value: data, fetchedAt } = await this.#doc<CompareFeatures>(key, () => this.api.getCompareFeatures(category), signal);
    const dev = findCompareDevice(data, p.modelCode, ref.family);
    if (!dev) throw new SamsungLookupError("no_data", `No Compare-table entry for ${p.modelCode} / ${ref.family}`);
    const labels = new Map(data.features.map((f) => [f.id, f.name ?? f.id]));
    return compareFacts(dev, labels, endpoints.compareFeatures(category), new Date(fetchedAt).toISOString());
  }

  /** Trade-in program facts from /us/trade-in/: promo headlines, the 15-day ship-back rule, charge-back terms, FAQ. */
  async getTradeInInfo(signal?: AbortSignal): Promise<TradeInInfo> {
    const load = async () => mapFetched(await this.api.getTradeInPage(), (html, at) => parseTradeInPage(html, endpoints.tradeInPage(), new Date(at).toISOString()));
    return (await this.#doc("trade-in", load, signal)).value;
  }

  /**
   * Look up a named old device (e.g. "iPhone SE") in this SKU's instant and carrier TradeIn price maps.
   * `matches` is empty when ExchangeDevices does not list that name. A carrier quote with listed:false
   * means the device is not in that offer's eligible list: do not assume it gets the offer maximum.
   */
  async getTradeInQuote(ref: ProductRef, opts: OfferOptions & { query: string }): Promise<TradeInQuote> {
    const data = await this.#offerData(ref, opts);
    const { p, res, kept } = data;
    const active = new Set(opts.campaigns ?? []);
    const gates = new Map(kept.map((o) => [o.offer_id, offerGate(o, active)]));
    const shown = kept.filter((o) => opts.includeGated !== false || !gates.get(o.offer_id));
    return tradeInQuote({ sku: p.modelCode, query: opts.query, asOf: data.fetchedAt, offers: shown, gates, brands: res.ExchangeDevices });
  }


  /** Samsung Galaxy Card (samsung.com/us/samsung-card/ + two support answers). Not live data: cached like the trade-in page. */
  async getGalaxyCard(signal?: AbortSignal): Promise<GalaxyCard> {
    const load = async () => {
      const [landing, benefits, apply] = await Promise.all([this.api.getGalaxyCardPage(), this.api.getSupportAnswer(GALAXY_CARD_BENEFITS_ANSWER), this.api.getSupportAnswer(GALAXY_CARD_APPLY_ANSWER)]);
      const fetchedAt = Math.min(landing.fetchedAt, benefits.fetchedAt, apply.fetchedAt);
      const urls = { landing: endpoints.galaxyCardPage(), benefits: endpoints.supportAnswer(GALAXY_CARD_BENEFITS_ANSWER), apply: endpoints.supportAnswer(GALAXY_CARD_APPLY_ANSWER) };
      return { value: parseGalaxyCard({ landing: landing.value, benefits: benefits.value, apply: apply.value }, urls, new Date(fetchedAt).toISOString()), fetchedAt };
    };
    return (await this.#doc("galaxy-card", load, signal)).value;
  }

  /**
   * Samsung Financing terms (samsung.com/us/financing/ + one buy page's payment plans/disclaimers): how to apply at
   * checkout, Affirm pay-over-time APR range vs Pay in 4, the buy-page monthly plans, and the separate TD Bank
   * Samsung Financing account offers (0% APR equal payments, deferred interest). `ref` picks the buy page the plans
   * and disclaimers are read from (default Galaxy S26 Ultra); terms are select-products. Not live data: cached.
   */
  async getFinancing(ref: ProductRef = { family: "galaxy-s26-ultra" }, signal?: AbortSignal): Promise<Financing> {
    const category = ref.category ?? "smartphones";
    const load = async () => {
      const [landing, buy] = await Promise.all([this.api.getFinancingPage(), this.api.getBuyPage(category, ref.family)]);
      const fetchedAt = Math.min(landing.fetchedAt, buy.fetchedAt);
      const urls = { landing: endpoints.financingPage(), buyPage: endpoints.buyPage(category, ref.family) };
      return { value: parseFinancing({ landing: landing.value, buyPage: buy.value }, urls, new Date(fetchedAt).toISOString()), fetchedAt };
    };
    return (await this.#doc(`financing:${category}/${ref.family}`, load, signal)).value;
  }

  /**
   * A purchase policy page as sections: `returns` = Samsung's return policy (Order Help article: return window, restocking fee by
   * product category, damage reporting), `care_plus` = Samsung Care+ (plans, cracked-screen fee, theft/loss deductible, when to buy),
   * `tv_trade_in` = the TV trade-in haul-away and recycling terms (how the old TV is picked up, what to do before).
   * `query` keeps sections whose heading or text has any of its words. Not live data: cached like the trade-in page.
   */
  async getPolicy(topic: PolicyTopic, opts: { query?: string; signal?: AbortSignal } = {}): Promise<PolicyPage> {
    const url = POLICY_URLS[topic]?.();
    if (!url) throw new SamsungLookupError("no_data", `Unknown policy topic '${topic}'. Topics: ${Object.keys(POLICY_URLS).join(", ")}`, Object.keys(POLICY_URLS));
    const { value: page, fetchedAt } = await this.#doc(`policy:${topic}`, async () => mapFetched(await this.api.getPolicyPage(url), (html) => parsePolicySections(html)), opts.signal);
    if (!page.sections.length) throw new SamsungLookupError("no_data", `No policy sections found on ${url}`);
    return {
      topic,
      ...(page.title ? { title: page.title } : {}),
      url,
      fetchedAt: new Date(fetchedAt).toISOString(),
      sections: matchBy(page.sections, opts.query, (x) => `${x.heading} ${x.text}`),
      total: page.sections.length,
    };
  }

  async getFeatures(ref: ProductRef, signal?: AbortSignal): Promise<FeatureSheet> {
    const pp = await this.#page(ref, signal);
    const p = this.#sku(pp, ref);
    const { value: res } = await this.api.getFeatureBenefits(pp.groupId, p.modelCode, signal);
    const it = res.data?.buyingConfiguratorList?.items?.[0];
    const out: FeatureSheet = {
      sku: p.modelCode,
      // keyFeatures in this payload are image cards (copy is baked into the images); use ProductOverview.keySummary for text.
      keyFeatureImages: (it?.keyFeatures ?? []).map((k) => String(k.bgImage ?? "")).filter(Boolean),
      inTheBox: it?.whatIsInTheBox?.terms ?? [],
      faq: (it?.faq ?? []).map((f) => ({ question: f.question, answer: f.answer.plaintext ?? stripHtml(f.answer.html ?? "") })),
    };
    if (it?.whatIsInTheBox?.disclaimer) out.inTheBoxNote = it.whatIsInTheBox.disclaimer;
    return out;
  }

  /** The SKU's offers after the page's rules (F16), shared by getOffers (raw view) and getOfferGuide (curated view). */
  async #offerData(ref: ProductRef, opts: OfferOptions): Promise<OfferData> {
    const pp = await this.#page(ref, opts.signal);
    const p = this.#sku(pp, ref);
    const offersKey = `offers:${pp.groupId}`;
    const offers = await this.#doc(offersKey, () => this.api.getOffers(pp.groupId), opts.signal, this.#pageTtl);
    const res = offers.value;
    const fetchedAt = new Date(offers.fetchedAt).toISOString();
    const ids = new Set(res.Offer.skuOfferIdMapping[p.modelCode] ?? []);
    const now = this.#now().getTime();
    const excluded: OfferSummary["excluded"] = [];
    const kept: Offer[] = [];
    for (const o of res.Offer.offers) {
      if (!ids.has(o.offer_id)) continue;
      const reason = excludeReason(o, now, opts.siteId);
      if (reason) excluded.push({ id: o.offer_id, reason });
      else kept.push(o);
    }
    return { pp, p, res, kept, excluded, now, fetchedAt };
  }

  /**
   * Curated, ranked offers for one SKU (see src/offers.ts): instant discounts, trade-in credit, add-on deals priced from the offer's
   * own bundlePricing, app perks, and gated offers last. Gift SKUs are named from the page's AddOnData catalog (fail-soft: if the
   * catalog cannot be read, names fall back to the offer title and `nameUnknown` is set). `detail:true` also returns the raw view.
   */
  async getOfferGuide(ref: ProductRef, opts: OfferOptions & { detail?: boolean } = {}): Promise<OfferGuide> {
    const data = await this.#offerData(ref, opts);
    const { pp, p, res, kept, excluded, now } = data;
    const active = new Set(opts.campaigns ?? []);
    const addons = await this.#doc(`addons:${pp.groupId}`, () => this.api.getAddOns(pp.groupId), opts.signal).then((d) => d.value, () => undefined);
    opts.signal?.throwIfAborted();
    const gates = new Map(kept.map((o) => [o.offer_id, offerGate(o, active)]));
    const shown = kept.filter((o) => opts.includeGated !== false || !gates.get(o.offer_id));
    const instant = maxInstantTradeIn(kept, gates);
    const guide = buildOfferGuide({
      sku: p.modelCode,
      offers: shown,
      gates,
      titles: new Map(kept.map((o) => [o.offer_id, stripHtml(o.title)])),
      names: skuNames(addons, kept),
      prices: addonPrices(addons),
      now,
      asOf: data.fetchedAt,
      ...(instant !== undefined ? { maxInstantTradeInCredit: instant } : {}),
      carrierCredits: opts.includeGated === false ? [] : carrierCredits(kept, gates, p.modelCode),
      tradeInBrands: (res.ExchangeDevices ?? []).map((b) => b.name),
      excludedCount: excluded.length,
      ...(opts.includeGated === false ? { gatedHidden: kept.length - shown.length } : {}),
    });
    if (opts.detail) guide.details = this.#offerView(data, opts);
    return guide;
  }

  /**
   * Offers for a SKU after the page's own rules (research/FILTERING.md F16): mapped to the SKU, started, not expired, not
   * web-disabled, store/site match. Campaign / carrier / tier / coupon offers are kept but marked `public:false` + `gated`.
   */
  async getOffers(ref: ProductRef, opts: OfferOptions = {}): Promise<OfferSummary> {
    return this.#offerView(await this.#offerData(ref, opts), opts);
  }

  #offerView({ p, res, kept, excluded }: OfferData, opts: OfferOptions): OfferSummary {
    const active = new Set(opts.campaigns ?? []);
    const titles = new Map(kept.map((o) => [o.offer_id, stripHtml(o.title)]));
    const gates = new Map(kept.map((o) => [o.offer_id, offerGate(o, active)]));
    const offers = kept
      .sort((a, b) => b.priority - a.priority)
      .map((o) => {
        const value = o.discount_description?.find((d) => d.value !== undefined && (!d.skus || d.skus.includes(p.modelCode)))?.value;
        const gated = gates.get(o.offer_id);
        const conflicts = [...new Set((o.offer_id_restriction ?? []).map((id) => titles.get(id)).filter((t): t is string => !!t))].slice(0, 6);
        const maxCredit = o.type === "TradeIn" && !gated ? tradeInMax(o) : undefined;
        return {
          id: o.offer_id,
          type: o.type,
          ...(o.comboCategory ? { category: o.comboCategory } : {}),
          title: stripHtml(o.title),
          ...(o.description ? { description: stripHtml(o.description).slice(0, 300) } : {}),
          ...(o.start_date ? { startsAt: o.start_date } : {}),
          validUntil: o.end_date,
          ...(value !== undefined ? { value } : {}),
          ...(o.promotionalSku ? { giftSku: o.promotionalSku } : {}),
          ...(maxCredit !== undefined ? { maxCredit } : {}),
          public: !gated,
          ...(gated ? { gated } : {}),
          showCard: o.showOfferCard === true,
          ...(conflicts.length ? { cannotCombineWith: conflicts } : {}),
        };
      })
      .filter((o) => opts.includeGated !== false || o.public);
    const instant = maxInstantTradeIn(kept, gates);
    return {
      sku: p.modelCode,
      offers,
      excluded,
      ...(instant !== undefined ? { maxInstantTradeInCredit: instant } : {}),
      carrierCredits: opts.includeGated === false ? [] : carrierCredits(kept, gates, p.modelCode),
      tradeInBrands: (res.ExchangeDevices ?? []).map((b) => b.name),
    };
  }

  async getReviews(ref: ProductRef, opts: { page?: number; limit?: number; signal?: AbortSignal } = {}): Promise<ReviewSummary> {
    const pp = await this.#page(ref, opts.signal);
    const p = this.#sku(pp, ref);
    const page = opts.page ?? 1;
    // SSR reviews/statistics are for the page's default SKU only: reuse them just when that is the SKU asked about.
    const ssrAll = pp.initialReviewsData;
    const ssr = ssrAll && (ssrAll.statistics?.productId ?? pp.productData.defaultModelCode) === p.modelCode ? ssrAll : undefined;
    const stats = ssr?.statistics ?? (await this.api.getReviewStatistics(p.modelCode, opts.signal)).value;
    const list = page === 1 && ssr ? ssr.reviewsData : (await this.api.getReviews(stats.productId ?? p.modelCode, { page, limit: opts.limit ?? 8 }, opts.signal)).value;
    const out: ReviewSummary = {
      sku: stats.productId ?? p.modelCode,
      average: stats.averageRating,
      count: stats.totalReviewCount,
      reviews: list.reviews.map((r) => ({
        rating: r.rating,
        title: r.title,
        text: r.text.length > 600 ? `${r.text.slice(0, 600)}…` : r.text,
        date: r.submissionTime,
        ...(r.authorNickname ? { author: r.authorNickname } : {}),
        ...(r.isRecommended !== undefined ? { recommended: r.isRecommended } : {}),
      })),
      hasMore: list.hasMore,
      shownOnSamsungCom: true,
    };
    // The page renders reviews only for a SKU with a stock flag, not pre-order unless enabled, and when reviews are not disabled (F12).
    const flags = pp.staticData?.features ?? {};
    const status = p.stockFlag;
    const hidden = flags.disableReviews === true ? "reviews are disabled on this page" : !status ? "the SKU has no stock status" : status === "P" && flags.enablePreorderReviews !== true ? "pre-order SKU and pre-order reviews are not enabled" : undefined;
    if (hidden) (out.shownOnSamsungCom = false), (out.hiddenReason = `samsung.com does not show reviews: ${hidden}`);
    if (stats.recommendationPercentage !== undefined) out.recommendPercent = stats.recommendationPercentage;
    if (stats.ratingDistribution) out.distribution = Object.fromEntries(stats.ratingDistribution.map((d) => [String(d.RatingValue), d.Count]));
    if (stats.secondaryRatings) out.secondary = stats.secondaryRatings.map((s) => ({ label: s.Label, average: Math.round(s.AverageRating * 100) / 100 }));
    if (stats.aiSummary?.summary) out.aiSummary = stats.aiSummary.summary;
    return out;
  }

  /** Price + every spec row, side by side. `specGroups` narrows rows (e.g. ["Display","Camera","Battery"]). */
  async compare(refs: ProductRef[], opts: { specGroups?: string[]; signal?: AbortSignal } = {}): Promise<Comparison> {
    if (refs.length < 2 || refs.length > 4) throw new Error("compare needs 2 to 4 products");
    // Each product on its own: one unknown slug or SKU costs only its column (null values, a line in `errors`).
    const settled = await Promise.allSettled(
      refs.map(async (ref) => {
        const overview = await this.getProduct(ref, opts.signal ? { signal: opts.signal } : {});
        const sku = ref.sku ?? overview.defaultSku;
        const specs = await this.getSpecs({ ...ref, sku }, opts.signal);
        return { variant: overview.variants.find((v) => v.sku === sku), overview, specs };
      }),
    );
    opts.signal?.throwIfAborted();
    const failed = settled.flatMap((r, index) => (r.status === "rejected" ? [{ index, reason: r.reason as unknown }] : []));
    if (failed.length === refs.length) throw failed[0]!.reason;
    const items = settled.map((r) => (r.status === "fulfilled" ? r.value : undefined));
    const wanted = opts.specGroups?.map((g) => g.toLowerCase());
    const rows: Comparison["rows"] = [];
    const push = (field: string, values: (string | null)[]) => {
      if (values.every((v) => v === null)) return;
      const known = values.filter((v): v is string => v !== null);
      rows.push({ field, values, same: known.length === values.length && new Set(known).size === 1 });
    };
    push("Price (USD)", items.map((i) => (i?.variant?.price !== undefined ? String(i.variant.price) : null)));
    push("List price (USD)", items.map((i) => (i?.variant?.listPrice !== undefined ? String(i.variant.listPrice) : null)));
    push("Rating", items.map((i) => (i?.overview.rating ? `${i.overview.rating.average} (${i.overview.rating.count})` : null)));
    const keys: string[] = [];
    const maps = items.map((i) => {
      const m = new Map<string, string>();
      for (const g of i?.specs.groups ?? []) {
        if (wanted && !wanted.includes(g.group.toLowerCase())) continue;
        for (const s of g.specs) {
          const k = `${g.group} / ${s.name}`;
          if (!keys.includes(k)) keys.push(k);
          m.set(k, s.value);
        }
      }
      return m;
    });
    for (const k of keys) push(k, maps.map((m) => m.get(k) ?? null));
    const out: Comparison = { skus: items.map((i) => i?.specs.sku ?? null), titles: items.map((i) => (i ? (i.variant?.title ?? i.overview.name) : null)), rows };
    if (failed.length) out.errors = failed.map(({ index, reason }) => ({ index, family: refs[index]!.family, ...toToolError(reason) }));
    return out;
  }
}

function toVariant(p: SsrProduct, e: EcomSku | undefined, ctx: { exclusive: Set<string>; now: number }): Variant {
  const v: Variant = { sku: p.modelCode, title: p.productTitle, url: `${ORIGIN}${p.pagePath}` };
  const a = p.attributes ?? {};
  if (a.Color) v.color = a.Color;
  if (a.Storage) v.storage = a.Storage;
  const carrier = a.Carrier ?? a.Connectivity; // axis is named "Connectivity" on newer pages
  if (carrier) v.carrier = carrier;
  const price = e?.pricing.current_price ?? p.currentPrice;
  const list = e?.pricing.msrp_price ?? p.msrpPrice;
  if (price !== undefined) v.price = price;
  if (list !== undefined && list !== price) {
    v.listPrice = list;
    if (price !== undefined && list > price) v.savings = Math.round((list - price) * 100) / 100;
  }
  if (e?.pricing.monthly_price !== undefined) v.monthlyPrice = e.pricing.monthly_price;
  if (e?.pricing.installment_term) v.installmentTerm = e.pricing.installment_term;
  // Availability, exactly as the page computes it (F2-F4): ecom_flag=false forces "N" and no store pickup; a tile is selectable
  // iff status !== "N" || online_to_offline; otherwise it is shown disabled as "Out of Stock" (not removed).
  const ecomFlag = e ? e.catalog.ecom_flag : p.ecomFlag;
  let status = e?.inventory.status ?? p.stockFlag;
  let o2o = e ? e.catalog.online_to_offline === true : p.online_to_offline === true;
  if (ecomFlag === false) (status = "N"), (o2o = false);
  if (status) {
    v.stockStatus = status;
    v.inStock = status === "Y";
    v.selectable = status !== "N" || o2o;
    v.availability = status === "Y" ? "In stock" : status === "P" ? "Pre-order / limited" : o2o ? "Out of stock online (in-store pickup)" : "Out of Stock";
  }
  const max = e?.catalog.max_purchasable_limit ?? p.max_purchasable_limit;
  if (max !== undefined) v.maxPurchasable = max;
  if (ctx.exclusive.has(p.modelCode)) v.samsungComExclusive = true;
  const delivery = e?.inventory.edd_custom_stock_message ?? p.deliveryDate;
  if (delivery) v.delivery = delivery.trim();
  if (p.uiFlag) {
    // Badge window: shown only while start <= now <= end (F10).
    const start = parseSamsungTime(p.uiFlagStartDate);
    const end = parseSamsungTime(p.uiFlagEndDate);
    if ((start === undefined || ctx.now >= start) && (end === undefined || ctx.now <= end)) {
      v.badge = p.uiFlag;
      if (p.uiFlagEndDate) v.badgeEnds = p.uiFlagEndDate;
    }
  }
  return v;
}

/** Option values (Storage/Color/Carrier) that no selectable variant carries: samsung.com shows these tiles as "Out of Stock". */
function outOfStockOptions(axes: Record<string, string[]>, variants: Variant[]): string[] {
  const field = { Storage: "storage", Color: "color", Carrier: "carrier", Connectivity: "carrier" } as const;
  const out: string[] = [];
  for (const [axis, values] of Object.entries(axes)) {
    const f = field[axis as keyof typeof field];
    if (!f) continue;
    for (const val of values) {
      const vs = variants.filter((v) => v[f] === val);
      if (vs.length && vs.every((v) => v.selectable === false)) out.push(val);
    }
  }
  return out;
}

function excludeReason(o: Offer, now: number, siteId?: string | number): string | undefined {
  if (o.start_date && now < Date.parse(o.start_date)) return `not started (starts ${o.start_date})`;
  if (!(Date.parse(o.end_date) > now)) return `expired (${o.end_date})`;
  if (o.disableOnWeb) return "disabled on web";
  if (o.multistores && !o.multistores.includes("us")) return "not offered in the public US store";
  if (siteId !== undefined) {
    const site = String(siteId);
    if (o.applicable_sites?.length && !o.applicable_sites.map(String).includes(site)) return `not applicable to site ${site}`;
    if (o.exclude_sites?.map(String).includes(site)) return `excluded for site ${site}`;
  }
  return undefined;
}

const ids = (v: string | string[] | undefined): string[] => (Array.isArray(v) ? v : (v ?? "").split(",")).map((x) => x.trim()).filter(Boolean);

/**
 * Why an offer is not a public price. The page gates on campaign ids (`_y`); for audience tags it only filters tiers listed in
 * `features.rewardTiers` (null in the US today). We are more conservative than the page: any trigger tag / tier is reported as a gate.
 */
function offerGate(o: Offer, activeCampaigns: Set<string>): OfferGate | undefined {
  const gate: OfferGate = {};
  const camps = ids(o.campaignId);
  if (camps.length && !camps.includes("publicPreorder") && !camps.some((c) => activeCampaigns.has(c))) gate.campaign = camps;
  if (o.trigger_tags?.length) gate.carrierPlan = o.trigger_tags;
  if (o.customer_tiers?.length) gate.customerTier = o.customer_tiers;
  if (o.coupon_code_triggered === true && !camps.length) gate.couponCode = true; // with campaign ids, the campaign is the gate
  return Object.keys(gate).length ? gate : undefined;
}

/** Keep items matching `query` (whole-phrase hit first, then whole-word keyword hits of 3+ letters); no query = all. */
function matchBy<T>(items: T[], query: string | undefined, text: (t: T) => string): T[] {
  const q = (query ?? "").toLowerCase().trim();
  const words = q.split(/[^a-z0-9+.]+/).filter((w) => w.length >= 3);
  if (!q) return items;
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return items
    .map((it) => {
      const t = text(it).toLowerCase();
      const n = (t.includes(q) ? 100 : 0) + words.filter((w) => new RegExp(`(^|[^a-z0-9])${esc(w)}($|[^a-z0-9])`).test(t)).length;
      return { it, n };
    })
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.it);
}

/**
 * Option axes of the relation tree. On a shared page the tree starts with a Device axis (S26 / S26+ / S26 FE): keep only the
 * subtree of the requested family's device and drop the Device axis. Values with no SKU stay (samsung.com shows them as Out of Stock).
 */
function optionAxes(options: RelationOption[], mine: SsrProduct[]): Record<string, string[]> {
  const devices = new Set(mine.map((p) => p.attributes?.Device?.trim()).filter(Boolean));
  const axes: Record<string, string[]> = {};
  const walk = (opts: RelationOption[]) => {
    for (const o of opts) {
      if (o.option === "Device") {
        if (devices.has(o.item.trim()) && o.options) walk(o.options);
        continue;
      }
      const list = (axes[o.option] ??= []);
      if (!list.includes(o.item)) list.push(o.item);
      if (o.options) walk(o.options);
    }
  };
  walk(options);
  return axes;
}

const mapFetched = <A, B>(f: Fetched<A>, map: (value: A, fetchedAt: number) => B): Fetched<B> => ({ value: map(f.value, f.fetchedAt), fetchedAt: f.fetchedAt });

const isLookup = (e: unknown) => e instanceof SamsungLookupError;

/** The family slug a SKU's own buy URL carries: /us/<category>/<family>/buy/... */
const slugOf = (p: SsrProduct): string | undefined => p.pagePath?.split("/")[3];

export { stripHtml };

/** One SKU's spec table as a SpecSheet (storage/RAM lifted out of the memory group when present). */
function specSheet(s: { modelCode: string; specHighlights?: { name?: string; desc?: string; value: string }[]; fullSpecs: { groupName: string; specList: { name: string; value: string }[] }[] }, url: string, fetchedAt: number): SpecSheet {
  const groups = s.fullSpecs.map((g) => ({ group: g.groupName, specs: g.specList.map((x) => ({ name: x.name, value: x.value })) }));
  const out: SpecSheet = {
    sku: s.modelCode,
    highlights: (s.specHighlights ?? []).map((h) => ({ name: h.name ?? h.desc ?? "", value: h.value })),
    groups,
    url,
    fetchedAt: new Date(fetchedAt).toISOString(),
  };
    const mem = groups.find((g) => /storage\/memory|memory/i.test(g.group))?.specs ?? [];
    const size = (re: RegExp) => {
      const r = mem.find((x) => re.test(x.name));
      if (!r) return undefined;
      const unit = /\((GB|TB)\)/i.exec(r.name)?.[1]?.toUpperCase();
      return unit ? `${r.value}${unit}` : r.value;
    };
    const storage = size(/^storage\b(?!.*available)/i);
    const ram = size(/^(memory|ram)(?![a-z])/i);
    if (storage) out.storage = storage;
    if (ram) out.ram = ram;
  return out;
}

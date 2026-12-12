/**
 * Cached B2C bidirectional index over `bridge-data?data_type=BuySpaIds` (~3.6 MB).
 *
 * Samsung's buy-spa hierarchy has three levels:
 *   - `groupId` (BuySpaId): one /buy/ page bundle. Some groups host a single model (S26 Ultra, Z Fold8, Z Flip8);
 *     others host multiple sibling models on one shared page (e.g. S26 + S26+ + S26 FE share one groupId).
 *   - `family`: one model slug (e.g. `galaxy-s26-plus`), identifying a single model within a group.
 *   - `sku` (modelCode): one concrete variant (model + storage + color + carrier, e.g. `SM-S948UZVEXAA`).
 *
 * Uses TtlCache (singleflight) so concurrent lookups share one fetch, and can be shared across SamsungService instances
 * just like `Catalog`. When an RFC 9111 HTTP cache is configured on the API client, BuySpaIds is also cached on disk/memory.
 */
import type { SamsungUsApi } from "./api/client.ts";
import { ORIGIN } from "./api/endpoints.ts";
import type { BuySpaIdEntry } from "./api/types.ts";
import { TtlCache } from "./core/ttl-cache.ts";
import { SamsungLookupError } from "./core/errors.ts";
import type { GroupInfo, SkuInfo } from "./views.ts";

export type BuySpaCatalogOptions = {
  /** In-memory TTL for the parsed index. Default 6 h (matches Catalog). */
  ttlMs?: number;
  now?: () => number;
};

type IndexedGroup = {
  groupId: string;
  category?: string;
  baseFamily?: string;
  families: string[];
  sharedBuyPage: boolean;
  buyUrl?: string;
  taxonomyPath?: string;
  eol: boolean;
  skus: string[];
};

type IndexedSku = {
  sku: string;
  groupId: string;
  category?: string;
  family?: string;
  productSlug?: string;
  url: string;
  buyUrl?: string;
  taxonomyPath?: string;
  eol: boolean;
};

type BuiltIndex = {
  fetchedAt: number;
  bySku: Map<string, IndexedSku>;
  byGroup: Map<string, IndexedGroup>;
};

const STORAGE_OR_CARRIER_RE = /-(?:\d+(?:gb|tb)|unlocked|at-t|verizon|t-mobile|us-cellular|xfinity|spectrum|boost|google-fi|cricket|metro)\b.*$/i;

function parsePathMeta(buySpaBaseUrl: string | null | undefined, buySpaUrl: string): { category?: string; baseFamily?: string; family?: string; productSlug?: string } {
  const source = buySpaBaseUrl || buySpaUrl;
  const parts = source.split("/").filter(Boolean);
  let i = 0;
  if (parts[i] === "us") i++;
  const category = parts[i];
  const baseFamily = parts[i + 1] && parts[i + 1] !== "buy" ? parts[i + 1] : undefined;

  const urlParts = buySpaUrl.split("/").filter(Boolean);
  const last = urlParts.at(-1);
  let productSlug: string | undefined;
  if (last && last !== "buy") {
    const stripped = last.replace(/-sku-[a-z0-9-]+$/i, "");
    if (stripped && stripped !== last) productSlug = stripped;
  }

  // On shared buy pages (e.g. S26 / S26+ / S26 FE under one groupId), buySpaBaseUrl names only one slug
  // while each SKU's productSlug starts with its own model family.
  let family = baseFamily;
  if (productSlug && (!baseFamily || (productSlug !== baseFamily && !productSlug.startsWith(`${baseFamily}-`)))) {
    const inferred = productSlug.replace(STORAGE_OR_CARRIER_RE, "");
    if (inferred && inferred !== productSlug && /^[a-z0-9][a-z0-9-]*$/.test(inferred)) family = inferred;
  }

  return {
    ...(category ? { category } : {}),
    ...(baseFamily ? { baseFamily } : {}),
    ...(family ? { family } : {}),
    ...(productSlug ? { productSlug } : {}),
  };
}

function toAbsUrl(path: string): string {
  return path.startsWith("http") ? path : `${ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

function buildIndex(entries: BuySpaIdEntry[], fetchedAt: number): BuiltIndex {
  const bySku = new Map<string, IndexedSku>();
  const groupSets = new Map<string, { meta: Omit<IndexedGroup, "skus" | "families" | "sharedBuyPage">; families: Set<string>; skus: Set<string> }>();

  for (const e of entries) {
    // Consumer shopping agent: keep B2C entries only.
    if ((e.domain ?? "B2C").toUpperCase() !== "B2C") continue;
    const groupId = String(e.BuySpaId ?? "").trim();
    const sku = String(e.modelCode ?? "").trim().toUpperCase();
    if (!groupId || !sku) continue;

    const { category, baseFamily, family, productSlug } = parsePathMeta(e.buySpaBaseUrl, e.buySpaUrl);
    const url = toAbsUrl(e.buySpaUrl);
    const buyUrl = e.buySpaBaseUrl ? toAbsUrl(e.buySpaBaseUrl) : undefined;
    const eol = e.eol_flag === "Y";

    let grp = groupSets.get(groupId);
    if (!grp) {
      grp = {
        meta: {
          groupId,
          ...(category ? { category } : {}),
          ...(baseFamily ? { baseFamily } : {}),
          ...(buyUrl ? { buyUrl } : {}),
          ...(e.taxonomy_path ? { taxonomyPath: e.taxonomy_path } : {}),
          eol,
        },
        families: new Set(),
        skus: new Set(),
      };
      groupSets.set(groupId, grp);
    } else {
      if (!grp.meta.buyUrl && buyUrl) grp.meta.buyUrl = buyUrl;
      if (!grp.meta.category && category) grp.meta.category = category;
      if (!grp.meta.baseFamily && baseFamily) grp.meta.baseFamily = baseFamily;
      if (!grp.meta.taxonomyPath && e.taxonomy_path) grp.meta.taxonomyPath = e.taxonomy_path;
      if (!eol) grp.meta.eol = false;
    }

    if (family) grp.families.add(family);
    grp.skus.add(sku);
    for (const fsku of e.familySkus ?? []) {
      const norm = String(fsku ?? "").trim().toUpperCase();
      if (norm) grp.skus.add(norm);
    }

    if (!bySku.has(sku)) {
      bySku.set(sku, {
        sku,
        groupId,
        ...(category ? { category } : {}),
        ...(family ? { family } : {}),
        ...(productSlug ? { productSlug } : {}),
        url,
        ...(buyUrl ? { buyUrl } : {}),
        ...(e.taxonomy_path ? { taxonomyPath: e.taxonomy_path } : {}),
        eol,
      });
    }
  }

  // Finalize groups and backfill SKUs that appeared only in familySkus (not as top-level modelCode rows).
  const byGroup = new Map<string, IndexedGroup>();
  for (const [groupId, g] of groupSets) {
    const skus = [...g.skus].sort();
    const families = [...g.families].sort();
    const group: IndexedGroup = { ...g.meta, families, sharedBuyPage: families.length > 1, skus };
    byGroup.set(groupId, group);
    for (const s of skus) {
      if (!bySku.has(s)) {
        bySku.set(s, {
          sku: s,
          groupId,
          ...(group.category ? { category: group.category } : {}),
          ...(group.baseFamily ? { family: group.baseFamily } : {}),
          url: group.buyUrl ?? ORIGIN,
          ...(group.buyUrl ? { buyUrl: group.buyUrl } : {}),
          ...(group.taxonomyPath ? { taxonomyPath: group.taxonomyPath } : {}),
          eol: group.eol,
        });
      }
    }
  }
  return { fetchedAt, bySku, byGroup };
}

export class BuySpaCatalog {
  readonly api: SamsungUsApi;
  readonly ttlMs: number;
  readonly #cache: TtlCache;

  constructor(api: SamsungUsApi, opts: BuySpaCatalogOptions = {}) {
    this.api = api;
    this.ttlMs = opts.ttlMs ?? 6 * 3600_000;
    this.#cache = new TtlCache(opts.now ?? (() => Date.now()));
  }

  async #index(signal?: AbortSignal): Promise<BuiltIndex> {
    const { hit, value } = this.#cache.get("buyspa-ids", this.ttlMs, async () => {
      const { value: entries, fetchedAt } = await this.api.getBuySpaIds();
      return buildIndex(entries, fetchedAt);
    }, undefined, signal);
    this.api.observe?.({ type: "cache", layer: "buyspa", key: "buyspa-ids", hit });
    return value;
  }

  /** Given only a SKU (modelCode), return its product identity, BuySpaId (== groupId), sibling families on the same group, and all group SKUs. */
  async lookupSku(sku: string, signal?: AbortSignal): Promise<SkuInfo> {
    const norm = sku.trim().toUpperCase();
    if (!norm) throw new SamsungLookupError("no_data", "SKU must not be empty");
    const idx = await this.#index(signal);
    const hit = idx.bySku.get(norm);
    if (!hit) throw new SamsungLookupError("no_data", `Unknown B2C SKU '${norm}' in BuySpaIds`);
    const group = idx.byGroup.get(hit.groupId);
    const familySkus = group?.skus ?? [hit.sku];
    const groupFamilies = group?.families ?? (hit.family ? [hit.family] : []);
    return {
      sku: hit.sku,
      groupId: hit.groupId,
      ...(hit.category ? { category: hit.category } : {}),
      ...(hit.family ? { family: hit.family } : {}),
      groupFamilies,
      sharedBuyPage: group?.sharedBuyPage ?? false,
      ...(hit.productSlug ? { productSlug: hit.productSlug } : {}),
      url: hit.url,
      ...(hit.buyUrl ? { buyUrl: hit.buyUrl } : {}),
      ...(hit.taxonomyPath ? { taxonomyPath: hit.taxonomyPath } : {}),
      eol: hit.eol,
      skuCount: familySkus.length,
      familySkus,
      fetchedAt: new Date(idx.fetchedAt).toISOString(),
    };
  }

  /** Given a BuySpaId (== groupId), return the group's model families (which may be >1 on a shared buy page) and every SKU belonging to it. */
  async getGroup(groupId: string, signal?: AbortSignal): Promise<GroupInfo> {
    const norm = String(groupId).trim();
    if (!norm) throw new SamsungLookupError("no_data", "groupId must not be empty");
    const idx = await this.#index(signal);
    const group = idx.byGroup.get(norm);
    if (!group) throw new SamsungLookupError("no_data", `Unknown B2C groupId '${norm}' in BuySpaIds`);
    return {
      groupId: group.groupId,
      ...(group.category ? { category: group.category } : {}),
      ...(group.baseFamily ? { baseFamily: group.baseFamily } : {}),
      families: group.families,
      sharedBuyPage: group.sharedBuyPage,
      ...(group.buyUrl ? { buyUrl: group.buyUrl } : {}),
      ...(group.taxonomyPath ? { taxonomyPath: group.taxonomyPath } : {}),
      eol: group.eol,
      skuCount: group.skus.length,
      skus: group.skus,
      fetchedAt: new Date(idx.fetchedAt).toISOString(),
    };
  }
}

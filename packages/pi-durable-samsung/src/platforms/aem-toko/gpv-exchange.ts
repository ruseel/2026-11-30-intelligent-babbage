/**
 * GPV trade-in exchange API (`gpvStoreDomain`, p1.ecom.samsung.com): the read-only list of devices Samsung takes in trade
 * for one SKU, with the API's own field names. The POST endpoints on this API (create-exchange, check-imei) are never built here.
 *
 * Two shapes of `discount_range` are served: JP's condition tiers {recycle, fair, good, upto} (upto = the maximum, equal to
 * `estimated_discount.total`) and the UK's {min, max} (max = the maximum, equal to `estimated_discount.total`; min is the
 * floor). The UK's `estimated_discount.exchange_discount` is {min, max} too, where JP's is a single amount. `parseSkuDevices`
 * keeps both shapes; each market reads the fields its store serves.
 */
import { SamsungApiError, type SamsungHttpClient } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import type { Fetched } from "../../core/ttl-cache.ts";
import type { AemTokoSite, GpvTradeInSupport } from "./site.ts";

/** A site whose trade-in support is the GPV price map: only these sites can serve sku-devices. */
export type GpvSite = AemTokoSite & { tradeIn: GpvTradeInSupport };
/** Narrow a site to a GPV trade-in site; a `none` site has no sku-devices list to read. */
export function isGpvSite(site: AemTokoSite): site is GpvSite {
  return site.tradeIn.kind === "gpv";
}

export type GpvAmount = { amount: number; currency: string };

/** One device in the trade-in price map. JP `discount_range` is the credit by condition: `upto` (the maximum, equal to `estimated_discount.total`), then good, fair and recycle. The UK serves `min` (the floor) and `max` (the maximum, equal to `estimated_discount.total`) instead. */
export type GpvSkuDevice = {
  id: string;
  category: string;
  brand: string;
  name: string;
  memory: string;
  model: string;
  estimated_discount: { exchange_value: GpvAmount; exchange_discount: GpvAmount | { min: GpvAmount; max: GpvAmount }; total: GpvAmount };
  discount_range: { recycle?: GpvAmount; fair?: GpvAmount; good?: GpvAmount; upto?: GpvAmount; min?: GpvAmount; max?: GpvAmount };
  tenant_id: string;
};

export const skuDevicesBase = (tradeIn: GpvTradeInSupport, siteCode: string) =>
  `${tradeIn.origin}/v1/exchange/api/${tradeIn.country}/trade-in/sku-devices/${siteCode}`;

/**
 * The sku-devices URL for `sku` on a GPV trade-in site. A `none` site has no such URL: the switch is exhaustive, so
 * adding a TradeInSupport kind without handling it here is a compile error, and the `none` arm reports the checked
 * reason instead of a bare 404.
 */
export function skuDevicesUrl(site: AemTokoSite, sku: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(sku)) throw new SamsungLookupError("unknown_sku", `Invalid SKU: ${sku}`);
  const tradeIn = site.tradeIn;
  switch (tradeIn.kind) {
    case "gpv":
      return `${skuDevicesBase(tradeIn, site.siteCode)}/${sku}`;
    case "none":
      throw new SamsungLookupError("no_data", `${site.siteCode} has no GPV trade-in exchange: ${tradeIn.reason}`);
    default: {
      // Exhaustive: adding a TradeInSupport kind without handling it here is a compile error.
      const _exhaustive: never = tradeIn;
      throw new Error(`Unhandled TradeInSupport kind: ${JSON.stringify(_exhaustive)}`);
    }
  }
}

/**
 * Devices accepted in trade toward `sku`, with their credit. A 404 is an answer, not an outage: TradeInDeviceNotFound for a
 * SKU without a price map, StorePromoDetailsNotFound for a country/store pair without one. Both become `no_data`.
 */
/**
 * Devices accepted in trade toward `sku` on a GPV trade-in site. The parameter type is `GpvSite`, so a caller must
 * narrow the site first (see `isGpvSite`): a `none` site cannot reach this call at compile time.
 */
export async function getSkuDevices(http: SamsungHttpClient, site: GpvSite, sku: string, signal?: AbortSignal): Promise<Fetched<GpvSkuDevice[]>> {
  const url = skuDevicesUrl(site, sku);
  try {
    const { value, fetchedAt } = await http.json<unknown>(url, signal);
    return { value: parseSkuDevices(value, url), fetchedAt };
  } catch (e) {
    if (e instanceof SamsungApiError && e.status === 404)
      throw new SamsungLookupError("no_data", `No trade-in device list for ${sku} at store ${site.siteCode} (HTTP 404). Only Samsung.com SKUs have one; carrier SKUs are traded in through the carrier.`);
    throw e;
  }
}

/** A body that is not a list is an upstream fault (SamsungApiError); entries without an id, a name or the credit amounts are dropped. */
export function parseSkuDevices(body: unknown, url = ""): GpvSkuDevice[] {
  if (!Array.isArray(body)) throw new SamsungApiError(`sku-devices answered ${body === null ? "null" : typeof body}, not a device list`, url);
  return body.filter(isDevice);
}

const amount = (a: unknown) => typeof (a as GpvAmount | undefined)?.amount === "number";
function isDevice(d: unknown): d is GpvSkuDevice {
  const x = d as Partial<GpvSkuDevice> | null;
  const r = x?.discount_range;
  // JP: all four condition tiers; UK: min and max only. Either shape counts; anything else is dropped.
  const jp = !!r && amount(r.upto) && amount(r.good) && amount(r.fair) && amount(r.recycle);
  const uk = !!r && amount(r.min) && amount(r.max);
  return typeof x?.id === "string" && typeof x.name === "string" && amount(x.estimated_discount?.total) && (jp || uk);
}

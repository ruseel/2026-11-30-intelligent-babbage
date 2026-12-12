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
import type { AemTokoSite } from "./site.ts";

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

export const skuDevicesBase = (exchange: NonNullable<AemTokoSite["exchange"]>, siteCode: string) =>
  `${exchange.origin}/v1/exchange/api/${exchange.country}/trade-in/sku-devices/${siteCode}`;

export function skuDevicesUrl(site: AemTokoSite, sku: string): string {
  if (!site.exchange) throw new SamsungLookupError("no_data", `${site.siteCode} has no GPV trade-in exchange`);
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(sku)) throw new SamsungLookupError("unknown_sku", `Invalid SKU: ${sku}`);
  return `${skuDevicesBase(site.exchange, site.siteCode)}/${sku}`;
}

/**
 * Devices accepted in trade toward `sku`, with their credit. A 404 is an answer, not an outage: TradeInDeviceNotFound for a
 * SKU without a price map, StorePromoDetailsNotFound for a country/store pair without one. Both become `no_data`.
 */
export async function getSkuDevices(http: SamsungHttpClient, site: AemTokoSite, sku: string, signal?: AbortSignal): Promise<Fetched<GpvSkuDevice[]>> {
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

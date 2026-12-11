/**
 * GPV trade-in exchange API (`gpvStoreDomain`, p1.ecom.samsung.com): the read-only list of devices Samsung takes in trade
 * for one SKU, with the API's own field names. The POST endpoints on this API (create-exchange, check-imei) are never built here.
 */
import { SamsungApiError, type SamsungHttpClient } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import type { Fetched } from "../../core/ttl-cache.ts";
import type { AemTokoSite } from "./site.ts";

export type GpvAmount = { amount: number; currency: string };

/** One device in the trade-in price map. `discount_range` is the credit by condition: `upto` (the maximum, equal to `estimated_discount.total`), then good, fair and recycle. */
export type GpvSkuDevice = {
  id: string;
  category: string;
  brand: string;
  name: string;
  memory: string;
  model: string;
  estimated_discount: { exchange_value: GpvAmount; exchange_discount: GpvAmount; total: GpvAmount };
  discount_range: { recycle: GpvAmount; fair: GpvAmount; good: GpvAmount; upto: GpvAmount };
  tenant_id: string;
};

export const skuDevicesBase = (exchange: NonNullable<AemTokoSite["exchange"]>, siteCode: string) =>
  `${exchange.origin}/v1/exchange/api/${exchange.country}/trade-in/sku-devices/${siteCode}`;

export function skuDevicesUrl(site: AemTokoSite, sku: string): string {
  if (!site.exchange) throw new SamsungLookupError("no_data", `${site.siteCode} has no GPV trade-in exchange`);
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(sku)) throw new Error(`Invalid SKU: ${sku}`);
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
    return { value: parseSkuDevices(value), fetchedAt };
  } catch (e) {
    if (e instanceof SamsungApiError && e.status === 404) throw new SamsungLookupError("no_data", `No trade-in device list for ${sku} at store ${site.siteCode} (HTTP 404)`);
    throw e;
  }
}

export function parseSkuDevices(body: unknown): GpvSkuDevice[] {
  if (!Array.isArray(body)) throw new Error(`sku-devices answered ${typeof body}, not a device list`);
  for (const d of body) if (typeof d?.id !== "string" || typeof d?.estimated_discount?.total?.amount !== "number") throw new Error("sku-devices entry without id or estimated_discount.total");
  return body as GpvSkuDevice[];
}

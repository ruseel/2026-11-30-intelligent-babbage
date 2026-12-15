/** Read-only `/v1/exchange/` integration. No create-exchange or check-imei POST endpoints. */
import { compile, num, obj, str, type Schema, type Static } from "@earendil-works/pi-schema";
import { SamsungApiError, type SamsungHttpClient } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import type { Fetched } from "../../core/ttl-cache.ts";
import { queryTokens } from "./families.ts";
import type { AemTokoSite, ExchangeTradeInSupport } from "./site.ts";

export type ExchangeSite = AemTokoSite & { tradeIn: ExchangeTradeInSupport };
export function isExchangeSite(site: AemTokoSite): site is ExchangeSite {
  return site.tradeIn.kind === "exchange-api";
}

export const exchangeAmountSchema = obj({ amount: num(), currency: str() });
export type ExchangeAmount = Static<typeof exchangeAmountSchema>;
const amountRange = obj({ min: exchangeAmountSchema, max: exchangeAmountSchema });
const conditionRange = obj({ recycle: exchangeAmountSchema, fair: exchangeAmountSchema, good: exchangeAmountSchema, upto: exchangeAmountSchema }, { open: true });

function deviceSchema<R, D>(range: Schema<R>, discount: Schema<D>) {
  return obj({
    id: str(), category: str(), brand: str(), name: str(), memory: str(), model: str(),
    estimated_discount: obj({ exchange_value: exchangeAmountSchema, exchange_discount: discount, total: exchangeAmountSchema }, { open: true }),
    discount_range: range,
    tenant_id: str(),
  }, { open: true });
}

/** JP: four condition tiers and a single exchange discount. */
export const conditionExchangeDeviceSchema = deviceSchema(conditionRange, exchangeAmountSchema);
/** UK: both the condition credit and exchange discount are min/max ranges. */
export const rangeExchangeDeviceSchema = deviceSchema(amountRange, amountRange);
/** BE/NL: min/max condition credit, but a single exchange discount. */
export const fixedExchangeDeviceSchema = deviceSchema(amountRange, exchangeAmountSchema);
export type ConditionExchangeDevice = Static<typeof conditionExchangeDeviceSchema>;
export type RangeExchangeDevice = Static<typeof rangeExchangeDeviceSchema>;
export type FixedExchangeDevice = Static<typeof fixedExchangeDeviceSchema>;
export type ExchangeSkuDevice = ConditionExchangeDevice | RangeExchangeDevice | FixedExchangeDevice;

export type ExchangeDevices<T extends ExchangeSkuDevice> = {
  siteCode: string;
  sku: string;
  /** When the exchange API answered (ISO), preserved on cache hits. */
  fetchedAt: string;
  total: number;
  matched: number;
  brands: string[];
  /** Best name match first, or highest credit first without a query; at most `limit`. */
  devices: T[];
};
export type ExchangeQuery = { query?: string; limit?: number; signal?: AbortSignal };

export const skuDevicesBase = (tradeIn: ExchangeTradeInSupport, siteCode: string) =>
  `${tradeIn.origin}/v1/exchange/api/${tradeIn.country}/trade-in/sku-devices/${siteCode}`;

export function skuDevicesUrl(site: AemTokoSite, sku: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(sku)) throw new SamsungLookupError("unknown_sku", `Invalid SKU: ${sku}`);
  const tradeIn = site.tradeIn;
  switch (tradeIn.kind) {
    case "exchange-api":
      return `${skuDevicesBase(tradeIn, site.siteCode)}/${sku}`;
    case "none":
      throw new SamsungLookupError("no_data", `${site.siteCode} has no ExchangeAPI trade-in exchange: ${tradeIn.reason}`);
    default: {
      const _exhaustive: never = tradeIn;
      throw new Error(`Unhandled TradeInSupport kind: ${JSON.stringify(_exhaustive)}`);
    }
  }
}

/** A non-list body is an upstream fault; malformed or wrong-shape entries are dropped. */
export function parseSkuDevices<T>(body: unknown, isDevice: (value: unknown) => value is T, url = ""): T[] {
  if (!Array.isArray(body)) throw new SamsungApiError(`sku-devices answered ${body === null ? "null" : typeof body}, not a device list`, url);
  return body.filter(isDevice);
}

type ExchangeOptions<T extends ExchangeSkuDevice> = {
  http: SamsungHttpClient;
  site: ExchangeSite;
  deviceSchema: Schema<T>;
  aliases: Readonly<Record<string, string>>;
  /** Use the owner's live cache so its TTL, singleflight and cancellation rules stay shared. */
  cached: (key: string, load: () => Promise<Fetched<T[]>>, signal?: AbortSignal) => Promise<Fetched<T[]>>;
};

/** Country services compose this client with their response schema and query aliases. */
export class ExchangeAPI<T extends ExchangeSkuDevice> {
  readonly #options: ExchangeOptions<T>;
  readonly #isDevice: (value: unknown) => value is T;

  constructor(options: ExchangeOptions<T>) {
    this.#options = options;
    this.#isDevice = compile(options.deviceSchema).check;
  }

  /** A 404 means no price map, not an outage; all other upstream failures propagate. */
  async getSkuDevices(sku: string, signal?: AbortSignal): Promise<Fetched<T[]>> {
    const { http, site } = this.#options;
    const url = skuDevicesUrl(site, sku);
    try {
      const { value, fetchedAt } = await http.json<unknown>(url, signal);
      return { value: parseSkuDevices(value, this.#isDevice, url), fetchedAt };
    } catch (e) {
      if (e instanceof SamsungApiError && e.status === 404)
        throw new SamsungLookupError("no_data", `No trade-in device list for ${sku} at store ${site.siteCode} (HTTP 404). Only Samsung.com SKUs have one; carrier SKUs are traded in through the carrier.`);
      throw e;
    }
  }

  async getTradeInDevices(sku: string, opts: ExchangeQuery = {}): Promise<ExchangeDevices<T>> {
    const code = sku.trim().toUpperCase();
    const { value: all, fetchedAt } = await this.#options.cached(`sku-devices:${code}`, () => this.getSkuDevices(code), opts.signal);
    const tokens = opts.query ? queryTokens(opts.query, this.#options.aliases) : [];
    if (opts.query && !tokens.length) throw new SamsungLookupError("no_data", `Query "${opts.query}" has no device words`);
    const compact = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const matches = tokens.length
      ? all.filter((d) => tokens.every((t) => compact(`${d.brand} ${d.name} ${d.memory}`).includes(t))).sort((a, b) => extraLength(a) - extraLength(b) || b.estimated_discount.total.amount - a.estimated_discount.total.amount)
      : [...all].sort((a, b) => b.estimated_discount.total.amount - a.estimated_discount.total.amount);
    return {
      siteCode: this.#options.site.siteCode,
      sku: code,
      fetchedAt: new Date(fetchedAt).toISOString(),
      total: all.length,
      matched: matches.length,
      brands: [...new Set(all.map((d) => d.brand))],
      devices: matches.slice(0, opts.limit ?? 20),
    };
  }
}

/** Ignore storage size so 1TB and 256GB variants of one model tie. */
const extraLength = (d: ExchangeSkuDevice) => d.name.replace(d.memory, "").trim().length;

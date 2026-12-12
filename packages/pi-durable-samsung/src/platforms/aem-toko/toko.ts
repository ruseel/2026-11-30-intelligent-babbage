/**
 * Toko Commerce (Hybris OCC) product reads that AEM buy pages make, with the API's own field names.
 * Only `products?fields=SIMPLE_INFO` and `products/stockinfo`: both are GET and allowed by Toko's robots.txt
 * (which disallows /*\/servicesv2, carts and checkout).
 */
import { SamsungApiError, type SamsungHttpClient } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import type { Fetched } from "../../core/ttl-cache.ts";
import type { AemTokoSite } from "./site.ts";

export type TokoStock = { stockLevelStatus: string; stockLevel?: number; isValueRounded?: boolean };
/** Selling price on Samsung.com, tax included (`taxInfos` gives the rate). */
export type TokoPrice = { currencyIso: string; value: number; priceType: string; formattedValue: string };
export type TokoTaxInfo = { code: string; value: number; absolute?: boolean };
/** A coupon the product is eligible for. Most fields are null in SIMPLE_INFO; `name` and `code` are set. */
export type TokoCoupon = { name: string | null; code: string; couponCode?: string | null; amount?: number | null; endDate?: string | null; exclusive?: boolean };
export type TokoAdditionalInfoType = { type: string; aemAdditionalInfos: { key: string; value: string; description?: string | null }[] };
export type TokoAvailableService = { serviceCategory: { code: string; name: string }; validity: boolean };

/** One entry of `products?productCodes=…&fields=SIMPLE_INFO`. */
export type TokoProduct = {
  code: string;
  stock?: TokoStock;
  price?: TokoPrice;
  /** The price after the store's running promotion, when one runs (DE A57: price 579, promotionPrice 521). */
  promotionPrice?: TokoPrice;
  /** "PURCHASABLE" when it can be bought now. */
  salesStatus?: string;
  isComingSoon?: boolean;
  taxInfos?: TokoTaxInfo[];
  /** Cheapest monthly installment as a decimal string, over `lowestInstallmentAmountTenure` months. */
  lowestInstallmentAmount?: string;
  lowestInstallmentAmountTenure?: number;
  lowestInstallmentInterest?: number;
  availableCoupons?: TokoCoupon[];
  /** CN delivery promise, DE pre-order note ("Voraussichtlicher Versand ab: …"); empty when none. */
  shippingETA?: string;
  /** JP carries a DELIVERY_MESSAGE here. */
  aemAdditionalInfoTypes?: TokoAdditionalInfoType[];
  availableServices?: TokoAvailableService[];
  supportedAvailableServices?: string[];
  /** True while a time-limited sale price applies. */
  timeSalePromotion?: boolean;
  /** Buy-back amount Toko attaches to the SKU (0 when none). */
  buyBackPrice?: number;
  /** Free months of a bundled service (0 when none). */
  freeMonths?: number;
};

/** One entry of `products/stockinfo?productCodes=…`. */
export type TokoStockInfo = { code: string; stock?: TokoStock };

/**
 * Toko answers 200 for any code. A code it does not know comes back as an entry without `code`, so the unknown codes are
 * the requested ones that no entry names.
 */
export type TokoLookup<T> = { found: T[]; unknown: string[] };

export const tokoBase = (site: AemTokoSite) => `${site.tokoOrigin}/tokocommercewebservices/v2/${site.tokoSiteCode ?? site.siteCode}`;

export const tokoUrls = {
  products: (site: AemTokoSite, codes: string[]) => `${tokoBase(site)}/products?productCodes=${codeList(codes)}&fields=SIMPLE_INFO`,
  stockInfo: (site: AemTokoSite, codes: string[]) => `${tokoBase(site)}/products/stockinfo?productCodes=${codeList(codes)}`,
};

/** Live price, stock, sales status, tax, installments, coupons and delivery notes per Samsung.com SKU. */
export async function getTokoProducts(http: SamsungHttpClient, site: AemTokoSite, codes: string[], signal?: AbortSignal): Promise<Fetched<TokoLookup<TokoProduct>>> {
  const url = tokoUrls.products(site, codes);
  const { value, fetchedAt } = await http.json<unknown>(url, signal);
  return { value: parseTokoLookup<TokoProduct>(value, codes, url), fetchedAt };
}

/** Stock only (cheaper than SIMPLE_INFO). */
export async function getTokoStockInfo(http: SamsungHttpClient, site: AemTokoSite, codes: string[], signal?: AbortSignal): Promise<Fetched<TokoLookup<TokoStockInfo>>> {
  const url = tokoUrls.stockInfo(site, codes);
  const { value, fetchedAt } = await http.json<unknown>(url, signal);
  return { value: parseTokoLookup<TokoStockInfo>(value, codes, url), fetchedAt };
}

/** A body that is not a list is an upstream fault (SamsungApiError), so a live refresh degrades to `liveError`. */
export function parseTokoLookup<T extends { code: string }>(body: unknown, requested: string[], url = ""): TokoLookup<T> {
  if (!Array.isArray(body)) throw new SamsungApiError(`Toko answered ${body === null ? "null" : typeof body}, not a product list`, url);
  const found = body.filter((e): e is T => typeof e?.code === "string");
  const known = new Set(found.map((e) => e.code.toUpperCase()));
  return { found, unknown: requested.filter((c) => !known.has(c.toUpperCase())) };
}

function codeList(codes: string[]): string {
  if (!codes.length) throw new Error("Toko lookup needs at least one product code");
  for (const c of codes) if (!/^[A-Za-z0-9][A-Za-z0-9/-]*$/.test(c)) throw new SamsungLookupError("unknown_sku", `Invalid product code: ${c}`);
  return codes.map(encodeURIComponent).join(",");
}

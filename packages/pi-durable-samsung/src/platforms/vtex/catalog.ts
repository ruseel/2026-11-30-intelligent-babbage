/**
 * VTEX public catalog search API (`/api/catalog_system/pub/products/search`): the read path for prices and stock.
 * One product per storage variant (galaxy-z-flip8 is 256 GB, galaxy-z-flip8-512gb is 512 GB), each with one item
 * (SKU) per colour. An item's `referenceId` RefId is the Samsung model code (SM-F776BLIXZTO); `Cor` is its colour.
 * `commertialOffer.Price` is what the store charges on card/installments, `ListPrice` the list price; a Pix payment
 * at sight is 10 % below Price when the SKU is in stock (an Installments entry with PaymentSystemName "Pix").
 * `Tax` is 0.0: Brazilian taxes are embedded in the price, there is no VAT-style breakdown.
 */
import type { SamsungHttpClient } from "../../core/http.ts";
import type { Fetched } from "../../core/ttl-cache.ts";
import type { VtexSite } from "./site.ts";

export type VtexInstallment = { value: number; count: number; system: string; group: string };

export type VtexOffer = {
  price: number;
  listPrice: number;
  availableQuantity: number;
  isAvailable: boolean;
  /** Pix at sight (10 % below Price) when the SKU is in stock; absent otherwise. */
  pixPrice?: number;
  /** Longest interest-free card installment plan (e.g. 18x). */
  installments?: VtexInstallment;
};

export type VtexItem = {
  itemId: string;
  /** Colour name, e.g. "Rosa". */
  name: string;
  /** Samsung model code (referenceId RefId), e.g. SM-F776BLIXZTO. */
  modelCode: string;
  ean?: string;
  /** Variation values by name, e.g. { Cor: ["Rosa"] }. */
  variations: Record<string, string[]>;
  offer: VtexOffer;
};

export type VtexCatalogProduct = {
  productId: string;
  productName: string;
  linkText: string;
  categories: string[];
  items: VtexItem[];
  /** The catalog's general trade-in shelf line, e.g. "Ahorrá hasta 44% con Plan Canje." (AR only; BR has none). */
  textShelf?: string;
};

type RawInstallment = { Value?: number; NumberOfInstallments?: number; PaymentSystemName?: string; PaymentSystemGroupName?: string };
type RawOffer = { Price?: number; ListPrice?: number; AvailableQuantity?: number; IsAvailable?: boolean; Installments?: RawInstallment[] };
type RawItem = { itemId?: string; name?: string; ean?: string; referenceId?: { Key?: string; Value?: string }[]; sellers?: { commertialOffer?: RawOffer }[]; [k: string]: unknown };
type RawProduct = { productId?: string; productName?: string; linkText?: string; categories?: string[]; items?: RawItem[]; skuSpecifications?: { field?: { name?: string } }[]; text_shelf?: string[] };

export function catalogSearchUrl(site: VtexSite, query: string): string {
  return `${site.shopRoot}api/catalog_system/pub/products/search?${query}`;
}

function parseOffer(raw: RawOffer | undefined): VtexOffer {
  const price = typeof raw?.Price === "number" ? raw.Price : NaN;
  const listPrice = typeof raw?.ListPrice === "number" ? raw.ListPrice : price;
  const inst = (raw?.Installments ?? []).filter((i): i is Required<Pick<RawInstallment, "Value" | "NumberOfInstallments" | "PaymentSystemName" | "PaymentSystemGroupName">> => typeof i.Value === "number" && typeof i.NumberOfInstallments === "number" && typeof i.PaymentSystemName === "string" && typeof i.PaymentSystemGroupName === "string");
  const pix = inst.find((i) => i.PaymentSystemName === "Pix" && i.NumberOfInstallments === 1);
  const cards = inst.filter((i) => i.PaymentSystemGroupName === "creditCardPaymentGroup");
  const longest = cards.reduce<RawInstallment | undefined>((best, i) => (!best || (i.NumberOfInstallments ?? 0) > (best.NumberOfInstallments ?? 0) ? i : best), undefined);
  return {
    price,
    listPrice,
    availableQuantity: typeof raw?.AvailableQuantity === "number" ? raw.AvailableQuantity : 0,
    isAvailable: raw?.IsAvailable === true,
    ...(pix ? { pixPrice: pix.Value } : {}),
    ...(longest ? { installments: { value: longest.Value!, count: longest.NumberOfInstallments!, system: longest.PaymentSystemName!, group: longest.PaymentSystemGroupName! } } : {}),
  };
}

function parseItem(raw: RawItem, variationNames: readonly string[]): VtexItem {
  const ref = raw.referenceId?.find((r) => r.Key === "RefId")?.Value ?? "";
  const variations: Record<string, string[]> = {};
  for (const name of variationNames) {
    const v = raw[name];
    if (Array.isArray(v) && v.every((x) => typeof x === "string")) variations[name] = v as string[];
  }
  return {
    itemId: String(raw.itemId ?? ""),
    name: raw.name ?? "",
    modelCode: ref,
    ...(raw.ean ? { ean: raw.ean } : {}),
    variations,
    offer: parseOffer(raw.sellers?.[0]?.commertialOffer),
  };
}

export function parseCatalogProducts(body: string): VtexCatalogProduct[] {
  const list = JSON.parse(body) as RawProduct[];
  if (!Array.isArray(list)) throw new Error("VTEX catalog search did not return a product list");
  return list.map((p) => {
    const variationNames = (p.skuSpecifications ?? []).map((s) => s.field?.name).filter((n): n is string => typeof n === "string");
    return {
      productId: String(p.productId ?? ""),
      productName: p.productName ?? "",
      linkText: p.linkText ?? "",
      categories: p.categories ?? [],
      items: (p.items ?? []).map((it) => parseItem(it, variationNames)),
      ...(p.text_shelf?.[0] ? { textShelf: p.text_shelf[0] } : {}),
    };
  });
}

/** Exact product lookup by VTEX productId. */
export async function getCatalogProduct(http: SamsungHttpClient, site: VtexSite, productId: string, signal?: AbortSignal): Promise<Fetched<VtexCatalogProduct | undefined>> {
  const { value, fetchedAt } = await http.fetched(catalogSearchUrl(site, `fq=productId:${encodeURIComponent(productId)}`), signal);
  return { value: parseCatalogProducts(value)[0], fetchedAt };
}

/** Exact product lookup by Samsung model code (VTEX alternateId RefId). */
export async function getCatalogProductByModelCode(http: SamsungHttpClient, site: VtexSite, modelCode: string, signal?: AbortSignal): Promise<Fetched<VtexCatalogProduct | undefined>> {
  const { value, fetchedAt } = await http.fetched(catalogSearchUrl(site, `fq=alternateIds_RefId:${encodeURIComponent(modelCode.toUpperCase())}`), signal);
  return { value: parseCatalogProducts(value)[0], fetchedAt };
}

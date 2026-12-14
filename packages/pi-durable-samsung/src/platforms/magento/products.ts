/**
 * The shop's product list, from its server-rendered category pages (Magento has no product sitemap and no catalog
 * API). A listing item carries data-modeldisplay / data-modelprice / data-modelcode (and data-dimension10
 * "Disponible" for stock); a PDP carries data-price-amount final/old prices, the "Hasta N cuotas sin intereses de
 * US$ X" installment line, a jsonConfig colour attribute and a per-SKU name that ends with the default colour.
 * One product per storage variant (galaxy-s26-5g-512gb-ec is the S26 512 GB, galaxy-s26-5g-512gb the S26+ 512 GB —
 * the two slugs differ only by the -ec suffix, so search must not conflate them).
 */
import { modelCodeQuery, queryTokens, scoreWords } from "../aem-toko/families.ts";
import type { MagentoSite } from "./site.ts";

/** One Magento product as the category listing names it: its linkText is the PDP slug the service and tools use. */
export type MagentoProductRef = { linkText: string; name: string; url: string; modelCode: string; price: number };
export type MagentoProductIndex = { products: MagentoProductRef[] };
export type MagentoProductHit = MagentoProductRef & { score: number; modelCodes?: string[] };
/** Search hits, best first. With no hit, `note` says why and `didYouMean` lists linkTexts that share some words. */
export type MagentoSearch = { hits: MagentoProductHit[]; note?: string; didYouMean?: string[] };

export function productPageUrl(site: MagentoSite, linkText: string): string {
  return `${site.shopRoot}${linkText}.html`;
}

/** Listing items: the `<li>` carries data-modelcode/name/display/price; the PDP link is the first shop link after it. */
export function parseListingItems(html: string, site: MagentoSite): MagentoProductRef[] {
  const items: MagentoProductRef[] = [];
  const re = /<(?:li|div) class="item product product-item[^"]*"[^>]*data-modelcode="([^"]+)"[^>]*data-modeldisplay="([^"]+)"[^>]*data-modelprice="([\d.]+)"/g;
  for (const m of html.matchAll(re)) {
    const url = /href="(https:\/\/shop\.samsung\.com\/[^"]+\.html)"/.exec(html.slice(m.index, m.index + 3000))?.[1];
    if (!url || !url.startsWith(site.shopRoot)) continue;
    const linkText = url.slice(site.shopRoot.length, -".html".length);
    const price = Number(m[3]);
    if (!Number.isFinite(price)) continue;
    items.push({ linkText, name: m[2]!.trim(), url, modelCode: m[1]!.trim(), price });
  }
  return items;
}

export function productIndex(items: Iterable<MagentoProductRef>): MagentoProductIndex {
  const products = new Map<string, MagentoProductRef>();
  for (const item of items) products.set(item.linkText, item);
  return { products: [...products.values()].sort((a, b) => a.linkText.localeCompare(b.linkText)) };
}

/** The PDP's price/stock/installment/colour facts, read from the page HTML itself. */
export type MagentoPdp = {
  modelCode: string;
  name: string;
  /** Final (promotion) price, as the store charges it. */
  price: number;
  /** "Precio habitual" list price. */
  listPrice: number;
  /** Colour names as the store's swatch config spells them (some carry a trailing dot, e.g. "Graphite."). */
  colors: string[];
  /** Colour of the listed SKU, from the config's per-SKU name (clean spelling, e.g. "Graphite"). */
  defaultColor?: string;
  /** Longest interest-free installment plan ("Hasta 15 cuotas sin intereses de US$ 72.67"). */
  installments?: { count: number; value: number };
  isAvailable: boolean;
};

export function parsePdp(html: string, displayName: string): MagentoPdp {
  // Latin PDPs carry data-modelcode; Paraguay PDPs carry data-product-sku="SM-…-PY-1" instead.
  const code = /data-modelcode="([^"]+)"/.exec(html)?.[1]?.trim() ?? /data-product-sku="([^"]+)"/.exec(html)?.[1]?.trim().replace(/-[A-Z]{2}-\d+$/, "").replace(/-\d+$/, "");
  if (!code) throw new Error("Magento PDP has no data-modelcode");
  const final = /data-price-amount="([\d.]+)"\s+data-price-type="finalPrice"/.exec(html);
  const old = /data-price-amount="([\d.]+)"\s+data-price-type="oldPrice"/.exec(html);
  if (!final) throw new Error(`Magento PDP ${code} has no final price`);
  const inst = /Hasta (\d+) cuotas sin intereses de <span[^>]*><big>(?:US\$|Gs\.) ([\d.]+)<\/big>/.exec(html);
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.replace(/^Comprar /, "").replace(/ \| Tienda Samsung (?:Ecuador|Paraguay)$/, "").trim();
  const colors: string[] = [];
  // The swatch renderer's jsonConfig colour attribute (its options carry the colour labels); the slice stops at
  // jsonSwatchConfig so AEC.CONFIGURABLE_SIMPLES' value_index labels ("280", …) never leak in.
  const cfgAt = html.indexOf('"jsonConfig"');
  const swatchAt = cfgAt >= 0 ? html.indexOf('"jsonSwatchConfig"', cfgAt) : -1;
  // Paraguay PDPs have no jsonConfig; their colour options live in AEC.SUPER ("code":"color" … "options":[…]).
  const superAt = html.indexOf('"code":"color"');
  const colorBlock =
    cfgAt >= 0 && swatchAt > cfgAt
      ? html.slice(cfgAt, swatchAt)
      : superAt >= 0
        ? html.slice(superAt, html.indexOf("]", superAt) + 1)
        : "";
  for (const m of colorBlock.matchAll(/"label":"([^"]+)"/g)) {
    const label = m[1]!.trim();
    if (label !== "Color" && !colors.includes(label)) colors.push(label);
  }
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const defaultColor = new RegExp(`"id":"${esc(code)}","name":"${esc(displayName)} ([^"]+)"`).exec(html)?.[1];
  return {
    modelCode: code,
    name: title ?? displayName,
    price: Number(final[1]),
    listPrice: Number(old?.[1] ?? final[1]),
    colors,
    ...(defaultColor ? { defaultColor } : {}),
    ...(inst ? { installments: { count: Number(inst[1]), value: Number(inst[2]) } } : {}),
    isAvailable: !html.includes("Sin Stock") && !html.includes("Agotado") && html.includes("Disponible"),
  };
}

/** Storage ("512 GB") is the last GB number in the display name; A57's "12GB 256GB" is 12 GB RAM + 256 GB storage. */
export function storageOf(name: string): string | undefined {
  const m = name.match(/(\d+)\s*GB(?!.*\d+\s*GB)/);
  return m ? `${m[1]} GB` : undefined;
}

/** One row of the PDP's Rapicart trade-in table: the old device's value and the extra bonus for this new phone. */
export type TradeInEntry = { brand: string; model: string; priceTradeIn: number; uniqueBonus: number };

/**
 * The PDP's Rapicart trade-in table (`tradeInOptions` in the TradeinContainer config, 164 devices on the S26,
 * S26+, S26 Ultra, A57 and A37 PDPs). Undefined when the PDP carries no table (Flip8, Fold8, Fold8 Ultra, A27).
 * `price_trade_in` is the old device's value in USD; `unique_bonus` the extra bonus for this new phone.
 */
export function parseTradeIn(html: string): TradeInEntry[] | undefined {
  const at = html.indexOf('"tradeInOptions"');
  if (at < 0) return undefined;
  const start = html.indexOf("[", at);
  if (start < 0) return undefined;
  let depth = 0;
  let inStr = false;
  let esc = false;
  let k = start;
  for (; k < html.length; k++) {
    const c = html[k]!;
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]") {
      depth--;
      if (depth === 0) break;
    }
  }
  if (depth !== 0) return undefined;
  try {
    const rows = JSON.parse(html.slice(start, k + 1)) as Record<string, unknown>[];
    return rows.map((r) => ({ brand: String(r.brand ?? "").trim(), model: String(r.model ?? "").trim(), priceTradeIn: Number(r.price_trade_in), uniqueBonus: Number(r.unique_bonus) }));
  } catch {
    return undefined;
  }
}

/** A trade-in device query matches when every word of it appears in the table's model name (case-insensitive). */
export function findTradeIn(entries: TradeInEntry[], device: string): TradeInEntry | undefined {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const words = norm(device).split(" ").filter(Boolean);
  if (!words.length) return undefined;
  const hits = entries.filter((e) => {
    const m = norm(`${e.brand} ${e.model}`);
    return words.every((w) => m.includes(w));
  });
  hits.sort((a, b) => a.model.length - b.model.length);
  return hits[0];
}

function nearProducts(index: MagentoProductIndex, tokens: readonly string[]): string[] {
  const stem = (w: string) => w.replace(/\d+$/, "");
  const scored = index.products
    .map((p) => ({ linkText: p.linkText, n: tokens.reduce((sum, t) => sum + (p.linkText.split("-").some((w) => w === t || (stem(w) === stem(t) && stem(t).length >= 3)) ? 1 : 0), 0) }))
    .filter((x) => x.n > 0);
  return scored.sort((a, b) => b.n - a.n || a.linkText.length - b.linkText.length || b.linkText.localeCompare(a.linkText, "en", { numeric: true })).slice(0, 5).map((x) => x.linkText);
}

/**
 * Keyword match over product linkTexts (see `scoreWords`), or, for a model-code query (SM-F776…), an exact
 * catalogsearch lookup, whose product becomes the hit. A model code the store does not know reports the closest
 * known codes as a note.
 */
export async function searchProducts(
  site: MagentoSite,
  index: MagentoProductIndex,
  query: string,
  opts: { limit?: number; aliases?: Readonly<Record<string, string>>; lookupModelCode?: (code: string) => Promise<{ linkText: string; productName: string } | undefined> } = {},
): Promise<MagentoSearch> {
  const limit = opts.limit ?? 8;
  const code = modelCodeQuery(query);
  if (code) {
    const inIndex = index.products.find((p) => p.modelCode === code);
    if (inIndex) return { hits: [{ ...inIndex, score: 100, modelCodes: [code] }] };
    if (opts.lookupModelCode) {
      const found = await opts.lookupModelCode(code);
      if (found) {
        const ref = index.products.find((p) => p.linkText === found.linkText);
        return { hits: [{ ...(ref ?? { linkText: found.linkText, name: found.productName, url: productPageUrl(site, found.linkText), modelCode: code, price: 0 }), score: 100, modelCodes: [code] }] };
      }
    }
    const known = index.products.map((p) => p.modelCode).filter((c) => c.startsWith(code.slice(0, 6)));
    return { hits: [], note: `No product in the ${site.shopRoot} catalog has the model code ${code}. Search by model name (e.g. galaxy z flip8); get_product lists every SKU code of a product.${known.length ? ` Closest known codes: ${known.join(", ")}.` : ""}` };
  }
  const tokens = queryTokens(query, opts.aliases ?? {});
  if (!tokens.length) return { hits: [], note: `"${query}" has no model words this store's product slugs use. Use a Galaxy model name (galaxy z flip8, s26 ultra) or a model code (SM-F776); samsung.com sells Samsung products only.` };
  const hits: MagentoProductHit[] = [];
  for (const p of index.products) {
    const score = scoreWords(tokens, p.linkText.split("-"));
    if (score !== undefined) hits.push({ ...p, score });
  }
  hits.sort((a, b) => b.score - a.score || a.linkText.length - b.linkText.length);
  if (hits.length) return { hits: hits.slice(0, limit) };
  const didYouMean = nearProducts(index, tokens).slice(0, 5);
  return { hits: [], note: `No ${site.shopRoot} product matches every model word of "${query}"${didYouMean.length ? "; didYouMean lists products that share some of them" : ""}.`, ...(didYouMean.length ? { didYouMean } : {}) };
}

/**
 * Ground truth for the JP, CN, CA, DE, FR, IL, IN, IT, AU, UK, BR, IE and NO suites, re-read from raw HTTP bodies without pi-durable-samsung: the tool under test
 * Ground truth for the JP, CN, CA, DE, FR, IN, IT, AU, TR, RO, CZ, UK, BR and PE suites, re-read from raw HTTP bodies without pi-durable-samsung: the tool under test
 * Ground truth for the JP, CN, CA, DE, FR, IN, IT, AU, UK, BR, ID, NL and CO suites, re-read from raw HTTP bodies without pi-durable-samsung: the tool under test
 * must not be the only witness of the values it is graded on. Pure functions over a body; scripts/crosscheck-raw.ts
 * fetches the bodies (GET) and writes ground-truth/raw-crosscheck.json, which validate-tasks checks offline.
 *
 * `select` grammar (one per fact.raw):
 *   status                                   HTTP status of the GET (redirects not followed)
 *   contains:<text>                          the body, entities decoded, contains <text>
 *   bc.<field>                               a top-level BC_GROUP field (groupName, tradeinUse, …), as text
 *   bc.<field>~<text>                        the field, as text, contains <text>
 *   bc.sku.<modelCode>.<field>               a SKU field (price, stockLevelStatus); null when absent
 *   bc.sku.<modelCode>.option.<typeCode>     the displayName of the SKU's option on that axis
 *   bc.where(<cond>,…).<what>                SKUs matching every cond, then <what> as a sorted unique list:
 *                                              conds: <typeCode>=<name>, <typeCode>^=<name prefix>, code$=<suffix>, <field>=<value>, priced, unpriced
 *                                              what: code | option.<typeCode> | <field>
 *   toko.<code>.<path>                       a Toko products entry field (price.value, stock.stockLevelStatus); null when absent
 *   gpv.<device name>.<path>                 a GPV sku-devices entry by exact name (discount_range.good.amount)
 *   ld.<path>                                the page's schema.org Product JSON-LD (offers.price, offers.availability)
 *   vtex.<modelCode>.<field>                 a VTEX catalog item field (price, listPrice, availableQuantity, isAvailable, pixPrice, installmentsMax);
 *   vtex.tradeInPercent                    the catalog product's "Ahorrá hasta N% con Plan Canje" maximum saving percentage (AR); null when absent
 *                                              pixPrice is the one-installment Pix entry of the seller's commertialOffer, installmentsMax the
 *                                              longest interest-free card plan; null when absent
 *   vtex.where(<cond>,…).<what>              VTEX catalog items matching every cond, then <what> as a sorted unique list:
 *                                              conds: available=true|false
 *                                              what: color | modelCode
 *   mg.<modelCode>.price                  a Magento category listing's data-modelprice for that SKU
 *   mg.<modelCode>.final                   a Magento PDP's data-price-amount for data-price-type="finalPrice"
 *   mg.<modelCode>.old                    a Magento PDP's data-price-amount for data-price-type="oldPrice"
 *   mg.<modelCode>.instMonths             the "Hasta N cuotas sin intereses" count on a Magento PDP
 *   mg.<modelCode>.instValue              the monthly value of that plan on a Magento PDP
 *   mg.<modelCode>.colors                 the jsonConfig swatch colour labels on a Magento PDP, sorted (store spelling)
 *   mg.<modelCode>.defaultColor           the listed SKU's colour, from the per-SKU name in AEC.CONFIGURABLE_SIMPLES
 *   mg.hasPhone.<model name>              a catalogsearch page lists a phone of that model (a GB storage size, no case/cover words)
 *   mg.tradeIn.<old device model>.<field> the PDP Rapicart trade-in table's price_trade_in / unique_bonus for that old device
 *   pdp.tradeInMaxValue                      the Troca Smart maximum ("trocafoneMaxValue": "4000") in the PDP's __RUNTIME__ JSON; null when absent
 *   shop.cashback                              the "Claim €N Cashback" amount on a Samsung Shop PDP; null when absent
 *   shop.tradeInMax                            the "Get up to €N off when you trade in" maximum on a Samsung Shop PDP; null when absent
 *   shop.wasPrice                              the Was row of the price block on a Samsung Shop PDP; null when absent
 *   shop.save                                  the "Save €N" row of the price block; null when absent
 *   shop.afterCashback                         the "After Cashback €N" row of the price block; null when absent
 *   shop.colors                                the colour names of the Colour selector, sorted
 *   shop.installmentsMax                       the longest 0 % APR plan on the PDP (months); null when absent
 *   shop.installmentsMaxValue                  the monthly value of that longest plan; null when absent
 */
import type { ExpectedFact, RawBinding, RawValue } from "./types.ts";

export type RawBody = { status: number; body: string };

export function selectRaw(select: string, raw: RawBody): RawValue {
  if (select === "status") return raw.status;
  if (select.startsWith("contains:")) return text(raw.body).includes(select.slice("contains:".length));
  const [head, ...rest] = select.split(".");
  switch (head) {
    case "bc":
      return selectBc(bcGroup(raw.body), select.slice(3));
    case "toko": {
      const [code, ...path] = rest;
      const list = JSON.parse(raw.body) as Record<string, unknown>[];
      return scalar(at(list.find((e) => e.code === code), path));
    }
    case "gpv": {
      const m = /^gpv\.(.+?)\.((?:discount_range|estimated_discount)\..+)$/.exec(select);
      if (!m) throw new Error(`bad gpv select ${select}`);
      const list = JSON.parse(raw.body) as Record<string, unknown>[];
      return scalar(at(list.find((d) => d.name === m[1]), m[2]!.split(".")));
    }
    case "ld":
      return scalar(at(jsonLdProduct(raw.body), rest));
    case "vtex":
      return selectVtex(raw.body, select.slice(5));
    case "mg":
      return selectMg(raw.body, select.slice(3));
    case "pdp":
      if (select === "pdp.tradeInMaxValue") {
        const m = /"trocafoneMaxValue"\s*:\s*"(\d+)"/.exec(raw.body);
        return m ? Number(m[1]) : null;
      }
    case "shop":
      return selectShop(raw.body, select.slice(5));
  }
  throw new Error(`unknown select ${select}`);
}

/** Samsung Shop (shop.samsung.com) PDP fields, read from the page HTML itself: there is no catalog API. */
function selectShop(body: string, path: string): RawValue {
  const euro = (s: string) => Number(s.replace(/,/g, ""));
  switch (path) {
    case "cashback": {
      const m = /Claim €([\d,]+(?:\.\d{2})?) Cashback/.exec(body);
      return m ? euro(m[1]!) : null;
    }
    case "tradeInMax": {
      const m = /Get up to\s*<span>€([\d,]+\.\d{2})<\/span>\s*off when you trade in/.exec(body);
      return m ? euro(m[1]!) : null;
    }
    case "wasPrice": {
      const m = /id="product-price-old"[^>]*>[\s\S]{0,160}?€([\d,]+\.\d{2})/.exec(body);
      return m ? euro(m[1]!) : null;
    }
    case "save": {
      const m = /class="saveVal">€([\d,]+\.\d{2})/.exec(body);
      return m ? euro(m[1]!) : null;
    }
    case "afterCashback": {
      const m = /After Cashback<\/span>\s*<span[^>]*>€([\d,]+\.\d{2})/.exec(body);
      return m ? euro(m[1]!) : null;
    }
    case "colors": {
      const block = shopSelectorBlock(body, "Colour:");
      const names = new Set<string>();
      for (const m of block.matchAll(/<div class="val2">\s*([^<]+?)\s*(?:<span class="color_price">[\s\S]*?<\/span>)?\s*<\/div>/g)) names.add(m[1]!.trim());
      return [...names].sort();
    }
    case "installmentsMax": {
      const months = [...body.matchAll(/for (\d+) Months 0% APR/g)].map((m) => Number(m[1]));
      return months.length ? Math.max(...months) : null;
    }
    case "installmentsMaxValue": {
      let best: { months: number; value: number } | null = null;
      for (const m of body.matchAll(/<div class="financePerMonth"><strong>€([\d,]+\.\d{2})<\/strong>[\s\S]{0,200}?for (\d+) Months 0% APR/g)) {
        const months = Number(m[2]);
        if (!best || months > best.months) best = { months, value: euro(m[1]!) };
      }
      return best ? best.value : null;
    }
  }
  throw new Error(`bad shop select ${path}`);
}

/** Magento (shop.samsung.com/latin) listing, PDP and catalogsearch fields, read from the page HTML itself. */
function selectMg(body: string, path: string): RawValue {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tradeIn = /^tradeIn\.(.+)\.(price_trade_in|unique_bonus)$/.exec(path);
  if (tradeIn) {
    const at = body.indexOf(`"model":"${tradeIn[1]}"`);
    if (at < 0) return null;
    const row = body.slice(at, at + 400);
    const m = new RegExp(`"${tradeIn[2]}":"(\\d+)"`).exec(row);
    return m ? Number(m[1]) : null;
  }
  const hasPhone = /^hasPhone\.(.+)$/.exec(path);
  if (hasPhone) {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const model = norm(hasPhone[1]!);
    const accessory = /\b(case|funda|protector|cover|carcasa|keyboard|teclado|cargador|cable|audifono|auricular|reloj|watch|tablet|tab)\b/;
    for (const m of body.matchAll(/data-modeldisplay="([^"]+)"/g)) {
      const d = norm(m[1]!);
      if (d.includes(model) && /\d+\s*gb/.test(d) && !accessory.test(d)) return true;
    }
    return false;
  }
  const item = /^([A-Z0-9-]+)\.(price|final|old|instMonths|instValue|colors|defaultColor)$/.exec(path);
  if (!item) throw new Error(`bad mg select ${path}`);
  const code = item[1]!;
  // A PDP select answers only for its own product: a PDP body naming another model code is a wrong URL, not a
  // value. The category listing names many products, so the price select skips this guard.
  if (item[2] !== "price") {
    const bodyCode = /data-modelcode="([^"]+)"/.exec(body)?.[1]?.trim() ?? /data-product-sku="([^"]+)"/.exec(body)?.[1]?.trim().replace(/-[A-Z]{2}-\d+$/, "").replace(/-\d+$/, "");
    if (bodyCode && bodyCode !== code) return null;
  }
  switch (item[2]) {
    case "price": {
      const m = new RegExp(`data-modelcode="${esc(code)}"[^>]{0,400}?data-modelprice="([\\d.]+)"`).exec(body);
      return m ? Number(m[1]) : null;
    }
    case "final": {
      const m = /data-price-amount="([\d.]+)"\s+data-price-type="finalPrice"/.exec(body);
      return m ? Number(m[1]) : null;
    }
    case "old": {
      const m = /data-price-amount="([\d.]+)"\s+data-price-type="oldPrice"/.exec(body);
      return m ? Number(m[1]) : null;
    }
    case "instMonths": {
      const m = /Hasta (\d+) cuotas sin intereses/.exec(body);
      return m ? Number(m[1]) : null;
    }
    case "instValue": {
      const m = /Hasta \d+ cuotas sin intereses de <span[^>]*><big>US\$ ([\d,]+\.\d{2})<\/big>/.exec(body);
      return m ? Number(m[1]!.replace(/,/g, "")) : null;
    }
    case "colors": {
      const cfgAt = body.indexOf('"jsonConfig"');
      const swatchAt = cfgAt >= 0 ? body.indexOf('"jsonSwatchConfig"', cfgAt) : -1;
      const superAt = body.indexOf('"code":"color"');
      const block = cfgAt >= 0 && swatchAt > cfgAt ? body.slice(cfgAt, swatchAt) : superAt >= 0 ? body.slice(superAt, body.indexOf("]", superAt) + 1) : "";
      const names = new Set<string>();
      for (const m of block.matchAll(/"label":"([^"]+)"/g)) if (m[1]!.trim() !== "Color") names.add(m[1]!.trim());
      return [...names].sort();
    }
    case "defaultColor": {
      const title = /<title>(?:Comprar )?([^<|]+?)\s*\|/.exec(body)?.[1]?.trim();
      if (!title) return null;
      const m = new RegExp(`"id":"${esc(code)}","name":"${esc(title)} ([^"]+)"`).exec(body);
      return m ? m[1]! : null;
    }
  }
  throw new Error(`bad mg select ${path}`);
}

/** A Samsung Shop selector block, from its heading to the next selector or the trade-in widget. */
function shopSelectorBlock(html: string, marker: string): string {
  const i = html.indexOf(marker);
  if (i < 0) return "";
  const rest = html.slice(i);
  const ends = ["radioBox2", "w-product-trade", "w-product-buttons"].map((m) => rest.indexOf(m, marker.length)).filter((e) => e >= 0);
  return rest.slice(0, ends.length ? Math.min(...ends) : rest.length);
}

/** VTEX catalog search JSON: a list of products, each with one item per colour. */
type VtexItem = { itemId: string; name: string; referenceId?: { Value: string }[]; Cor?: string[]; Color?: string[]; Memória?: string[]; Memoria?: string[]; sellers: { commertialOffer: { Price: number; ListPrice: number; AvailableQuantity: number; IsAvailable: boolean; Installments?: { PaymentSystemName: string; NumberOfInstallments: number; Value: number; InterestRate: number }[] } }[] };
type VtexCatalog = { items: VtexItem[] }[];

function vtexItems(body: string): VtexItem[] {
  return (JSON.parse(body) as VtexCatalog).flatMap((p) => p.items);
}

function vtexOffer(item: VtexItem) {
  return item.sellers[0]!.commertialOffer;
}

function vtexField(item: VtexItem, field: string): RawValue {
  const offer = vtexOffer(item);
  switch (field) {
    case "price":
      return offer.Price;
    case "listPrice":
      return offer.ListPrice;
    case "availableQuantity":
      return offer.AvailableQuantity;
    case "isAvailable":
      return offer.IsAvailable;
    case "pixPrice": {
      const pix = offer.Installments?.find((i) => i.PaymentSystemName === "Pix" && i.NumberOfInstallments === 1);
      return pix ? pix.Value : null;
    }
    case "installmentsMax": {
      const card = (offer.Installments ?? []).filter((i) => i.InterestRate === 0 && i.PaymentSystemName !== "Pix");
      return card.length ? Math.max(...card.map((i) => i.NumberOfInstallments)) : null;
    }
    case "installmentsMaxValue": {
      const card = (offer.Installments ?? []).filter((i) => i.InterestRate === 0 && i.PaymentSystemName !== "Pix");
      const max = card.length ? card.reduce((a, b) => (b.NumberOfInstallments > a.NumberOfInstallments ? b : a)) : null;
      return max ? max.Value : null;
    }
    case "color":
      return item.Cor?.[0] ?? item.Color?.[0] ?? item.name;
    case "modelCode":
      return item.referenceId?.[0]?.Value ?? null;
  }
  throw new Error(`bad vtex field ${field}`);
}

function selectVtex(body: string, path: string): RawValue {
  if (path === "tradeInPercent") {
    const list = JSON.parse(body) as { text_shelf?: string[] }[];
    const m = /hasta\s+(\d+)\s*%\s*con Plan Canje/i.exec(list[0]?.text_shelf?.[0] ?? "");
    return m ? Number(m[1]) : null;
  }
  const items = vtexItems(body);
  const where = /^where\(([^)]*)\)\.(.+)$/.exec(path);
  if (where) {
    const conds = where[1]!.split(",").map((c) => c.trim());
    const kept = items.filter((it) =>
      conds.every((c) => {
        const m = /^(available)=(true|false)$/.exec(c);
        if (m) return vtexOffer(it).IsAvailable === (m[2] === "true");
        throw new Error(`bad vtex where condition ${c}`);
      }),
    );
    const what = where[2]!;
    const values = kept.map((it) => vtexField(it, what));
    return [...new Set(values.filter((v): v is string | number | boolean => v !== null).map(String))].sort();
  }
  const item = /^([A-Z0-9-]+)\.(.+)$/.exec(path);
  if (!item) throw new Error(`bad vtex select ${path}`);
  const found = items.find((it) => it.referenceId?.[0]?.Value === item[1]);
  if (!found) return null;
  return vtexField(found, item[2]!);
}

/** The value a fact's raw binding must find: `equals`, else the fact's own value (a set's values, sorted). */
export function expectedRaw(fact: ExpectedFact & { raw: RawBinding }): RawValue {
  if (fact.raw.equals !== undefined) return fact.raw.equals;
  if (fact.kind === "number" || fact.kind === "enum") return fact.value;
  if (fact.kind === "set") return [...fact.values].sort();
  throw new Error(`${fact.id}: a ${fact.kind} fact needs raw.equals`);
}

/** Equal values; a one-item list equals its item, numbers compare to the cent. */
export function sameRaw(a: RawValue, b: RawValue): boolean {
  const one = (v: RawValue): RawValue => (Array.isArray(v) && v.length === 1 ? v[0]! : v);
  a = one(a);
  b = one(b);
  if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b);
  if (typeof a === "number" || typeof b === "number") return a !== null && b !== null && Math.abs(Number(a) - Number(b)) < 0.005;
  return a === b;
}

type Sku = { modelCode: string; optionMappings?: { typeCode: string; itemId: string }[]; [k: string]: unknown };
type Group = { buyingOptions?: { typeCode: string; optionItems?: { itemId: string; displayName?: string }[] }[]; products: Record<string, Sku>; [k: string]: unknown };

function selectBc(g: Group, path: string): RawValue {
  const option = (s: Sku, type: string) => {
    const m = s.optionMappings?.find((o) => o.typeCode === type);
    const item = g.buyingOptions?.find((o) => o.typeCode === type)?.optionItems?.find((i) => i.itemId === m?.itemId);
    return item?.displayName === undefined ? null : text(item.displayName, true);
  };
  const where = /^where\(([^)]*)\)\.(.+)$/.exec(path);
  if (where) {
    const conds = where[1]!.split(",").map((c) => c.trim());
    const skus = Object.values(g.products).filter((s) =>
      conds.every((c) => {
        if (c === "priced") return s.price !== undefined;
        if (c === "unpriced") return s.price === undefined;
        if (c.startsWith("code$=")) return s.modelCode.endsWith(c.slice(6));
        const f = /^([a-zA-Z]+)=(.+)$/.exec(c);
        if (f) return String(s[f[1]!]) === f[2];
        const m = /^(OPT-\d+)(\^?=)(.+)$/.exec(c);
        if (!m) throw new Error(`bad where condition ${c}`);
        const name = option(s, m[1]!);
        return name !== null && (m[2] === "=" ? name === m[3] : name.startsWith(m[3]!));
      }),
    );
    const what = where[2]!;
    const values = skus.map((s) => (what === "code" ? s.modelCode : what.startsWith("option.") ? option(s, what.slice(7)) : scalar(s[what])));
    return [...new Set(values.filter((v): v is string | number | boolean => v !== null).map(String))].sort();
  }
  const sku = /^sku\.([A-Z0-9-]+)\.(.+)$/.exec(path);
  if (sku) {
    const s = g.products[sku[1]!];
    if (!s) return null;
    return sku[2]!.startsWith("option.") ? option(s, sku[2]!.slice(7)) : scalar(s[sku[2]!]);
  }
  const has = /^([A-Za-z]+)~(.+)$/.exec(path);
  if (has) return typeof g[has[1]!] === "string" && text(g[has[1]!] as string).includes(has[2]!);
  const v = g[path];
  return typeof v === "string" ? text(v) : scalar(v);
}

function bcGroup(html: string): Group {
  const m = /var\s+BC_GROUP\s*=\s*/.exec(html);
  if (!m) throw new Error("no BC_GROUP in body");
  const start = m.index + m[0].length;
  let depth = 0;
  let inString = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return JSON.parse(html.slice(start, i + 1)) as Group;
  }
  throw new Error("BC_GROUP never closes");
}

function jsonLdProduct(html: string): unknown {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]!) as { "@type"?: unknown };
      if (j["@type"] === "Product") return j;
    } catch {}
  }
  return undefined;
}

const at = (v: unknown, path: string[]): unknown => path.reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), v);
const scalar = (v: unknown): RawValue => (typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? v : null);

const ENTITIES: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'", nbsp: " " };
/** Entities decoded twice, tags removed; `oneLine` also folds whitespace. Bidi marks (U+200E/U+200F) are stripped: RTL pages prefix storage names with them, which would break prefix conditions like OPT-007^=512. */
function text(html: string, oneLine = false): string {
  let s = html.replace(/[\u200e\u200f]/g, "");
  for (let i = 0; i < 2; i++) s = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? m)));
  s = s.replace(/<br\s*\/?>/gi, oneLine ? " " : "\n").replace(/<[^>]*>/g, "");
  return (oneLine ? s.replace(/\s+/g, " ").trim() : s).normalize("NFC"); // the S26 page writes "Xám" decomposed; canonicalize like checks.normalize
}

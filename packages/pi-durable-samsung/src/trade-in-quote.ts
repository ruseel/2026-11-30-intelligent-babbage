/**
 * Per-device trade-in quote for one SKU: the named old phone's credit in Samsung's public instant
 * price map, and whether that same device is in each gated carrier TradeIn offer's eligible list.
 * Amounts come only from the offer price maps; a missing cracked key or an unlisted device is
 * omitted, never guessed as $0.
 */
import type { ExchangeBrand, Offer } from "./api/types.ts";
import { stripHtml } from "./text.ts";
import { carrierCredits, tradeInMax } from "./offers.ts";
import type { OfferGate, TradeInQuote } from "./views.ts";

export type ExchangeDevice = { id: string; name: string; brand: string; category?: string };

export function listExchangeDevices(brands: ExchangeBrand[] | undefined): ExchangeDevice[] {
  const out: ExchangeDevice[] = [];
  for (const b of brands ?? []) {
    for (const cat of b.tradeIn ?? []) {
      for (const d of cat.devices ?? []) {
        if (d.id && d.name) out.push({ id: d.id, name: d.name, brand: b.name, ...(cat.category ? { category: cat.category } : {}) });
      }
    }
  }
  return out;
}

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const tokens = (q: string) => norm(q).split(/[^a-z0-9+]+/).filter((w) => w.length >= 1);
const textOf = (d: ExchangeDevice) => norm(`${d.brand} ${d.name}`);

const hasPhrase = (text: string, q: string) => new RegExp(`(^|[^a-z0-9])${esc(q).replace(/ /g, "[\\s-]+")}($|[^a-z0-9])`).test(text);

/** Phrase match first (whole words, so 'iPhone 16' does not match 'iPhone 16e'); otherwise every query token must appear as a whole word in brand+name. */
export function matchExchangeDevices(devices: ExchangeDevice[], query: string): ExchangeDevice[] {
  const q = norm(query);
  if (!q) return [];
  const words = tokens(q);
  const phrase = devices.filter((d) => hasPhrase(textOf(d), q));
  if (phrase.length) return phrase;
  return devices.filter((d) => {
    const t = textOf(d);
    return words.every((w) => new RegExp(`(^|[^a-z0-9])${esc(w)}($|[^a-z0-9])`).test(t));
  });
}

export function tradeInQuote(input: {
  sku: string;
  query: string;
  asOf: string;
  offers: Offer[];
  gates: Map<string, OfferGate | undefined>;
  brands: ExchangeBrand[] | undefined;
}): TradeInQuote {
  const devices = listExchangeDevices(input.brands);
  const instant = input.offers.find((o) => o.type === "TradeIn" && !input.gates.get(o.offer_id));
  const credits = carrierCredits(input.offers, input.gates, input.sku).filter((c) => c.requiresTradeIn);
  const byId = new Map(input.offers.map((o) => [o.offer_id, o]));
  const maxInstant = instant ? tradeInMax(instant) : undefined;

  const matches = matchExchangeDevices(devices, input.query).map((d) => {
    const listedInInstant = Boolean(instant?.price && d.id in instant.price);
    const instantCredit = listedInInstant ? instant!.price![d.id] : undefined;
    const crackedKey = `${d.id}-CRACKED`;
    const instantCrackedCredit = instant?.price && crackedKey in instant.price ? instant.price[crackedKey] : undefined;
    const carrierQuotes = credits.map((c) => {
      const o = byId.get(c.offerId);
      const listed = Boolean(o?.price && d.id in o.price);
      const terms = o?.disclaimer ? stripHtml(o.disclaimer).slice(0, 600) : undefined;
      return {
        ...(c.carrier ? { carrier: c.carrier } : {}),
        requiresTradeIn: c.requiresTradeIn,
        ...(c.plan ? { plan: c.plan } : {}),
        ...(c.months ? { months: c.months } : {}),
        offerMaxCredit: c.maxCredit,
        listed,
        ...(listed ? { credit: o!.price![d.id] } : {}),
        ...(c.condition ? { condition: c.condition } : {}),
        ...(terms ? { terms } : {}),
        excludesInstantTradeIn: c.excludesInstantTradeIn,
        validUntil: c.validUntil,
      };
    });
    return {
      brand: d.brand,
      name: d.name,
      listedInInstant,
      ...(instantCredit !== undefined ? { instantCredit } : {}),
      ...(instantCrackedCredit !== undefined ? { instantCrackedCredit } : {}),
      carrierQuotes,
    };
  });

  return {
    sku: input.sku,
    asOf: input.asOf,
    query: input.query,
    matches,
    ...(maxInstant !== undefined ? { maxInstantTradeInCredit: maxInstant } : {}),
    tradeInBrands: (input.brands ?? []).map((b) => b.name),
  };
}

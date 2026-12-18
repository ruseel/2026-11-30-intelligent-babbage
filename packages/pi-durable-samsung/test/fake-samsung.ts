// Offline fake of the observed samsung.com/us endpoints, serving trimmed real responses from test/fixtures.
import { readFileSync } from "node:fs";
const dir = new URL("./fixtures/", import.meta.url);
const read = (f: string) => readFileSync(new URL(f, dir), "utf8");

export const requested: string[] = [];

export const fakeFetch = (async (input: string | URL | Request) => {
  const url = new URL(String(input instanceof Request ? input.url : input));
  requested.push(url.toString());
  const q = url.searchParams;
  const p = url.pathname;
  const file = (() => {
    if (p === "/us/sitemap.xml") return "sitemap.xml";
    if (p === "/us/b2c-sitemap.xml") return "b2c-sitemap.xml";
    if (p === "/us/im-sitemap.xml") return "im-sitemap.xml";
    if (p === "/us/smartphones/galaxy-s26-ultra/buy/") return "buy-galaxy-s26-ultra.html";
    // one page serves the S26 / S26+ / S26 FE group whatever slug is asked (observed live); the sitemap lists only galaxy-s26 and galaxy-s26-fe
    if (/^\/us\/smartphones\/galaxy-s26(-fe|-plus)?\/buy\/$/.test(p)) return "buy-galaxy-s26.html";
    if (p === "/us/smartphones/galaxy-z-flip8/buy/") return "buy-galaxy-z-flip8.html";
    if (p === "/us/smartphones/galaxy-z-fold8-ultra/buy/") return "buy-galaxy-z-fold8-ultra.html";
    if (p === "/us/smartphones/galaxy-a57-5g/buy/") return "buy-galaxy-a57-5g.html";
    if (p === "/us/smartphones/galaxy-z-fold8-ultra/") return "landing-galaxy-z-fold8-ultra.html";
    if (p === "/us/trade-in/") return "trade-in.html";
    if (p === "/us/audio-devices/soundbar/s-series-soundbars/") return "s-series-soundbars.html";
    if (p === "/us/samsung-card/") return "galaxy-card.html";
    if (p === "/us/financing/") return "financing.html";
    if (p === "/us/support/samsung-care-plus/") return "care-plus.html";
    if (p === "/us/tv-trade-in/terms-and-conditions/") return "tv-trade-in-terms.html";
    if (url.hostname === "order-help.us.samsung.com" && p === "/articles/returns-refunds/what-is-samsungs-return-policy/669e3173cd7d5a05a5318406") return "return-policy.html";
    if (p === "/us/support/answer/ANS10013111/") return "galaxy-card-benefits.html";
    if (p === "/us/support/answer/ANS10013094/") return "galaxy-card-apply.html";
    if (url.hostname === "asset.ecom.samsung.com" && p === "/public/configurator-pdp/features/smartphones.json") return "compare-features-smartphones.json";
    if (p.endsWith("/cacheable/ecom-data") && q.get("component") === "catalog,inventory,pricing,paymentOptions") return `ecom-data-${q.get("group_id")}.json`;
    if (p.endsWith("/cacheable/bridge-data")) {
      const t = q.get("data_type"), g = q.get("group_id");
      if (t === "Specs" && q.get("modelCode")) return `specs-${g}.json`;
      if (t === "FeatureBenefits" && q.get("modelCode")) return `featurebenefits-${g}.json`;
      if (t === "Offer,ExchangeDevices") return `offer-exchange-${g}.json`;
      if (t === "AddOnData") return `addons-${g}.json`;
      if (t === "BuySpaIds") return "buyspa-ids.json";
    }
    if (p.endsWith("/cacheable/bv/statistics")) return "bv-statistics.json";
    if (p.endsWith("/cacheable/bv/reviews")) return "bv-reviews.json";
    if (p.includes("/getEddForProductsAndDeliveryModes")) return `edd-${q.get("postCode")}.json`;
    return undefined;
  })();
  if (!file) return new Response("not found", { status: 404 });
  try {
    return new Response(read(file), { status: 200 });
  } catch {
    return new Response("not found", { status: 404 });
  }
}) as typeof fetch;

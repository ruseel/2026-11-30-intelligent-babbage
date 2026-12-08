# Trade-in exchange API on samsung.com/us

The product pages (e.g. `/us/smartphones/galaxy-z-flip8/`) are AEM and never call the exchange API; only the Next.js buy page (`/us/smartphones/galaxy-z-flip8/buy/`) does, from `buy-spa/_next/static/chunks/pages/_app-*.js`.
It uses three endpoints under `https://p1.ecom.samsung.com/v1/exchange/api/usa/`: `check-imei` (POST), `get-questionnaire` (GET), and `trade-in/create-exchange` (POST with `device_id`, `offer_id`, `state`, `quantity`).
For phones, `create-exchange` fires on Add to cart / Continue when a trade-in is selected, not when the trade-in is picked; the T-Mobile IMEI flow (the only carrier with an IMEI quote flow) also calls it on "Get quote", after `check-imei` and `get-questionnaire`.
This library does not use these endpoints: trade-in prices come from `bridge-data?data_type=Offer,ExchangeDevices`, and the POST endpoints must not be called because they can create real exchange records.
Source: static reading of the buy-spa bundle on 2026-12-08 (no live network capture), so recheck when the bundle hash changes.

# Trade-in exchange API on samsung.com/us

The product pages (e.g. `/us/smartphones/galaxy-z-flip8/`) are AEM and never call the exchange API; only the Next.js buy page (`/us/smartphones/galaxy-z-flip8/buy/`) does, from `buy-spa/_next/static/chunks/pages/_app-*.js`.
It uses three endpoints under `https://p1.ecom.samsung.com/v1/exchange/api/usa/`: `check-imei` (POST), `get-questionnaire` (GET), and `trade-in/create-exchange` (POST with `device_id`, `offer_id`, `state`, `quantity`).
For phones, `create-exchange` fires on Add to cart / Continue when a trade-in is selected, not when the trade-in is picked; the T-Mobile IMEI flow (the only carrier with an IMEI quote flow) also calls it on "Get quote", after `check-imei` and `get-questionnaire`.
This library does not use these endpoints: trade-in prices come from `bridge-data?data_type=Offer,ExchangeDevices`, and the POST endpoints must not be called because they can create real exchange records.
Source: static reading of the buy-spa bundle on 2026-12-08 (no live network capture), so recheck when the bundle hash changes.

## Unverified naming hypothesis: GP and GPv2

GP may have meant "Global Platform", with GPv2 naming a later platform generation. This is an unverified hypothesis, not an established history. Its relationship to the `GPV` name is also unknown; do not expand GPV as "Global Platform v2" without explicit evidence.

The repository records Samsung page configuration names `gpvStoreDomain` and `newHybrisGpvTradein` in [the AEM + Toko site definitions](../packages/pi-durable-samsung/src/platforms/aem-toko/site.ts). [ExchangeAPI](../packages/pi-durable-samsung/src/platforms/aem-toko/exchange-api.ts) names the integration after its observed `/v1/exchange/api/…` path. That API path's `v1` does not establish the platform generation: a second-generation platform could expose a v1 API. `tradeIn.kind: "exchange-api"` identifies this integration, not a platform generation. Confirming the hypothesis requires an explicit naming definition or migration history from Samsung or an implementation partner.

## Country services compose ExchangeAPI

JP, UK, BE and NL services keep their AEM + Toko base class and each own an `ExchangeAPI<TDevice>`. They supply the endpoint settings, response schema, query aliases and their existing live cache. ExchangeAPI shares the GET request, SKU normalization, filtering and sorting. The country tools and their response field names stay unchanged; no POST endpoint is added.

| Countries | Device type | `discount_range` | `estimated_discount.exchange_discount` |
| --- | --- | --- | --- |
| JP | `ConditionExchangeDevice` | `recycle`, `fair`, `good`, `upto` | One amount |
| UK | `RangeExchangeDevice` | `min`, `max` | `min`, `max` |
| BE, NL | `FixedExchangeDevice` | `min`, `max` | One amount |

Each type is derived from the same schema used to validate incoming devices and describe tool output. A non-array response remains an upstream error. Entries missing required fields or not matching the configured shape are dropped, including shapes that the previous broad GPV parser accepted. Types describe the supported response contract; they do not prove that today's server still serves it.

The old `GpvSkuDevice` and `GpvAmount` exports are replaced by these device types and `ExchangeAmount`. Low-level callers use `ExchangeAPI.getSkuDevices` instead of the free `getSkuDevices` function; the capability guard is `isExchangeSite`. The broad optional-field device type and the old GPV helper module are removed.

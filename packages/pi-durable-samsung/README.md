# pi-durable-samsung

Lets a [pi-durable](https://www.npmjs.com/package/@earendil-works/pi-durable) agent answer questions about Samsung products
(find a product, read price and key facts, compare) from public samsung.com pages. Works as classic tools **and** from
**codemode** scripts (`await tools.samsung_search(...)`).

Built on the JSON endpoints the samsung.com/us buy pages actually call. They were captured with headless Chrome and traced
through the buy-spa bundles; see `research/ANALYSIS.md`. Type-checks and all tests pass offline (`bun run check && bun run test`).
A plain-fetch live check passed on 2026-11-25 (`bun run live`).

## How pi-durable / codemode loads "libraries" (verified in source)

Source: `packages/durable`, `packages/codemode` in https://github.com/badlogic/pi-mono (npm registry: `@earendil-works/pi-durable@1.6.0`).
Note `earendil-works/pi-durable` itself is not a public repo (404); the package docs link to `earendil-works/pi`.

- A codemode script runs in QuickJS. Per `packages/codemode/README.md`: *"Nothing else: no timers, fetch, process, require,
  modules, or WebAssembly."* A script cannot `import` a library. Its only capabilities are the injected **tools**
  (`tools.<name>(args)`), `text/image/exit/store/load`, and `searchTools/describeTool/describeNamespace`.
- So a "library for codemode" = a pi-durable **Extension** whose **tools** run on the host (Durable Object, where `fetch` works).
  `createCodemodeExtension()` (`packages/durable/src/codemode/codemode.ts`) exposes every callable tool of the conversation
  to scripts, each call a durable nested tool call, journaled so a script survives restarts.
- The model discovers the API from the `codemode` prompt section (`src/codemode/describe.ts`): TypeScript declarations
  rendered from each tool's `parameters` (input) and **`structuredOutputSchema`** (output; without it scripts get a string),
  grouped by the extension's **`namespace`** (`{ name, description, instructions? }`; instructions via `describeNamespace()`).
  Declarations beyond a 3000-token budget are found via `searchTools()`.
- Tool shape (`packages/durable/src/harness/types.ts`, `ToolRegistration`): `{ name, description, parameters (pi-schema),
  replay: "safe"|"unsafe", structuredOutputSchema?, callers?, deferred?, execute(args, api, context) }`; `execute` returns
  `{ output, structuredOutput, details }`. `defineTool` / `defineExtension` / `createRegistry().install()` register it.
  Schemas come from `@earendil-works/pi-schema` (`obj, str, int, arr, opt, ...`).
- Cloudflare: on Workers the QuickJS VM must run via `RemoteCodemodeSandbox` (`@earendil-works/pi-codemode/portable`) bound to a
  separately deployed sandbox Worker. See `examples/agent.ts` and `packages/codemode/README.md#usage-on-cloudflare-workers`.

## Layers

```
src/api/endpoints.ts   exact URL builders for the observed endpoints only
src/api/types.ts       response models from real samples (optional/uncertain fields marked)
src/core/              market-neutral infrastructure: http.ts SamsungHttpClient (URL allow-list, timeout, retry, limiter, optional cache),
                       ttl-cache, errors, limiter, observe
src/platforms/aem-toko/ AEM + Toko Commerce storefronts (jp, cn, ca) in the APIs' own field names: parseBcGroup (buy page
                       BC_GROUP), Toko products SIMPLE_INFO / stockinfo, ExchangeAPI trade-in sku-devices. Export "pi-durable-samsung/aem-toko".
                       site.ts: TradeInSupport is a discriminated union ({ kind: "exchange-api", origin, country } | { kind: "none", reason })
                       and AemTokoSite.tradeIn is required, so every market declares whether it has a trade-in quote tool (a missing
                       declaration is a compile error); ExchangeAPI only accepts a narrowed ExchangeSite. JP/UK/BE/NL services
                       compose ExchangeAPI with a response schema and their live cache; device types derive from those schemas.
                       Fixtures: scripts/make-aem-toko-fixtures.py. families.ts: sitemap.xml → b2c-sitemap.xml → im-sitemap.xml
                       plus the home page links (the JP/CN im-sitemaps leave out Z Flip8, Z Fold8 and S26); service.ts:
                       AemTokoService (search, getProduct = BC_GROUP + live Toko fields on Samsung.com SKUs); tools.ts.
src/markets/jp/        JpSamsungService (+ getTradeInDevices on GPV sku-devices), createJpSamsungExtension(): tools
                       samsung_jp_search / samsung_jp_get_product / samsung_jp_get_trade_in. Export "pi-durable-samsung/jp".
src/markets/cn/        CnSamsungService, createCnSamsungExtension(): samsung_cn_search / samsung_cn_get_product (no trade-in:
                       samsung.com.cn has no price map). Export "pi-durable-samsung/cn".
src/markets/ca/        CaSamsungService, createCaSamsungExtension(): samsung_ca_search / samsung_ca_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_ca_search_sku_pages / samsung_ca_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A, S FE: schema.org Product offer + Toko live).
                       CAD before sales tax. No trade-in: CA values only come from servicesv2. Export "pi-durable-samsung/ca".
src/markets/ca_fr/     CaFrSamsungService, createCaFrSamsungExtension(): samsung_ca_fr_search / samsung_ca_fr_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_ca_fr_search_sku_pages / samsung_ca_fr_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A57/A17 5G: schema.org Product offer + Toko live).
                       French mirror of the same Canadian store as ca (same SKUs, CAD prices and stock; fr-CA, French colour names).
                       CAD before sales tax. No trade-in: ca_fr is not in newHybrisGpvTradein, GPV can/ca_fr is 404.
                       Export "pi-durable-samsung/ca_fr".
src/markets/fr/        FrSamsungService, createFrSamsungExtension(): samsung_fr_search / samsung_fr_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_fr_search_sku_pages / samsung_fr_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live, unlike DE).
                       EUR including 20 % VAT. No trade-in: FR values only come from servicesv2. Export "pi-durable-samsung/fr".
src/markets/il/        IlSamsungService, createIlSamsungExtension(): samsung_il_search / samsung_il_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_il_search_sku_pages / samsung_il_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no
                       Toko entry, like DE/IT; Galaxy A57 5G: schema.org Product offer + Toko live). ILS including 18 % VAT.
                       The Flip8 Pink and the S26 FE Pistachio 128/512 GB have no online price. No trade-in: IL values only
                       come from servicesv2. Export "pi-durable-samsung/il".
src/markets/in/        InSamsungService, createInSamsungExtension(): samsung_in_search / samsung_in_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_in_search_sku_pages / samsung_in_get_sku_page
                       for per-SKU pages (Galaxy A57 5G: schema.org Product offer ₹63,999; Toko does not know the INS-suffixed
                       sitemap codes, so no live fields there). INR including 18 % GST. Toko lives on the p1-smi CDN host
                       (api.shop.samsung.com/.../v2/in is a 403). No trade-in: IN values only come from servicesv2.
                       The Flip8 buy page carries no per-SKU price and Toko answers skeleton entries for its SKUs.
                       Export "pi-durable-samsung/in".
src/markets/it/        ItSamsungService, createItSamsungExtension(): samsung_it_search / samsung_it_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_it_search_sku_pages / samsung_it_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no
                       Toko entry, like DE). EUR including 22 % VAT. No trade-in: IT values only come from servicesv2.
                       Export "pi-durable-samsung/it".
src/markets/au/        AuSamsungService, createAuSamsungExtension(): samsung_au_search / samsung_au_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a57/buy/ in im-sitemap.xml), samsung_au_search_sku_pages / samsung_au_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no
                       Toko entry, like IT/DE). AUD including 10 % GST. Only one Flip8 SKU is priced (Mint 256 GB, $1,949,
                       low stock); the other seven have no online price. No trade-in: AU values only come from servicesv2.
                       Export "pi-durable-samsung/au".
src/markets/sg/        SgSamsungService, createSgSamsungExtension(): samsung_sg_search / samsung_sg_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a57/buy/ in im-sitemap.xml), samsung_sg_search_sku_pages / samsung_sg_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: unlike DE/IT/AU it HAS online prices —
                       Black, Gray and Blue 128 GB are $428 in Toko, the saleable Blue page SM-A176BZBJXSP embeds a
                       schema.org offer; a second Blue code SM-A176BZBHXSP is $328 in Toko but its page is not saleable).
                       SGD including 9 % GST. Five of the eight Flip8 SKUs are priced (Mint 256 GB $1,678, out of stock;
                       Graphite and Cream 256/512 GB $1,678/$1,978); Mint 512 GB and both Pink SKUs have no online price.
                       No trade-in: SG values only come from servicesv2. Export "pi-durable-samsung/sg".
src/markets/tr/        TrSamsungService, createTrSamsungExtension(): samsung_tr_search / samsung_tr_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_tr_search_sku_pages / samsung_tr_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits under /galaxy-a/ and is listed
                       in im-sitemap.xml; Galaxy A17 5G: schema.org Product offer + Toko live for most variants, unlike DE/IT).
                       TRY including 20 % KDV. Toko lives on the p1-smi CDN host (like IN). No trade-in: TR values only come
                       from servicesv2. Export "pi-durable-samsung/tr".
src/markets/id/        IdSamsungService, createIdSamsungExtension(): samsung_id_search / samsung_id_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a57/buy/ in im-sitemap.xml), samsung_id_search_sku_pages / samsung_id_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no
                       Toko entry, like DE/IT; Galaxy A57 5G: its family buy page carries no prices at all, so prices come from
                       Toko through the per-SKU pages). IDR including 11 % PPN. Toko lives on api.shop.samsung.com (the p1-smi
                       CDN host answers 400 for /v2/id). Only Cream 256 GB of the Flip8 is priced (19.999.000 Rp, out of stock);
                       the other three 256 GB colours have no online price. No trade-in: ID values only come from servicesv2.
                       Export "pi-durable-samsung/id".
src/markets/es/        EsSamsungService, createEsSamsungExtension(): samsung_es_search / samsung_es_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_es_search_sku_pages / samsung_es_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer of 319 € but out of stock
                       and no Toko entry, unlike IT/DE). EUR including 21 % VAT. No trade-in: ES values only come from servicesv2.
                       Export "pi-durable-samsung/es".
src/markets/sa/        SaSamsungService, createSaSamsungExtension(): samsung_sa_search / samsung_sa_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 in top_sitemap.xml, the Galaxy A57 page at /smartphones/galaxy-a/
                       galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_sa_search_sku_pages / samsung_sa_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no
                       Toko entry, like DE/IT). SAR including 15 % VAT. The site is in Arabic (English mirror at /sa_en/).
                       No online price at all for the Flip8 (BC_GROUP and Toko both empty), the S26 256 GB or the A17 5G; the
                       S26 FE has promotion prices. No trade-in: SA values only come from servicesv2.
                       Export "pi-durable-samsung/sa".
src/markets/sa_en/     SaEnSamsungService, createSaEnSamsungExtension(): samsung_sa_en_search / samsung_sa_en_get_product
                       for family buy pages (BC_GROUP; Flip8 / S26 in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_sa_en_search_sku_pages /
                       samsung_sa_en_get_sku_page for models sold from per-SKU pages only (Galaxy A17 5G: schema.org
                       Product with a sku but no offer and no Toko entry, like DE/IT). SAR including 15 % VAT. The site
                       is the English mirror of the Saudi store at /sa_en/, with its own Toko store code sa_en serving
                       the same catalog (all 75 buy-page SKUs identical in code, price, promo, currency and stock).
                       No online price at all for the Flip8 (BC_GROUP and Toko both empty), the S26 256 GB or the A17 5G;
                       the S26 FE has promotion prices. No trade-in: SA_EN values only come from servicesv2.
                       Export "pi-durable-samsung/sa_en".
src/markets/mx/        MxSamsungService, createMxSamsungExtension(): samsung_mx_search / samsung_mx_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_mx_search_sku_pages / samsung_mx_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A57 5G and Galaxy A17 5G: schema.org Product with a sku
                       but no offer; Toko lists the codes but outOfStock). MXN including 16 % IVA. No trade-in: MX values only
                       come from servicesv2. The S26/S26+ have no page price (only the S26 FE 256 GB is priced, $19,299) and no
                       promotionPrice was found on any live-checked MX SKU. Export "pi-durable-samsung/mx".
src/markets/ch/        ChSamsungService, createChSamsungExtension(): samsung_ch_search / samsung_ch_get_product for family buy
                       galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_ch_search_sku_pages / samsung_ch_get_sku_page
                       Toko entry, like DE/IT). CHF including 8.1 % VAT (plus the absolute ch-weee-tax 0.19 and ch-copy-tax
                       4.56). The site is in German (French mirror at /ch_fr/; /ch_de/ and /ch_it/ are 404s).
                       No online price for the Flip8 Mint (either storage), Pink 256 GB, several S26+ variants, S26 FE Blueberry
                       128 GB, any A57 5G 128 GB variant or the A17 5G; the S26 FE has promotion prices. The A57 5G 128 GB
                       per-SKU pages carry stray JSON-LD offers (320.93–419 CHF) with an empty list price, which are not shop
                       prices. No trade-in: CH values only come from servicesv2.
                       Export "pi-durable-samsung/ch".
src/markets/ch_fr/     ChFrSamsungService, createChFrSamsungExtension(): samsung_ch_fr_search / samsung_ch_fr_get_product for
                       family buy pages (BC_GROUP; families listed in top_sitemap.xml, the Galaxy A57 5G buy page under
                       /smartphones/galaxy-a/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_ch_fr_search_sku_pages /
                       samsung_ch_fr_get_sku_page for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product
                       with a sku but no offer, and no Toko entry, like DE/IT). The French mirror of the same Swiss store as
                       /ch/: same model codes, same CHF prices and same Toko data (Toko answers under /v2/ch_fr/ identically
                       to /v2/ch/), only the page language is French (fr-CH). CHF including 8.1 % VAT (plus the absolute
                       ch-weee-tax 0.19 and ch-copy-tax 4.56 or 5.32 depending on the SKU). No online price for the Flip8
                       Mint (either storage), Pink 256 GB, several S26+ variants, S26 FE Blueberry 128 GB, any A57 5G 128 GB
                       variant or the A17 5G; the S26 FE has promotion prices. The A57 5G 128 GB per-SKU pages carry stray
                       JSON-LD offers (320.93–419 CHF) with an empty list price, which are not shop prices. No trade-in:
                       ch_fr values only come from servicesv2.
                       Export "pi-durable-samsung/ch_fr".
src/markets/se/        SeSamsungService, createSeSamsungExtension(): samsung_se_search / samsung_se_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_se_search_sku_pages / samsung_se_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits under /galaxy-a/ and is listed
                       in im-sitemap.xml; Galaxy A17 5G: schema.org Product offer + Toko live for the 128 GB variants, unlike DE/IT).
                       SEK including 25 % moms. Toko lives on api.shop.samsung.com (unlike TR/IN). No trade-in: SE values only come
                       from servicesv2. Export "pi-durable-samsung/se".
src/markets/ae/        AeSamsungService, createAeSamsungExtension(): samsung_ae_search / samsung_ae_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 listed in top_sitemap.xml, the Galaxy A57 5G page at
                       /smartphones/galaxy-a/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_ae_search_sku_pages / samsung_ae_get_sku_page
                       Toko entry, like IT/DE; the Navy 128 GB A57 per-SKU page carries no sku at all in its JSON-LD). AED including
                       5 % VAT. Flip8 512 GB Mint/Graphite/Cream 5,499 AED in stock; S26+ 512 GB (OMEA codes) 5,499 AED, S26 512 GB
                       (PMEA) only Silver Shadow priced, 4,799 AED out of stock. No trade-in: AE values only come from servicesv2.
                       Export "pi-durable-samsung/ae".
src/markets/ae_ar/     AeArSamsungService, createAeArSamsungExtension(): the Arabic mirror of the Gulf store
                       (samsung_ae_ar_search / samsung_ae_ar_get_product / samsung_ae_ar_search_sku_pages /
                       samsung_ae_ar_get_sku_page). Same store, same prices and stock as AE — a programmatic diff of
                       (code, price, promotionPrice, currency, stock) across 69 SKUs on the Flip8 / S26 / S26 Ultra /
                       A57 buy pages found 0 differences; only BC_GROUP groupId and the Arabic option displayNames
                       differ. Toko answers on its own store code v2/ae_ar (formattedValue "5٬499.00 د.إ"). One
                       difference from AE: the Arabic S26 FE per-SKU page carries a sku but no offer at all (AE's
                       carries the 3,059 AED offer), so the FE price comes from the buy page and Toko. AED including
                       5 % VAT. No trade-in: AE_AR values only come from servicesv2. Export "pi-durable-samsung/ae_ar".
src/markets/no/        NoSamsungService, createNoSamsungExtension(): samsung_no_search / samsung_no_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml), samsung_no_search_sku_pages /
                       samsung_no_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits
                       under /galaxy-a/ and is listed in im-sitemap.xml; Galaxy A17 5G: 128 GB priced at 3.490 kr, 256 GB
                       with no online price). NOK including 25 % VAT. Toko lives on api.shop.samsung.com (the p1-smi CDN
                       host answers 400 for /v2/no). No trade-in: NO values only come from servicesv2. Export
                       "pi-durable-samsung/no".
src/markets/dk/        DkSamsungService, createDkSamsungExtension(): samsung_dk_search / samsung_dk_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml), samsung_dk_search_sku_pages /
                       samsung_dk_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits
                       under /galaxy-a/ and is listed in im-sitemap.xml; Galaxy A17 5G: 128 GB priced at 2.399 kr, 256 GB
                       with no online price). DKK including 25 % moms. Toko lives on api.shop.samsung.com (the p1-smi CDN
                       host answers 400 for /v2/dk). No trade-in: DK values only come from servicesv2. Export
                       "pi-durable-samsung/dk".
src/markets/fi/        FiSamsungService, createFiSamsungExtension(): samsung_fi_search / samsung_fi_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml), samsung_fi_search_sku_pages /
                       samsung_fi_get_sku_page for models sold from per-SKU pages only (Galaxy A17 5G: no family buy page, 404)
src/markets/za/        ZaSamsungService, createZaSamsungExtension(): samsung_za_search / samsung_za_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_za_search_sku_pages / samsung_za_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live,
                       unlike DE/IT/AU; Galaxy S26 FE Graphite 256 GB: no price on the buy page, Toko lists it in stock
                       while its JSON-LD says out of stock). ZAR including 15 % VAT. Toko lives on api.shop.samsung.com
                       (the p1-smi CDN host answers the same entries). Only 256 GB of the Flip8 is sold (R 26,999 /
                       R 24,999 on promotion, Mint low stock); the S26+ and S26 512 GB have no online price at all.
                       No trade-in: ZA values only come from servicesv2. Export "pi-durable-samsung/za".
src/markets/ro/        RoSamsungService, createRoSamsungExtension(): samsung_ro_search / samsung_ro_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra listed in top_sitemap.xml), samsung_ro_search_sku_pages /
                       samsung_ro_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits
                       under /galaxy-a/ and is listed in im-sitemap.xml; Galaxy A17 5G: 128 GB priced at 1.599 lei, 256 GB
                       with no online price). RON including 21 % VAT (plus ro-weee-tax 0.1 absolute). Toko lives on
                       api.shop.samsung.com (the p1-smi CDN host answers 400 for /v2/ro). No trade-in: RO values only come
                       from servicesv2. Export "pi-durable-samsung/ro".
src/markets/uk/        UkSamsungService, createUkSamsungExtension(): samsung_uk_search / samsung_uk_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_uk_search_sku_pages / samsung_uk_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17: schema.org Product offer + Toko live), and
                       samsung_uk_get_trade_in on the GPV sku-devices price map (discount_range min/max, not JP's condition
                       tiers). GBP including 20 % VAT. Export "pi-durable-samsung/uk".
src/markets/pl/        PlSamsungService, createPlSamsungExtension(): samsung_pl_search / samsung_pl_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml, the Galaxy A57 5G buy page under /galaxy-a/ in
                       im-sitemap.xml), samsung_pl_search_sku_pages / samsung_pl_get_sku_page for models sold from per-SKU
                       pages only (Galaxy A17 5G; Galaxy Z Flip9 is not sold). PLN including 23 % VAT. Every checked PL SKU
                       has a promotion price below its list price. No trade-in: PL values only come from the buy page's
                       interactive flow (GPV pol/pl answers 404); the pages carry only a general Program Odkup notice (up to
                       3,000 zł). Export "pi-durable-samsung/pl".
src/platforms/vtex/    VTEX storefronts (br) in the catalog API's own field names: shop sitemap product list, PDP pages
                       (productId + Troca Smart maximum from the runtime JSON), public catalog search API
                       (fq=productId: / fq=alternateIds_RefId:). Export "pi-durable-samsung/vtex".
src/markets/br/        BrSamsungService, createBrSamsungExtension(): samsung_br_search / samsung_br_get_product for shop
src/markets/ar/        ArSamsungService, createArSamsungExtension(): samsung_ar_search / samsung_ar_get_product (VTEX, shop.samsung.com/ar)
                       products (one product per storage variant; prices from the catalog API, trade-in notice from the
                       PDP). BRL consumer prices with Brazilian taxes embedded (no VAT breakdown); Pix at sight is 10 %
                       below the card price. No trade-in tool: only the PDP's general Troca Smart maximum is public.
                       Export "pi-durable-samsung/br".
src/platforms/magento/ Magento storefronts (latin, py) in the shop's own field names: the category page's data-model* listing
                       attributes, PDP data-price-amount final/old prices (the newline between amount and type), the
                       jsonConfig swatch colours (store spelling, some with a trailing dot) and the AEC.CONFIGURABLE_SIMPLES
                       per-SKU names, the catalogsearch result page for model-code lookups. Export "pi-durable-samsung/magento".
src/markets/latin/     LatinSamsungService, createLatinSamsungExtension(): samsung_latin_search / samsung_latin_get_product /
                       samsung_latin_get_trade_in / samsung_latin_get_sku_page (Magento, shop.samsung.com/latin/ecu/ec,
                       the Ecuador view of the 9-country Latin America shop; samsung.com/latin is an AEM brochure with no
                       buy pages and Toko answers 503). One product is one storage variant; the S26 (galaxy-s26-5g-512gb-ec)
                       and S26+ (galaxy-s26-5g-512gb) slugs differ only by the -ec suffix and search disambiguates by the
                       raw query (ultra/plus, or the base variant when neither is named). USD including IVA (condiciones-de-compra).
                       Trade-in quotes from the PDP's Rapicart trade-in table (price_trade_in + unique_bonus per old device;
                       164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs, none on Flip8/Fold8/Fold8 Ultra/A27). The S26 FE,
                       Galaxy Z Flip9 and Galaxy A17 are not sold in the Ecuador store. Export "pi-durable-samsung/latin".
src/markets/py/        PySamsungService, createPySamsungExtension(): samsung_py_search / samsung_py_get_product /
                       samsung_py_get_sku_page (Magento, shop.samsung.com/latin/py, "Tienda Samsung Paraguay";
                       samsung.com/py is an AEM brochure/Where-To-Buy site with no prices and Toko answers 503).
                       The shop home page is the index (category pages are JS shells; non-phones filtered out);
                       PDPs carry data-product-sku="SM-…-PY-1", AEC.SUPER colours and PYG prices including
                       10 % IVA. No trade-in tool and no cuotas: PDPs declare trade-in_no, declared as
                       tradeIn { kind: "none" } in MAGENTO_SITES.py. The Galaxy S26 is not sold (PDP 404);
                       every sampled PDP said "Sin Stock" on 2026-12-15. Export "pi-durable-samsung/py".
src/markets/iran/      Type-only: confirmed brochure-only (checked live 2026-12-15), IranOnlineStore = never.
                       Export "pi-durable-samsung/iran".
src/markets/ru/        Type-only: suspended store shell (checked live 2026-12-15), RuOnlineStore = SuspendedSite,
                       RuSamsungService = never. Export "pi-durable-samsung/ru".
src/visit-locations.ts All 91 Samsung Visit Locations codes (read live 2026-12-15), each mapped exactly once to a
                       storefront platform, brochure-only (18) or suspended (ru); Record<VisitLocationCode, …>
                       completeness is compile-time. Exported from the package root.
src/markets/nl/        NlSamsungService, createNlSamsungExtension(): samsung_nl_search / samsung_nl_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_nl_search_sku_pages / samsung_nl_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live, like FR;
                       the A17 family buy page is a 404), and samsung_nl_get_trade_in on the GPV sku-devices price map
                       (discount_range min/max like UK, but estimated_discount.exchange_discount is a single amount, €0 for
                       every device). EUR including 21 % VAT (plus a nl-copy-tax 5.7 absolute entry in taxInfos). Toko lives
                       on api.shop.samsung.com (the p1-smi CDN host is a 400 for nl). Export "pi-durable-samsung/nl".
src/markets/co/        CoSamsungService, createCoSamsungExtension(): samsung_co_search / samsung_co_get_product for family buy
                       pages (BC_GROUP; the S26 family is listed only in top_sitemap.xml), samsung_co_search_sku_pages /
                       samsung_co_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G: schema.org Product
                       offer + Toko live; the A17 per-SKU pages are in no sitemap and not linked from the home page, so the
                       tools cannot reach them). The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Colombia at all. COP
                       including 19 % IVA (co-vat-tax 19). No trade-in tool: CO values only come from servicesv2; the S26
                       page carries only the general "Estreno y Entrego" notice (up to $2.561.200). The page's
                       promotionPrice equals its list price while Toko's is lower. Export "pi-durable-samsung/co".
src/markets/be/        BeSamsungService, createBeSamsungExtension(): samsung_be_search / samsung_be_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml), samsung_be_search_sku_pages / samsung_be_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live, like NL;
                       the A17 family buy page is a 404), and samsung_be_get_trade_in on the GPV sku-devices price map
                       (discount_range min/max like UK, but estimated_discount.exchange_discount is a single amount, €0 for
                       every device). EUR including 21 % VAT (taxInfos: be-vat-tax 21, plus be-copy-tax 4.3, be-environmental-tax
                       0.12 and be-battery-tax 0.08/0.18 absolute entries). Toko lives on api.shop.samsung.com (the p1-smi CDN
                       host is a 400 for be). The storefront has two languages (nl-BE at samsung.com/be/, fr-BE at
                       samsung.com/be_fr/); the baseline is Dutch. The French storefront is its own suite (src/markets/be_fr/): same SKUs and
                       prices, French labels, but no trade-in tool — GPV bel/be_fr and gbr/be_fr both answer 404, so the Dutch storefront's
                       bel/be price map must never be quoted as a be_fr quote. Export "pi-durable-samsung/be" and "pi-durable-samsung/be_fr".
src/platforms/shop/    Samsung Shop storefronts (ie) in the page's own field names: shop sitemap product list
                       (xmlsitemap/products<N>), per-variant product pages (schema.org Product JSON-LD for price,
                       currency, availability and SKU; the price block for Was/Save/Now, cashback and the trade-in
                       maximum; Humm finance plans; colour and memory selectors). Export "pi-durable-samsung/shop".
src/markets/ie/        IeSamsungService, createIeSamsungExtension(): samsung_ie_search / samsung_ie_get_product for shop
                       products (one product per colour × storage variant; prices from the product page itself, no
                       catalog API). EUR consumer prices including 23 % VAT. Cashback is claimed off-site after
                       purchase; the Flip8 256 GB is in stock in every colour, the S26+ 256 GB is out of stock in
                       every colour, and the A17 5G has an online price (€209, was €309) with Black and Grey out of
                       stock. No trade-in tool: only the page's general trade-in maximum is public (GPV has no IE
                       price map). Export "pi-durable-samsung/ie".
src/markets/at/        AtSamsungService, createAtSamsungExtension(): samsung_at_search / samsung_at_get_product for family buy
                       pages (BC_GROUP; families listed in top_sitemap.xml, the Galaxy A57 page under /galaxy-a/ in
                       im-sitemap.xml), samsung_at_search_sku_pages / samsung_at_get_sku_page for models sold from per-SKU
                       pages only (Galaxy A17 5G: schema.org Product with a sku but no offer and no Toko price, like DE/IT).
                       EUR including 20 % VAT (Toko taxInfos at-gst-tax 20). A promotion is running: every checked SKU has a
                       promotionPrice below its list price. Unpriced S26+ 256 GB SKUs get Toko skeleton entries (no price),
                       unlike NL's ARCHIVED entries. No trade-in: AT is not in the buy pages' newHybrisGpvTradein list and the
                       checked buy pages carry no tradeInText at all. Export "pi-durable-samsung/at".
src/markets/ph/        PhSamsungService, createPhSamsungExtension(): samsung_ph_search / samsung_ph_get_product for family buy
                       pages (BC_GROUP; Flip8/S26/S26 Ultra in top_sitemap.xml, A57 at /smartphones/galaxy-a57/buy/ in
                       im-sitemap.xml, like AU) and samsung_ph_search_sku_pages / samsung_ph_get_sku_page for models sold
                       from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live, like FR/TR — Black
                       128 GB ₱16,490, inStock; the A17 family buy page is a 404). No trade-in tool: PH is not in the
                       buy pages' newHybrisGpvTradein list and GPV sku-devices phl/ph and gbr/ph are 404s. PHP including
                       12 % VAT (Toko taxInfos ph-vat-tax 12). Many SKUs have no page price and Toko returns skeletons
                       for them (Flip8 Mint 256 GB; every S26/S26+ SKU except Silver Shadow 512 GB). Export
                       "pi-durable-samsung/ph".
src/markets/vn/        VnSamsungService, createVnSamsungExtension(): samsung_vn_search / samsung_vn_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 listed in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a57/buy/ in im-sitemap.xml), samsung_vn_search_sku_pages / samsung_vn_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live for none
                       of the checked codes, like TR's A17 in reverse; the A17 family buy page is a 404). VND including 8 %
                       VAT (taxInfos vn-vat-tax-new-8% 8.0). Toko lives on api.shop.samsung.com (the p1-smi CDN host answers
                       InvalidResourceError for vn, like NL). No trade-in: VN values only come from servicesv2; GPV answers
                       404 for vn. The S26 FE per-SKU page has no schema.org Product with a sku (getSkuPage throws no_data).
                       Export "pi-durable-samsung/vn".
src/markets/my/        MySamsungService, createMySamsungExtension(): samsung_my_search / samsung_my_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 listed in top_sitemap.xml, the Galaxy A57 page at
                       /smartphones/galaxy-a57/buy/ in im-sitemap.xml), samsung_my_search_sku_pages / samsung_my_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no
                       offer and no Toko entry, like ID; the A17 family buy page is a 404). MYR, tax included
                       (taxInfos my-gst-tax 0, no separable tax). Toko lives on api.shop.samsung.com (the p1-smi CDN
                       host answers 400 for /v2/my, like SG). No trade-in: MY values only come from servicesv2; GPV
                       answers 404 for my. The S26 FE per-SKU page has no schema.org Product with a sku (getSkuPage
                       throws no_data). Export "pi-durable-samsung/my".
src/markets/hk/        HkSamsungService, createHkSamsungExtension(): samsung_hk_search / samsung_hk_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra in top_sitemap.xml, the Galaxy A57 5G page at the flat
                       /smartphones/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_hk_search_sku_pages / samsung_hk_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer HK$2,498 + Toko live,
                       unlike DE/IT/AU; the A17 family buy page is a 404). HKD with no sales tax (hk-gst-tax 0). The site is in
                       Traditional Chinese (the English mirror is its own market, samsung_hk_en_*, see hk_en below). No Galaxy S26 FE in Hong Kong. No trade-in:
                       HK values only come from servicesv2; GPV sku-devices hkg/hk is a 404. Export "pi-durable-samsung/hk".
src/markets/hk_en/     HkEnSamsungService, createHkEnSamsungExtension(): samsung_hk_en_search / samsung_hk_en_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra in top_sitemap.xml, the Galaxy A57 5G page at the flat
                       /smartphones/galaxy-a57-5g/buy/ in im-sitemap.xml), samsung_hk_en_search_sku_pages / samsung_hk_en_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer HK$2,498 + Toko live,
                       unlike DE/IT/AU; the A17 family buy page is a 404). HKD with no sales tax (hk-gst-tax 0). The site is the
                       English mirror of samsung.com/hk: same store, same prices and stock, Toko at /v2/hk_en. No Galaxy S26 FE
                       in Hong Kong. No trade-in: HK_EN values only come from servicesv2; GPV sku-devices hkg/hk_en and gbr/hk_en
                       are 404s. Export "pi-durable-samsung/hk_en".
src/markets/tw/        TwSamsungService, createTwSamsungExtension(): samsung_tw_search / samsung_tw_get_product for family buy
                       pages (BC_GROUP; Flip8 / S26 / S26 Ultra in top_sitemap.xml; S26+ and S26 FE are OPT-015 model
                       options of the galaxy-s26 page), samsung_tw_search_sku_pages / samsung_tw_get_sku_page for models
                       sold from per-SKU pages only (Galaxy A57 5G: schema.org Product offer NT$22,490 + Toko live;
                       Galaxy A17 5G: schema.org Product offer NT$11,490 + Toko live; both family buy pages are 404s).
                       TWD with 5% VAT included (taxInfos tw-vat-tax 5 on every SKU; no promotion price on any SKU).
                       The site is in Traditional Chinese. No Galaxy Z Flip9 in Taiwan. No trade-in: TW values only come
                       from servicesv2; GPV sku-devices twn/tw is a 404 (TradeInDeviceNotFound) and gbr/tw a 404.
                       Export "pi-durable-samsung/tw".
src/markets/pk/        PkSamsungService, createPkSamsungExtension(): samsung_pk_search / samsung_pk_get_product for family buy
                       pages (BC_GROUP; family buy pages listed in im-sitemap.xml, not top_sitemap.xml), samsung_pk_search_sku_pages / samsung_pk_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A57 5G: its buy page sits under /galaxy-a/ and is listed
                       in im-sitemap.xml; Galaxy A17 5G: schema.org Product offer + Toko live, like FR; Galaxy S26 FE: per-SKU
                       offer price is the promotion price). PKR including 17 % GST (taxInfos pk-gst-tax 17 where Toko carries
                       it; empty on every A57 SKU and on an arbitrary subset of S26 SKUs). No trade-in: PK values only come
                       from servicesv2; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see
                       site.ts TradeInSupport). The Flip8 is not sold at all; the newest Flip sold is the Flip6, from
                       per-SKU pages. Export "pi-durable-samsung/pk".
src/markets/th/        ThSamsungService, createThSamsungExtension(): samsung_th_search / samsung_th_get_product for family buy
                       pages (BC_GROUP), samsung_th_search_sku_pages / samsung_th_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G: schema.org Product offer ฿10,999 + Toko live for 128 GB; the 256 GB
                       per-SKU page has a JSON-LD offer of ฿9,999 but no Toko entry, so it is not quoted as a price; Galaxy S26 FE:
                       per-SKU offer price is the promotion price; Galaxy A57 storage is shown as "8 GB | 256 GB"). THB including
                       7 % VAT (taxInfos th-vat-tax 7). No trade-in: TH values only come from servicesv2; GPV sku-devices tha/th
                       is a 404; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see
                       site.ts TradeInSupport). The Flip9 is not sold. Export "pi-durable-samsung/th".
src/markets/cz/        CzSamsungService, createCzSamsungExtension(): samsung_cz_search / samsung_cz_get_product for family buy
                       pages (BC_GROUP; family buy pages listed in im-sitemap.xml, not top_sitemap.xml), samsung_cz_search_sku_pages / samsung_cz_get_sku_page
                       for models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer + Toko live for Black
                       and Blue, like FR; Gray has no offer at all and Toko does not know its code; Galaxy S26 FE: per-SKU
                       offer price is the promotion price). CZK including 21 % VAT (cz-vat-tax 21; A57 and A17 SKUs also
                       carry cz-weee-tax 2.38 absolute). No trade-in: CZ values only come from servicesv2; the absence is
                       declared as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The S26+
                       has no family buy page (sold as a model option on the galaxy-s26 page); the Flip9 is not sold.
                       Export "pi-durable-samsung/cz".
src/markets/pe/        PeSamsungService, createPeSamsungExtension(): samsung_pe_search / samsung_pe_get_product for family buy
                       pages (BC_GROUP; the S26 / S26 Ultra buy pages are listed only in top_sitemap.xml), samsung_pe_search_sku_pages /
                       samsung_pe_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G and Galaxy A17, all
                       of whose per-SKU pages are in im-sitemap.xml; the A17 sold in Peru is the 4G model and there is no
                       128 GB A17 or A57 variant; the A57 Navy 256 GB page embeds no schema.org Product, so get_sku_page
                       answers no_data for it). Only ten of the S26 page's 25 SKUs carry a page price (S26 512 GB S/ 5,599.01,
                       S26 FE 128/256 GB S/ 3,399/3,799); the page carries no promotionPrice at all. PEN including 18 % IGV
                       (pe-vat-tax 18). No trade-in: PE values only come from servicesv2; the S26 page carries only the
                       general "Plan Canje Galaxy" notice (up to S/ 3,180). The Galaxy Z Flip8 and Galaxy Z Flip9 are not
                       sold in Peru at all. Export "pi-durable-samsung/pe".
src/markets/n_africa/ NAfricaSamsungService, createNAfricaSamsungExtension(): samsung_n_africa_search / samsung_n_africa_get_product for family buy
                        pages (BC_GROUP; the S26 / S26 Ultra buy pages are listed only in top_sitemap.xml), samsung_n_africa_search_sku_pages /
                        samsung_n_africa_get_sku_page for models sold from per-SKU pages only (Galaxy A57 5G and Galaxy A17, all
                        of whose per-SKU pages are in im-sitemap.xml; the A17 has no family buy page; the S26 FE has none either,
                        sold as an OPT-015 model option of the galaxy-s26 page). The storefront is shared (Algérie, Maroc, Tunisie
                        all link to samsung.com/n_africa) but the store is Morocco's: prices in MAD (not DZD), Toko store code ma
                        (site.tokoSiteCode), ma-vat-tax 20. No trade-in: GPV mar/dza/tun/gbr sku-devices are 404s; the absence is
                        declared as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8 and
                        Flip9 are not sold; the newest Flip listed is the Flip6 (buy URL 301, no prices). Export "pi-durable-samsung/n_africa".
src/markets/eg/        EgSamsungService, createEgSamsungExtension(): samsung_eg_search / samsung_eg_get_product for family buy
                       pages (BC_GROUP; flagship family buy pages listed only in top_sitemap.xml, the Galaxy A57 5G page
                       under /galaxy-a/ in im-sitemap.xml), samsung_eg_search_sku_pages / samsung_eg_get_sku_page for
                       models sold from per-SKU pages only (Galaxy A17 5G: schema.org Product offer 23,850 EGP + Toko live;
                       Galaxy S26 FE: per-SKU offer price is the list price, inStock; Galaxy A57 Navy: Product with no
                       offer, and Toko carries no entry at all for the unpriced SKUs — a codeless entry, not ARCHIVED).
                       EGP including 14 % VAT (taxInfos eg-vat-tax 14 on every priced SKU). The site is in Arabic (ar-EG,
                       RTL); there is no English mirror. No promotion price anywhere. No trade-in: EG values only come
                       from servicesv2; GPV sku-devices egy/eg is a 404 and gbr/eg a 403; the absence is declared as
                       tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8 and Flip9
                       are not sold at all; the newest Flip with a buy page is the Flip5 (every SKU unpriced). Export
                       "pi-durable-samsung/eg".
src/markets/cl/        ClSamsungService, createClSamsungExtension(): samsung_cl_search / samsung_cl_get_product for family buy
                       pages (BC_GROUP), samsung_cl_search_sku_pages / samsung_cl_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A57 5G: $659.989 at 128 GB, $749.990 at 256 GB, all four colours in
                       stock — but its per-SKU pages carry no schema.org Product, so get_sku_page answers no_data for
                       A57 codes and the price lives only in Toko; Galaxy A17 5G: $299.989 at 128 GB, $479.990 at 256 GB, per-SKU pages with schema.org offers; Gray 256 GB has no per-SKU page
                       and Toko answers a skeleton entry for its code. Galaxy S26 FE is an OPT-015 option of the
                       galaxy-s26 page). CLP including 19 % IVA (taxInfos cl-vat-tax 19); no promotion is running
                       (Toko promotionPrice is null on every checked SKU). No trade-in: CL values only come from
                       servicesv2; GPV sku-devices chl/cl and gbr/cl are 404s; the absence is declared as tradeIn
                       { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8 and Flip9 are
                       not sold; the current Flip model is the Flip7, whose BC_GROUP carries no prices (Toko lists it
                       as ARCHIVED, outOfStock). Export "pi-durable-samsung/cl".
src/markets/pt/        PtSamsungService, createPtSamsungExtension(): samsung_pt_search / samsung_pt_get_product for family buy
                        pages (BC_GROUP), samsung_pt_search_sku_pages / samsung_pt_get_sku_page for models sold from
                        per-SKU pages only (Galaxy A17 LTE, SM-A175F, not A17 5G: per-SKU pages only, no family buy page;
                        Galaxy S26 FE: OPT-015 option of the galaxy-s26 page, no 128 GB in Portugal). EUR including
                        23 % VAT (pt-vat-tax 23) plus an absolute 15 € copyright tax (pt-copyright-tax 15) on every
                        priced SKU. No trade-in: GPV sku-devices prt/pt and gbr/pt are 404s; the absence is declared as
                        tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip9 is not
                        sold; the current Flip model is the Flip8. Export "pi-durable-samsung/pt".
src/markets/kz/        KzSamsungService, createKzSamsungExtension(): samsung_kz_search / samsung_kz_get_product for family buy
                       pages (BC_GROUP), samsung_kz_search_sku_pages / samsung_kz_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: schema.org Product with a sku but no offer; Toko lists four codes ARCHIVED,
                       128 GB 139,990 ₸ / 256 GB 169,990 ₸, all outOfStock, and has no entry for Black/Light Blue 128 GB; Galaxy S26 FE
                       per-SKU pages carry no schema.org Product at all, so getSkuPage is no_data; Galaxy A57 5G: per-SKU offer price
                       is the promotion price). KZT including 16 % VAT (taxInfos kz-vat-tax 16). The site is in Russian (ru-KZ, pages
                       under /kz_ru/; the /kz_kz/ Kazakh mirror carries identical data and is not used; AEM siteCode kz_ru but Toko
                       store code kz). No trade-in: KZ values only come from servicesv2; GPV sku-devices kaz/kz and gbr/kz are 404s;
                       the absence is declared as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport).
                       The Flip8 has no online price anywhere in Kazakhstan. The Flip9 is not sold. Export "pi-durable-samsung/kz".
src/markets/hr/        HrSamsungService, createHrSamsungExtension(): samsung_hr_search / samsung_hr_get_product for family buy
                       pages (BC_GROUP), samsung_hr_search_sku_pages / samsung_hr_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: schema.org Product with no offers and no Toko entry at all \u2014 no online
                       price anywhere in Croatia; Galaxy S26 FE: OPT-015 option of the galaxy-s26 page, no family buy page).
                       EUR including 25 % VAT (taxInfos hr-vat-tax 25); no promotion price anywhere (BC_GROUP promotionPrice
                       equals the list price where present, Toko has no promotionPrice field). No trade-in: GPV sku-devices
                       hrv/hr and gbr/hr are 404s; the absence is declared as tradeIn { kind: "none", ... } on the site entry
                       (see site.ts TradeInSupport). The Flip9 is not sold; the current Flip model is the Flip8.
                       Export "pi-durable-samsung/hr".
src/markets/lt/        LtSamsungService, createLtSamsungExtension(): samsung_lt_search / samsung_lt_get_product for family buy
                       pages (BC_GROUP), samsung_lt_search_sku_pages / samsung_lt_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: no family buy page; the A17 5G SM-A176B 128 GB per-SKU offer is 249 € and
                       the A17 LTE SM-A175F 128 GB offer is 209 €, both inStock in Toko at 299 € / 249 € and 249.01 € / 209 €; there
                       is no 256 GB A17; Galaxy A57 5G and Galaxy S26 FE: per-SKU offer price is the promotion price). EUR including
                       21 % VAT (taxInfos lt-vat-tax 21). The site is in Lithuanian (lt-LT). No trade-in: LT values only come from
                       servicesv2; GPV sku-devices ltu/lt and gbr/lt are 404s; the absence is declared as tradeIn { kind: "none", ... }
                       on the site entry (see site.ts TradeInSupport). The Flip8 family slug is galaxy-flip8 (not galaxy-z-flip8).
                       Pink Gold and Silver Shadow have no online price on S26/S26+/S26 Ultra. The Flip9 is not sold.
                       Export "pi-durable-samsung/lt".
src/markets/levant_ar/ LevantArSamsungService, createLevantArSamsungExtension(): samsung_levant_ar_search / samsung_levant_ar_get_product for family buy
                       pages (BC_GROUP), samsung_levant_ar_search_sku_pages / samsung_levant_ar_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer; Toko has no entry for its codes;
                       Galaxy S26 FE per-SKU pages carry a Product with a sku but no offer). JOD as listed; no VAT rate evidenced
                       (Toko taxInfos [] on every priced SKU, vatEligible false). The site is in Arabic (ar-JO, pages under
                       /levant_ar/; the /levant/ English mirror carries identical data and is not used; AEM siteCode levant_ar but Toko
                       store code jo). No trade-in: GPV sku-devices jor/jo and gbr/jo are 404/403; the absence is declared as
                       tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8 and Flip9 are not
                       sold; the newest Flip with a buy page is the Flip7. Export "pi-durable-samsung/levant_ar".
src/markets/gr/        GrSamsungService, createGrSamsungExtension(): samsung_gr_search / samsung_gr_get_product for family buy
                       pages (BC_GROUP), samsung_gr_search_sku_pages / samsung_gr_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G, SM-A176B: 128 GB 299 € / 256 GB 459 €, all inStock, offer and Toko
                       agree; Galaxy S26 FE per-SKU pages do carry a schema.org Product in Greece, unlike KZ). EUR including
                       24 % VAT (gr-vat-tax 24) plus absolute gr-weee-tax 0.03 and gr-rb-tax (0.16 S26, 0.24 Flip8, 0.34
                       S26+/S26 FE/S26 Ultra/A57/A17). No promotion price anywhere in Greece. No trade-in: GPV sku-devices
                       grc/gr, gr/gr and gbr/gr are 404s; the absence is declared as tradeIn { kind: "none", ... } on the
                       site entry (see site.ts TradeInSupport). The Flip8 Pink 256 GB, most S26+ SKUs, S26 FE Pistachio/
                       Blueberry 256 GB and S26 Ultra Silver Shadow 512 GB/1 TB have no online price (skeleton Toko entries).
                       The Flip9 is not sold. Export "pi-durable-samsung/gr".
src/markets/hu/        HuSamsungService, createHuSamsungExtension(): samsung_hu_search / samsung_hu_get_product for family buy
                       pages (BC_GROUP), samsung_hu_search_sku_pages / samsung_hu_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G: per-SKU pages carry a schema.org Product WITH an offer, 128 GB 119,990 Ft
                       inStock and 256 GB 179,989 Ft inStock, except Gray 256 GB, which has no offer and no Toko entry; Galaxy S26 FE
                       per-SKU pages carry offers at the list price). HUF including 27 % VAT (taxInfos hu-vat-tax 27). The site is in
                       Hungarian (hu-HU, pages under /hu/; AEM siteCode and Toko store code are both hu). No trade-in: HU values only
                       come from servicesv2; GPV sku-devices hun/hu and gbr/hu are 404s; the absence is declared as tradeIn
                       { kind: "none", ... } on the site entry (see site.ts TradeInSupport). There is no promotion price anywhere
                       (Toko promotionPrice is null). Instalments are 36 months at 16.99 % interest, not 0 %. The Flip9 is not sold.
                       Export "pi-durable-samsung/hu".
src/markets/ua/        UaSamsungService, createUaSamsungExtension(): samsung_ua_search / samsung_ua_get_product for family buy
                       pages (BC_GROUP), samsung_ua_search_sku_pages / samsung_ua_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: schema.org Product WITH an offer — Black 128 GB 9,899 ₴ and Gray 256 GB
                       16,199 ₴, both outOfStock, Toko lists both PURCHASABLE; Galaxy S26 FE per-SKU pages carry a Product with an
                       offer at the promotion price, e.g. Graphite 128 GB 31,499 ₴ inStock; Galaxy A57 5G: per-SKU offer price is
                       the promotion price). UAH including 20 % VAT (taxInfos ua-vat-tax 20). The site is in Ukrainian (uk-UA;
                       AEM siteCode and Toko store code are both ua). No trade-in: UA values only come from servicesv2; GPV
                       sku-devices ukr/ua and gbr/ua are 404s; the absence is declared as tradeIn { kind: "none", ... } on the site
                       entry (see site.ts TradeInSupport). The Flip8 is not sold online (its /buy/ is a 404); the Flip9 is not
                       sold. Export "pi-durable-samsung/ua".
src/markets/si/        SiSamsungService, createSiSamsungExtension(): samsung_si_search / samsung_si_get_product for family buy
                       pages (BC_GROUP), samsung_si_search_sku_pages / samsung_si_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: schema.org Product with a sku but no offer; Toko has no entry for any of
                       its 10 codes; Galaxy S26 FE per-SKU pages DO carry a schema.org offer, e.g. Blueberry 256 GB 899 EUR
                       inStock; Galaxy A57 5G: per-SKU offer price is the list price, 659 EUR for 256 GB). EUR including 22 % VAT
                       (taxInfos si-vat-tax 22). The site is in Slovenian (sl-SI, pages under /si/; AEM siteCode and Toko store
                       code are both si). No trade-in: SI values only come from servicesv2; GPV sku-devices svn/si and gbr/si are
                       404s; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see site.ts
                       TradeInSupport). Unpriced SKUs are codeless in Toko (no entry at all), never ARCHIVED: the tasks frame them
                       as "no online price", never citing a number. The Flip9 is not sold. Export "pi-durable-samsung/si".
src/markets/levant/ LevantSamsungService, createLevantSamsungExtension(): samsung_levant_search / samsung_levant_get_product for family buy
                       pages (BC_GROUP), samsung_levant_search_sku_pages / samsung_levant_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offer; Toko has no entry for its codes;
                       Galaxy S26 FE per-SKU pages carry a Product with a sku but no offer). JOD as listed; no VAT rate evidenced
                       (Toko taxInfos [] on every priced SKU, vatEligible false). The site is in English (en-JO, pages under
                       /levant/; the /levant_ar/ Arabic mirror carries identical data; AEM siteCode levant but Toko
                       store code jo). No trade-in: GPV sku-devices jor/jo and gbr/jo are 404/403; the absence is declared as
                       tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8, Flip9 and Fold8 are not
                       sold; the newest Flip with a buy page is the Flip7. Export "pi-durable-samsung/levant".
src/markets/lv/        LvSamsungService, createLvSamsungExtension(): samsung_lv_search / samsung_lv_get_product for family buy
                       pages (BC_GROUP), samsung_lv_search_sku_pages / samsung_lv_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: no family buy page; the A17 5G SM-A176B 128 GB per-SKU offer is 249 € and
                       the A17 LTE SM-A175F 128 GB offer is 209 €, both inStock in Toko at 299 € / 249 € and 249.01 € / 209 €; there
                       is no 256 GB A17; Galaxy A57 5G and Galaxy S26 FE: per-SKU offer price is the promotion price). EUR including
                       21 % VAT (taxInfos lv-vat-tax 21). The site is in Latvian (lv-LV). No trade-in: LV values only come from
                       servicesv2; GPV sku-devices lva/lv and gbr/lv are 404s; the absence is declared as tradeIn { kind: "none", ... }
                       on the site entry (see site.ts TradeInSupport). The Flip8 family slug is galaxy-flip8 (not galaxy-z-flip8).
                       Pink Gold and Silver Shadow have no online price on S26/S26+/S26 Ultra. The Flip9 is not sold.
                       Export "pi-durable-samsung/lv".
src/markets/ee/        EeSamsungService, createEeSamsungExtension(): samsung_ee_search / samsung_ee_get_product for family buy
                       pages (BC_GROUP), samsung_ee_search_sku_pages / samsung_ee_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: no family buy page; the A17 5G SM-A176B 128 GB per-SKU offer is 259 € and
                       the A17 LTE SM-A175F 128 GB offer is 219 €, both inStock in Toko at 309 € / 259 € and 259 € / 219 €; there
                       is no 256 GB A17; Galaxy A57 5G and Galaxy S26 FE: per-SKU offer price is the promotion price). EUR including
                       24 % VAT (taxInfos ee-vat-tax 24). The site is in Estonian (et-EE). No trade-in: EE values only come from
                       servicesv2; GPV sku-devices est/ee and gbr/ee are 404s; the absence is declared as tradeIn { kind: "none", ... }
                       on the site entry (see site.ts TradeInSupport). The Flip8 family slug is galaxy-flip8 (not galaxy-z-flip8).
                       Pink Gold and Silver Shadow have no online price on S26/S26+/S26 Ultra. The Flip9 is not sold.
                       Export "pi-durable-samsung/ee".
src/markets/iq_ar/     IqArSamsungService, createIqArSamsungExtension(): samsung_iq_ar_search / samsung_iq_ar_get_product for family buy
                       pages (BC_GROUP), samsung_iq_ar_search_sku_pages / samsung_iq_ar_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A57 5G, Galaxy S26 FE and Galaxy A17 5G: no family buy page (404),
                       schema.org Product with a sku but no offer, Toko has no entry for their codes, so no online price;
                       the S26 FE is not an OPT-015 option of the galaxy-s26 page). IQD as listed; Toko taxInfos carries
                       iq-vat-tax 0.0 on every priced SKU and vatEligible is false, so no VAT is added (priceTaxIncluded
                       true). The site is in Arabic (ar-IQ, pages under /iq_ar/; the /iq_ku/ Kurdish mirror carries
                       identical prices and stock and is a separate market; AEM siteCode and Toko store code are both
                       iq_ar, no override). No trade-in: GPV sku-devices irq/iq_ar and gbr/iq_ar are 404s; the absence is
                       declared as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The
                       Flip8, Flip9 and Fold8 are not sold; the newest Flip with a priced buy page is the Flip7.
                       Export "pi-durable-samsung/iq_ar".

src/markets/iq_ku/     IqKuSamsungService, createIqKuSamsungExtension(): samsung_iq_ku_search / samsung_iq_ku_get_product for family
                       buy pages (BC_GROUP), samsung_iq_ku_search_sku_pages / samsung_iq_ku_get_sku_page for models sold from
                       per-SKU pages only (Galaxy S26 FE, A57 5G and A17: no family buy page, per-SKU Product with no offer and
                       no Toko entry, so no online price). IQD as listed (taxInfos iq-vat-tax 0: Iraq has no VAT). The site is in
                       Kurdish Sorani (ku-IQ, RTL); the Arabic mirror /iq_ar/ is the same store (same codes, prices and stock on
                       v2/iq_ar as on v2/iq_ku, checked 2026-12-13) and is a separate market. The Toko store code is "iq_ku"
                       itself. Family buy pages are listed only in top_sitemap.xml. No trade-in: iq_ku is not in the buy pages'
                       newHybrisGpvTradein list; GPV sku-devices irq/iq_ku and gbr/iq_ku are 404s; the absence is declared as
                       tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). S26 256 GB is priced but
                       outOfStock in all six colours; S26+ 256 GB and S26 Ultra 256 GB have no price. The Flip8 and Flip9 are
                       not sold (404, zero sitemap entries); the newest Flip is the Flip7. Facts are from the 2026-12-13 raw
                       capture; Akamai has 403'd this VM's IP since then, so a live re-check is owed.
                       Export "pi-durable-samsung/iq_ku".

src/markets/nz/        NzSamsungService, createNzSamsungExtension(): samsung_nz_search / samsung_nz_get_product for family buy
                       pages (BC_GROUP), samsung_nz_search_sku_pages / samsung_nz_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: no family buy page; unlike AU its per-SKU pages embed schema.org offers —
                       A17 5G 128 GB 529 NZD inStock, A17 LTE 128 GB Black 449 NZD inStock, Light Blue 279 NZD outOfStock with
                       no Toko entry; Galaxy S26 FE per-SKU pages embed offers too). NZD including 15 % GST (taxInfos
                       nz-gst-tax 15). The site is in English (en-NZ). No trade-in: NZ values only come from servicesv2; GPV
                       sku-devices nzl/nz and gbr/nz are 404s; the absence is declared as tradeIn { kind: "none", ... } on the
                       site entry (see site.ts TradeInSupport). The A57 family buy page is flat (/smartphones/galaxy-a57/buy/,
                       like AU) and its colour axis is OPT-027. The Flip8 promotion price is page-only (256 GB 2,299 NZD / promo
                       1,959 NZD; Toko has no promotionPrice). Pink Gold has no online price on S26/S26+/S26 Ultra. The Flip9
                       is not sold. Export "pi-durable-samsung/nz".

src/markets/sk/        SkSamsungService, createSkSamsungExtension(): samsung_sk_search / samsung_sk_get_product for family buy
                       pages (BC_GROUP), samsung_sk_search_sku_pages / samsung_sk_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17: no family buy page; the A17 5G SM-A176B 128 GB Black per-SKU offer
                       and Toko price are 309 € with no promotion, inStock, Blue 309 € outOfStock, Gray no offer/no Toko
                       entry; the A17 LTE SM-A175F 128 GB pages embed no offer and Toko has no entry; there is no 256 GB
                       A17; Galaxy A57 5G and Galaxy S26 FE: per-SKU offer price is the promotion price). EUR including
                       23 % VAT (taxInfos sk-vat-tax 23; A57 also sk-weee-tax 0.02). The site is in Slovak (sk-SK). No
                       trade-in: SK values only come from the buy page's interactive flow; GPV sku-devices svk/sk and
                       gbr/sk are 404s; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see
                       site.ts TradeInSupport). The Flip8 family slug is galaxy-z-flip8 (with the Z). Unpriced variants
                       (S26 256 GB Pink Gold/Silver Shadow/Cobalt Violet, S26+ 256 GB Pink Gold, S26 Ultra 1 TB Pink
                       Gold/Sky Blue, S26 FE Blueberry 256 GB, A57 Awesome Navy 512 GB) are skeleton Toko entries. The
                       Flip9 is not sold. Checked from raw captures collected 2026-12-12; samsung.com answered Akamai 403
                       to this VM on 2026-12-14, so the live re-check is still owed.
                       Export "pi-durable-samsung/sk".
src/markets/bg/        BgSamsungService, createBgSamsungExtension(): samsung_bg_search / samsung_bg_get_product for family buy
                       pages (BC_GROUP), samsung_bg_search_sku_pages / samsung_bg_get_sku_page for models sold from
                       per-SKU pages only (Galaxy A17 5G: schema.org Product with a sku but no offers for 256 GB; Toko has no
                       entry for the 256 GB codes, while the 128 GB codes are 299 EUR inStock; Galaxy S26 FE per-SKU pages carry
                       a schema.org Product with an Offer, 899 EUR for Graphite 256 GB). EUR including 20 % VAT (taxInfos
                       bg-vat-tax 20). The site is in Bulgarian (bg-BG, pages under /bg/; AEM siteCode bg and Toko store code bg).
                       No trade-in: BG values only come from the buy pages' tradeInDiscountPrice headline; GPV sku-devices bgr/bg
                       and gbr/bg are 404s; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see
                       site.ts TradeInSupport). The Flip8 Mint 256 GB has no online price; every other Flip8 SKU is priced. The
                       Flip9 is not sold. Export "pi-durable-samsung/bg".
src/api/client.ts      SamsungUsApi: the US endpoints on SamsungHttpClient (US allow-list, bot-wall detection)
src/core/http-cache.ts Node-only undici RFC 9111 HTTP cache (24 h TTL); pass createHttpCacheFetch() as options.fetch
src/catalog.ts         family discovery from the sitemap tree
src/service.ts         SamsungService: merges SSR + ecom-data, normalizes specs/offers/reviews, compare()
src/schemas.ts, views.ts  pi-schema for tool output; view types are Static of those schemas
src/parse.ts, text.ts  pure parsers: JSON-LD FAQ, legal footnotes, Compare JSON, trade-in page, HTML→text
src/extension.ts       createSamsungExtension(): 16 replay-safe tools in namespace "samsung"
```

| Tool | Backed by |
|---|---|
| `samsung_search` | sitemap tree (`/sitemap.xml` → `/us/sitemap*.xml`) |
| `samsung_get_product` | buy page `__NEXT_DATA__` (+ `staticData`: exclusive colors, footnotes) + `ecom-data` (live price/stock) |
| `samsung_get_specs` | `bridge-data?data_type=Specs`, selected by SKU (non-US SKUs ignored). TVs / refrigerators / washers have a per-SKU product page and no `/buy/` page: with a `sku`, the groupId comes from BuySpaIds (dimensions, VESA, weight, energy, warranty, accessibility rows) |
| `samsung_get_features` | `bridge-data?data_type=FeatureBenefits` (in the box, generic buying FAQ) |
| `samsung_get_faq` | landing/series page `/us/<category>/<family>/` FAQPage JSON-LD (S Pen, colors/exclusivity, storage; soundbar series also return `listedProducts`). Audio category is `audio-devices/soundbar` (no `/buy/`). |
| `samsung_get_device_facts` | Compare iframe JSON `asset.ecom.samsung.com/public/configurator-pdp/features/<category>.json` (IP rating, S Pen, storage/RAM options) |
| `samsung_get_footnotes` | buy page `staticData` content-fragment legal footnotes for the SKU (IP68, 1.5 m, "not for beach or pool") |
| `samsung_get_offers` | `bridge-data?data_type=Offer,ExchangeDevices` (+ `AddOnData` for names and solo prices) with the page's rules, returned as an `OfferGuide`: `summary`, `groups` (instant_discount, trade_in, addon_deals, app_perks, conditional), `notes`; the raw list only with `detail:true` (`service.getOffers` still returns it). Trade-in money is split in two fields on both views: `maxInstantTradeInCredit` (Samsung's public credit, all carriers, at checkout) and `carrierCredits[]` (gated carrier bill credits: carrier, plan, months, needs a trade-in or not, and whether it is listed as not combinable with the instant credit). Gated offers sit in `conditional`, never as a public price |
| `samsung_get_trade_in` | `/us/trade-in/` (headline credits, promo window, 15-day ship-back rule, $25 deduction, FAQ) |
| `samsung_get_trade_in_quote` | `bridge-data?data_type=Offer,ExchangeDevices`: look up a named old device in the SKU's instant price map (`instantCredit`, optional cracked credit) and in each carrier TradeIn offer (`listed` / `credit`). Empty `matches` means the catalog does not list that name. |
| `samsung_get_galaxy_card` | `/us/samsung-card/` (annual fee, APR, fees, issuer, VIP Advantage perk, pre-qualify link) + support answers `ANS10013111` (reward rates, $200 bonus, redemption table) and `ANS10013094` (application / Samsung device FAQ) |
| `samsung_get_financing` | `/us/financing/` (how to apply at checkout, Affirm pay-over-time APR range vs Pay in 4, $800 example) + one buy page's payment plans and legal disclaimers (Affirm monthly plans, Pay in 4 providers/excluded states, TD Bank Samsung Financing account: 0% APR equal payments, deferred interest, standard APR). Optional `family`/`category` picks the buy page (default `galaxy-s26-ultra`) |
| `samsung_get_policy` | `topic: returns` = Order Help article “What is Samsung's return policy?” on `order-help.us.samsung.com` (return window, restocking fee by category, damage reporting); `topic: care_plus` = `/us/support/samsung-care-plus/` (cracked-screen fee, theft/loss deductible and claim limit, when to buy); `topic: tv_trade_in` = `/us/tv-trade-in/terms-and-conditions/` (TV haul-away at delivery, factory reset, one TV per purchase). Heading → text sections, tables as `cell \| cell` lines, `query` filter |
| `samsung_get_reviews` | `initialReviewsData` (page 1), `bv/reviews` beyond; flags `shownOnSamsungCom` |
| `samsung_compare` | product + specs for 2–4 families → aligned rows |

## What the page hides, and what the library does about it

`research/FILTERING.md` traces which filters samsung.com's own code applies to the same data. The library follows them and
reports the result instead of silently dropping rows:

- **Availability.** `variant.selectable` is the page's rule (`status !== "N" || online_to_offline`; `ecom_flag:false` forces
  "N"). A tile that is not selectable is shown disabled as **"Out of Stock"** on samsung.com, not removed; the library does
  the same (`availability: "Out of Stock"`, plus `product.outOfStockOptions`). `inStock` is the stricter "status Y".
- **Exclusive colors.** `staticData.relation.applicableSKUsExclusiveColor` → `variant.samsungComExclusive`,
  `product.exclusiveColors` (Fold8 Ultra: Green Shadow).
- **Facts that are not in the spec table.** The Specs response has no water-resistance or S Pen row. IP rating, depth and
  time come from the buy page's legal footnote (`product.waterResistance`, `samsung_get_footnotes`) and from the Compare JSON
  (`samsung_get_device_facts`); S Pen support from the Compare JSON and the landing-page FAQ.
- **Offers.** Dropped like the page does: not started (`start_date`), expired, `disableOnWeb`, store without `us`, and (when a
  `siteId` is given) `applicable_sites` / `exclude_sites`; the dropped ones are listed in `excluded` with the reason. Offers
  gated on a campaign id (`campaignId`, active ones passed as `campaigns`), carrier plan (`trigger_tags`), tier
  (`customer_tiers`) or a coupon are kept but `public:false` with a `gated` object; present them as "available with…", never
  as the public price. We are more conservative than the page for tags and tiers (the page enforces them only for tiers in
  `features.rewardTiers`, null in the US today). `cannotCombineWith` lists the titles an offer's `offer_id_restriction` names.
  The page's own mutual-exclusion de-duplication is not applied (its input list is not known).
- **Badge** only inside `uiFlagStartDate…uiFlagEndDate` (read as America/New_York wall time; the page uses the browser clock).
- **Reviews** carry `shownOnSamsungCom` / `hiddenReason` (no stock flag, pre-order without `enablePreorderReviews`,
  `disableReviews`); the data is still returned.
- **Specs** are chosen by SKU and the SKU must be in the page's products (the Specs response holds non-US SKUs, 75 vs 31 for
  Fold8). The old "first SKU" fallback is gone. `storage` / `ram` come from that SKU's Storage/Memory group.

## Install and register

```ts
import { createCodemodeExtension } from "@earendil-works/pi-durable";
import { RemoteCodemodeSandbox } from "@earendil-works/pi-codemode/portable";
import { createSamsungExtension } from "pi-durable-samsung";

registry.install(createCodemodeExtension({ sandbox: new RemoteCodemodeSandbox(env.CODEMODE_SANDBOX), models: false }));
registry.install(createSamsungExtension()); // options: fetch, userAgent, timeoutMs, cache, pageTtlMs, docTtlMs
```

Full Durable Object composition: `examples/agent.ts`.

Japan, China and Canada are separate extensions with their own namespaces (`tools.samsung_jp_*`, `tools.samsung_cn_*`, `tools.samsung_ca_*`):

```ts
import { createJpSamsungExtension } from "pi-durable-samsung/jp";
import { createCnSamsungExtension } from "pi-durable-samsung/cn";

registry.install(createJpSamsungExtension()); // default timeout 60 s: JP buy pages are 4–5 MB
registry.install(createCnSamsungExtension());
registry.install(createCaSamsungExtension()); // import { createCaSamsungExtension } from "pi-durable-samsung/ca"
```

They keep the sites' own vocabulary: `products[]` are BC_GROUP SKUs (modelCode, optionMappings with the option's
displayName, page price strings) and `products[].live` holds Toko's SIMPLE_INFO fields (price.value, stock, salesStatus,
coupons, installments, CN shippingETA). Carrier and unpriced SKUs stay in the list without `live`. Search takes English,
katakana (JP), Chinese (CN) or a model-code prefix; model codes resolve only through per-SKU pages listed in the sitemap.

## What a script sees

The rendered declarations are in `research/codemode-declarations.md` (`bun run declarations`). Example script:

```js
const hits = await tools.samsung_search({ query: "galaxy s26 ultra", limit: 1 });
const p = await tools.samsung_get_product({ family: hits[0].family });
const cheapest = p.variants.filter(v => v.carrier === "Unlocked" && v.inStock).sort((a, b) => a.price - b.price)[0];
const cmp = await tools.samsung_compare({ products: [{ family: "galaxy-s26-ultra" }, { family: "galaxy-z-flip8" }], specGroups: ["Battery"] });
text(`${cheapest.title}: $${cheapest.price} (list $${cheapest.listPrice})`);
```

## Plain library use (no pi-durable)

```ts
import { SamsungService } from "pi-durable-samsung/service";
import { SamsungUsApi } from "pi-durable-samsung/api";
const svc = new SamsungService();
await svc.getProduct({ family: "galaxy-a37-5g" });                 // normalized view
const raw = await new SamsungUsApi().getEcomData("584883");        // raw typed response
```


On Node, wrap `fetch` with `createHttpCache` / `createHttpCacheFetch` from `pi-durable-samsung/http-cache` so GET responses
are kept for 24 hours (configurable `ttlSeconds`, or `SAMSUNG_HTTP_CACHE_TTL`) regardless of the origin `cache-control`.
The default store is in memory (room for several 4 MB landing pages); `SAMSUNG_HTTP_CACHE=<path>` (or `path`) uses SQLite.
Workers should keep passing their own `fetch` and must not import that module. `bun run live:cache` is a two-page live check.

## Caveats

- These are unofficial, undocumented endpoints, and their shapes can change. The types mark uncertain fields as optional.
- Akamai tarpits an IP after bursts (about 150 requests in a few minutes): connections time out for 3–5 minutes. The service
  caches buy pages for 10 minutes, so keep agents from looping over many families. Workers IPs are untested.
- No auth or cookies are needed. Prices are public B2C (`multistore=us`). EPP and education pricing are not covered.
- Use ecom-data `current_price` for price. PricingPromotion `currentPrice` is MSRP (it prices the Care+ add-ons).
- Robots: only `/us/gapi/…`, buy pages, landing pages, `/us/trade-in/` and sitemaps on www.samsung.com are used, plus the
  Compare JSON on `asset.ecom.samsung.com` (public asset path, no robots file). Nothing under the disallowed `/us/api/` or
  `/*/search/`. The landing page is ~4 MB; the service caches the parsed FAQ for `docTtlMs` (1 h). Do not also pass a
  `cache` that stores whole bodies unless you want those 4 MB kept.
- The Compare JSON and landing-page copy are marketing/curated text and can differ from the spec table (Fold8 Ultra: Compare
  says IP48, spec table has no IP row). Quote the source.

## Tests and fixtures

- `test/service.test.ts`: URL builders match the captured requests byte for byte; overview, specs, features, offers,
  reviews, compare and the error path, plus the filter behavior (availability rule, exclusive color, footnotes, offer gates
  and drops, badge window, reviews gate, Compare JSON, FAQ, trade-in page; what-if cases rewrite the real fixtures), all
  against `test/fixtures/`. These are trimmed real responses (S26 Ultra 579584, Z Flip8 600309, Fold8 Ultra 600251, A57
  584976, Compare JSON, Fold8 Ultra landing FAQ, trade-in page), produced by `bun run fixtures` (`scripts/make-fixtures.py`) from local captures of those pages (not committed).
  The BazaarVoice fixtures are archived samples.
- `test/jp.test.ts`, `test/cn.test.ts`, `test/ca.test.ts`: family discovery (small sitemap and home-page fixtures), search in English, katakana,
  Chinese and model codes, the BC_GROUP + Toko merge, JP trade-in, the allow-list, and the market tools (CN and CA have no trade-in tool), CA per-SKU pages,
  on `test/fixtures/aem-toko/` through `test/fake-aem-toko.ts`. `test/de.test.ts`, `test/fr.test.ts`, `test/in.test.ts`,
  `test/it.test.ts`, `test/au.test.ts`, `test/il.test.ts` and `test/uk.test.ts` cover the same for those markets.
- `test/codemode-e2e.test.ts`: a real Harness + `CodemodeSandbox` + faux model run a script that calls `tools.samsung_*`.

## Files

- `research/ANALYSIS.md`: endpoint catalog and UI mapping.
- `research/FILTERING.md`: which filters samsung.com's own code applies to the same data.
- `research/codemode-declarations.md`: the rendered codemode declarations (`bun run declarations`).

The original captures (`research/live`, `research/samples`, `research/raw`, `research/filtering`, buy-spa bundles, `robots.txt`)
are Samsung content and are not committed. `bun run fixtures` needs them; the trimmed `test/fixtures/` that the tests use are
committed, so tests run offline without them.

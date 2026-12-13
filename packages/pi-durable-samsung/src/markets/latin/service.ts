/**
 * Samsung Latin America (shop.samsung.com/latin/ecu/ec — the Ecuador store view, USD): a Magento storefront, not
 * an AEM+Toko one. The AEM brochure site (samsung.com/latin) has no store: its family /buy/ pages are 404 (S26,
 * S26 Ultra, Flip8, Flip9, S26 FE), its per-SKU /buy/ pages carry no BC_GROUP and no offers, and Toko
 * /v2/latin/products 503s (DNS failure, as does /v2/pa). GraphQL is closed (403). The live source is the
 * server-rendered Magento HTML of the Ecuador view only: the other country views price the same SKUs differently
 * (Panamá S26 512 GB is $895 against Ecuador's $1,089.99), so the service never mixes views.
 *
 * Ecuador catalog, 2026-12-13 (final / "Precio habitual" list, all in stock, all "Hasta 15 cuotas sin intereses"):
 * S26 5G 512 GB SM-S942BZKUGTO $1,089.99 / $1,464.98; S26+ 5G 512 GB SM-S947BZKKGTO $1,299.99 / $1,785.00;
 * S26 Ultra 5G 512 GB SM-S948BZKKGTO $1,555.00 / $2,024.99; Z Flip8 256 GB SM-F776BZKJGTO $1,399.99 / $1,600.00;
 * Z Fold8 256 GB SM-F971BZKLGTO $1,999.99 / $2,749.98; Z Fold8 Ultra 512 GB SM-F976BZKMGTO $2,454.99 / $3,024.03;
 * A57 5G 12 GB 256 GB SM-A576BZAGGTO $639.99 / $769.99; A37 5G 8 GB 256 GB SM-A376BZAKGTO $520.00 / $609.99;
 * A27 5G 8 GB 256 GB SM-A276BZKQGTO $509.99 / $583.00; A36 5G 256 GB Enterprise Edition SM-A366EZKGL15 $379.99
 * (category listing only). Prices include IVA at the current rate (condiciones-de-compra: "Los precios de los
 * productos incluyen el impuesto sobre valor agregado o equivalente, a la tasa vigente").
 *
 * Colours (swatch config; the store spells some with a trailing dot): S26 / S26+ / S26 Ultra Black, Cobalt Violet,
 * Sky Blue, White; Flip8 Graphite., Cream., Pink..; Fold8 Graphite., Cream., Lavender..; Fold8 Ultra Violet Shadow,
 * Graphite., Cream.; A57 Awesome Gray, Awesome IceBlue, Awesome Lilac, Awesome Navy; A37 Awesome Charcoal,
 * Awesome Graygreen, Awesome Lavender, Awesome White; A27 Blue, Black, Light Pink.
 *
 * Not sold in the Ecuador store: Galaxy S26 FE (catalogsearch finds no S26 FE phone; AEM /buy/ 404), Galaxy Z
 * Flip9 (same; AEM /buy/ 404), Galaxy A17 (catalogsearch finds no A17 phone — the A18 4GB 128GB is $314.985
 * instead; AEM family /buy/ 404). There is a trade-in quote tool after all: the PDP's Rapicart trade-in table
 * (164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs; none on Flip8/Fold8/Fold8 Ultra/A27). Each row names the old
 * device's value (price_trade_in) and the extra bonus for this new phone (unique_bonus): e.g. towards the S26 Ultra
 * 512 GB a Galaxy S24 ULTRA 256 GB is $307 + $200 bonus, a Galaxy S23 256 GB $140 + $200, a Galaxy A56 256 GB $122
 * + $60. The Eco Canje program page (/ecu/ec/eco-canje) carries no device-value table and GPV sku-devices ecu/ec
 * and gbr/ec are 404s; MAGENTO_SITES.latin declares this as tradeIn { kind: "table", program: "Eco Canje", … }.
 */
import { MagentoService, type MagentoMarket, type MagentoServiceOptions } from "../../platforms/magento/service.ts";
import { MAGENTO_SITES } from "../../platforms/magento/site.ts";
import type { MagentoSearch } from "../../platforms/magento/products.ts";

/** Spanish query words mapped to slug words. */
export const LATIN_ALIASES: Readonly<Record<string, string>> = {
  plegable: "flip",
  doblable: "flip",
  plus: "512gb",
  tablet: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  audifonos: "buds",
  audífonos: "buds",
};

export const LATIN_MARKET: MagentoMarket = { site: MAGENTO_SITES.latin, currency: "USD", priceTaxIncluded: true, tradeInProgram: "Eco Canje", acceptLanguage: "es-EC,es;q=0.9,en;q=0.8", aliases: LATIN_ALIASES, timeoutMs: 60_000 };

export type LatinSamsungServiceOptions = MagentoServiceOptions;

/** The two slugs that differ only by the -ec suffix: galaxy-s26-5g-512gb-ec is the S26, galaxy-s26-5g-512gb the S26+. */
const S26_PLAIN = "galaxy-s26-5g-512gb-ec";
const S26_PLUS = "galaxy-s26-5g-512gb";

export class LatinSamsungService extends MagentoService {
  constructor(options: LatinSamsungServiceOptions = {}) {
    super(LATIN_MARKET, options);
  }

  /**
   * Variant disambiguation: the shop's search matches every name word, so a bare "Galaxy S26" would return the
   * base S26, the S26+ and the S26 Ultra (all are "Galaxy S26 … 512 GB"). The alias rewrites "plus" to "512gb"
   * before scoring, so the plus marker is gone by the time the hits are scored; the raw query decides: "ultra"
   * keeps only Ultra hits, "plus"/"+" keeps only the S26+ slug, and no variant word keeps only the base variant
   * (the S26+ slug and every Ultra slug are dropped). The same rule covers the Fold8/Fold8 Ultra pair.
   */
  override async search(query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<MagentoSearch> {
    const r = await super.search(query, opts);
    if (r.hits.length <= 1) return r; // a model-code lookup (or an empty result) needs no disambiguation
    const q = query.toLowerCase();
    const hasUltra = /\bultra\b/.test(q);
    const hasPlus = /(?:^|[^a-z])plus(?:[^a-z]|$)|\+/.test(q);
    const hits = hasUltra
      ? r.hits.filter((h) => h.linkText.includes("ultra"))
      : hasPlus
        ? r.hits.filter((h) => h.linkText === S26_PLUS || !h.linkText.startsWith("galaxy-s26"))
        : r.hits.filter((h) => !h.linkText.includes("ultra") && h.linkText !== S26_PLUS);
    return { ...r, hits };
  }
}

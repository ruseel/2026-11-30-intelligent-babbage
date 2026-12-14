/**
 * Samsung Paraguay (shop.samsung.com/latin/py — "Tienda Samsung Paraguay", PYG): a Magento storefront, not an
 * AEM+Toko one. The AEM site (samsung.com/py, es-PY) is brochure/Where-To-Buy only: sampled /buy/ pages carry
 * priceDisplayYN "N", shopServiceYN "N", no BC_GROUP and no JSON-LD offer, and Toko /v2/py 503s (DNS failure;
 * p1-smi answers 400 InvalidResourceError). The store itself is real and readable: the shop home page
 * server-renders the catalog (46 listing items on 2026-12-15, phones plus watches/TVs/appliances; the
 * category pages are JS shells with no items), and PDPs carry data-product-sku="SM-…-PY-1", final/old
 * data-price-amount prices in PYG (IVA 10 % included) and AEC.SUPER colour options. There is no trade-in
 * program: PDPs declare addServiceFlag 'trade-in_no', with no Rapicart table, no Eco Canje and no cuotas
 * line — declared as tradeIn { kind: "none" } in MAGENTO_SITES.py, so no get_trade_in tool exists.
 *
 * Catalog, checked live 2026-12-15 (final / list, PYG; every sampled PDP said "Sin Stock"): S25 5G 256 GB
 * SM-S931BDBKLTY Gs. 6,625,999.6 / 7,939,999.1 (Icy Blue, Silver Shadow, Mint, Navy); S25+ 256 GB 8,690,000 /
 * 9,585,999.5, 512 GB 9,350,000; S25 Ultra 256 GB SM-S938BZBJLTY 9,900,000 / 11,445,999.4, 512 GB
 * 10,391,999.2; Z Flip7 512 GB SM-F766BDBKLTY 9,644,999.1 (no old price; Jet black, Blue shadow); Z Flip7 FE
 * 256 GB 7,461,999.6; Z Fold7 512 GB 17,190,999.1; Z Fold6 512 GB 17,517,999.4; A56 5G 8/256 Gs. 3,559,000.5 /
 * 3,964,999.5 (listing code SM-A566EZKCGTO, PDP SKU SM-A566EZKCLTY); A36 8/256 2,880,999; A35 128 GB
 * 2,399,999.8; S24 256 GB 6,699,999.9. The Galaxy S26 is not sold (its PDP slug answers 404).
 */
import { MagentoService, type MagentoMarket, type MagentoServiceOptions } from "../../platforms/magento/service.ts";
import { MAGENTO_SITES } from "../../platforms/magento/site.ts";

export const PY_ALIASES: Readonly<Record<string, string>> = {
  plegable: "flip",
  doblable: "flip",
  plus: "plus",
  tablet: "tab",
  reloj: "watch",
  auriculares: "buds",
};

export const PY_MARKET: MagentoMarket = { site: MAGENTO_SITES.py, currency: "PYG", priceTaxIncluded: true, tradeInProgram: null, acceptLanguage: "es-PY,es;q=0.9,en;q=0.8", aliases: PY_ALIASES, timeoutMs: 60_000 };

export type PySamsungServiceOptions = MagentoServiceOptions;

export class PySamsungService extends MagentoService {
  constructor(options: PySamsungServiceOptions = {}) {
    super(PY_MARKET, options);
  }
}

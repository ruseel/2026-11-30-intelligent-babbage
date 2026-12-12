/**
 * Samsung Argentina (shop.samsung.com/ar): VTEX storefront, per-SKU product pages and the public catalog search API.
 * Prices are ARS consumer prices with IVA (21 %) embedded (the listing pages show "Precio sin impuestos nacionales"
 * ≈ price / 1.21, e.g. S26 Ultra $2.799.999 → $2.314.049; the catalog offer's `Tax` is 0.0); card installments go to
 * 24x interest-free and there is no Pix price. A 15 % single-payment discount is advertised on some products
 * (cluster highlight "15% OFF en 1 pago") but is not in the catalog API, so no computed single-payment price is
 * quoted as a catalog price. One product per storage variant (galaxy-s26 is 256 GB, galaxy-s26- is the S26+ —
 * linkText `galaxy-s26-` with a trailing dash, so a "galaxy s26 plus" name search returns only Care+ accessories,
 * not the phone, and only a model-code lookup (SM-S947…) resolves it). The Galaxy Z Flip8 and Flip9 are not sold in Argentina at all (shop PDP 404,
 * www.samsung.com/ar/smartphones/galaxy-z-flip8/ 404, no sitemap entry, catalog RefId SM-F776… answers []); the
 * current Flip is the Flip7 (512 GB only, $2.399.999, all four colours out of stock on 2026-12-12). The S26 Ultra
 * 512 GB Black ($3.099.999, list $3.799.999) is out of stock while the 256 GB Black/Sky Blue ($2.899.999, list
 * $3.499.999) and the 1 TB Black ($4.399.999) are in stock. There is no trade-in quote tool: the Plan Canje notice
 * is the catalog's general `text_shelf` maximum saving percentage (44 % on the S26 Ultra, 47 % on the S26, 40 % on
 * the S26 FE, 32 % on the A57/Flip7, 26 % on the A17 5G); per-device values only appear in the interactive Plan
 * Canje flow. VTEX_SITES.ar declares this as tradeIn { kind: "notice", program: "Plan Canje", … }.
 */
import { VtexService, type VtexMarket, type VtexServiceOptions } from "../../platforms/vtex/service.ts";
import { VTEX_SITES } from "../../platforms/vtex/site.ts";

/** Spanish query words mapped to slug words. */
export const AR_ALIASES: Readonly<Record<string, string>> = {
  plegable: "flip",
  doblable: "flip",
  tablet: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  audifonos: "buds",
  audífonos: "buds",
};

export const AR_MARKET: VtexMarket = { site: VTEX_SITES.ar, currency: "ARS", priceTaxIncluded: true, tradeInProgram: "Plan Canje", acceptLanguage: "es-AR,es;q=0.9,en;q=0.8", aliases: AR_ALIASES, timeoutMs: 60_000 };

export type ArSamsungServiceOptions = VtexServiceOptions;

export class ArSamsungService extends VtexService {
  constructor(options: ArSamsungServiceOptions = {}) {
    super(AR_MARKET, options);
  }
}

/**
 * Samsung Brazil (shop.samsung.com/br): VTEX storefront, per-SKU product pages and the public catalog search API.
 * Prices are BRL consumer prices with Brazilian taxes embedded (no VAT-style breakdown: the catalog offer's `Tax` is
 * 0.0); a Pix payment at sight is 10 % below the card price when the SKU is in stock. One product per storage variant
 * (galaxy-z-flip8 is 256 GB, galaxy-z-flip8-512gb is 512 GB). Unlike Germany and Italy, the Galaxy A17 5G does have
 * an online price in Brazil (R$ 1.999 for 128 GB). The Flip8 256 GB is out of stock in all four colours; the 512 GB
 * Preto and Branco are out of stock while Rosa and Verde Menta are in stock. The S26 512 GB is in promotion
 * (R$ 6.998,89 against a R$ 9.399,00 list price). There is no trade-in price map: the Troca Smart maximum
 * (R$ 4.000 on the Flip8 512 GB page) is a general notice; per-device values only appear in the interactive flow.
 */
import { VtexService, type VtexMarket, type VtexServiceOptions } from "../../platforms/vtex/service.ts";
import { VTEX_SITES } from "../../platforms/vtex/site.ts";

/** Portuguese query words mapped to slug words. */
export const BR_ALIASES: Readonly<Record<string, string>> = {
  dobrável: "flip",
  dobra: "flip",
  dobravel: "flip",
  tablet: "tab",
  relógio: "watch",
  relogio: "watch",
  smartwatch: "watch",
  fones: "buds",
  fone: "buds",
};

export const BR_MARKET: VtexMarket = { site: VTEX_SITES.br, currency: "BRL", priceTaxIncluded: true, tradeInProgram: "Troca Smart", acceptLanguage: "pt-BR,pt;q=0.9,en;q=0.8", aliases: BR_ALIASES, timeoutMs: 60_000 };

export type BrSamsungServiceOptions = VtexServiceOptions;

export class BrSamsungService extends VtexService {
  constructor(options: BrSamsungServiceOptions = {}) {
    super(BR_MARKET, options);
  }
}

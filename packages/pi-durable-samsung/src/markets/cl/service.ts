/**
 * Samsung Chile (samsung.com/cl): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are CLP including 19 % IVA (Toko `taxInfos` cl-vat-tax 19). The site's default language is Spanish (es-CL).
 * The Galaxy S26 family buy page (groupId 14754, groupName "Galaxy S26") also sells the S26+ and the S26 FE as OPT-015
 * model options. S26 256 GB is $1.209.990 (Cobalt Violet, Black, Sky Blue and White in stock; Pink Gold and Silver
 * Shadow have no page price) and 512 GB is $1.429.990 (Cobalt Violet, Black and Sky Blue in stock; Pink Gold and White
 * have no page price); S26+ 256 GB is $1.439.990 only in Black (in stock) and its 512 GB has no page price at all;
 * S26 FE 128 GB is $839.990, 256 GB $959.990 and 512 GB $1.189.990 (Pistachio, Graphite and Blueberry, all in stock).
 * No promotion is running anywhere on the site: Toko promotionPrice is null on every checked SKU. S26 shippingETA is
 * "Entregas: en 1-3 días laborables"; the S26 page carries the trade-in headline "Obtén un crédito entregando tu
 * antiguo dispositivo" (tradeInDiscountPrice 523000, "Recicla y Ahorra") and EIP over 12 months.
 * The Galaxy S26 Ultra page (groupId 14759, groupName "Galaxy S26 Ultra") sells 256 GB at $1.619.990 (five colours in
 * stock; Pink Gold has no page price), 512 GB at $1.849.989 (five colours in stock; White has no page price) and 1 TB
 * at $2.309.990 (Black, Sky Blue, White and Cobalt Violet in stock); tradeinUse is N and tradeInDiscountPrice is 0.
 * The Galaxy A57 5G and Galaxy A17 have no family buy page at all (404, flat and under /smartphones/galaxy-a/) and are
 * sold from per-SKU pages only, listed in im-sitemap.xml. The A57 5G is $659.989 at 128 GB and $749.990 at 256 GB (all
 * four colours, in stock, no promotion). The A17 5G is $299.989 at 128 GB and $479.990 at 256 GB (Black and Blue in
 * stock; Gray 256 GB has no per-SKU page and Toko answers a skeleton entry for its code). The A17 4G is $259.990 at
 * 128 GB (Black, Gray and Light Blue, in stock).
 * The Galaxy Z Flip8 is not sold in Chile at all: no family page (404), no buy page (404), no sitemap or home-page
 * mention, and Toko answers skeleton entries for every probed Flip8 code. The Galaxy Z Flip9 is likewise not sold
 * (buy page 404, family page 404, no sitemap entry). The current Flip model is the Galaxy Z Flip7: its buy page
 * answers 200 but its BC_GROUP carries no prices at all, and Toko lists it as ARCHIVED, outOfStock (256 GB $1.269.989,
 * 512 GB $1.399.990).
 * There is no trade-in price map: CL trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (cl is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices chl/cl and gbr/cl are 404s, Resource not
 * found, and a per-SKU probe is a 404 TradeInDeviceNotFound). The S26 buy page carries the general "Recicla y Ahorra"
 * notice instead (up to $523.000, tradeInDiscountPrice 523000).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Spanish query words mapped to slug words. */
export const CL_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  tableta: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  auricular: "buds",
  audífonos: "buds",
  audifonos: "buds",
};

export const CL_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.cl, priceTaxIncluded: true, acceptLanguage: "es-CL,es;q=0.9,en;q=0.8", aliases: CL_ALIASES, timeoutMs: 60_000 };

export type ClSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type ClSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type ClSkuPage = AemSkuPageProduct;

export class ClSamsungService extends AemTokoService {
  constructor(options: ClSamsungServiceOptions = {}) {
    super(CL_MARKET, options);
  }
}

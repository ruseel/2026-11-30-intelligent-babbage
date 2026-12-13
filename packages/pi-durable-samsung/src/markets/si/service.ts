/**
 * Samsung Slovenia (samsung.com/si): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 22 % VAT (Toko `taxInfos` si-vat-tax 22). The site's default language is Slovenian (sl-SI).
 * The AEM siteCode in the page JSON is "si" and the Toko store code is "si": api.shop.samsung.com/tokocommercewebservices/v2/si/products
 * answers 200 (p1-smi-api-cdn.shop.samsung.com/…/v2/si is a 400 InvalidResourceError), and shop.samsung.com/si answers 200.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8, Fold8 Ultra, Flip7, Fold7); the Galaxy A57 5G
 * family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series, so
 * getProduct finds it through the family index after the flat URL's 404) and carries prices. The S26 page (group SI_M1/M2)
 * also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The Galaxy S26 is 1,099 € at 256 GB (all four
 * colours, inStock) and has no price at 512 GB anywhere (all four colours, Toko codeless). The S26+ is 1,349 € at 256 GB
 * (Black and White inStock; Cobalt Violet and Sky Blue have no page price and no Toko entry) and has no price at 512 GB
 * anywhere. The S26 FE is 799 € at 128 GB (Graphite inStock; Blueberry and Pistachio have no price), 899 € at 256 GB (all
 * three colours inStock) and 1,099 € at 512 GB (Graphite inStock; Blueberry and Pistachio have no price). The S26 Ultra is
 * 1,549 € at 256 GB (Black inStock only) and 2,149 € at 1 TB (Black outOfStock only); every other S26 Ultra SKU has no price
 * anywhere. The Galaxy Z Flip8 IS sold: 256 GB Graphite/Cream 1,299 € and 512 GB Graphite/Cream 1,499 €, all inStock; Pink
 * (Rožnata) 256/512 GB has no price anywhere (Toko codeless). The Fold8 is 1,999 € at 256 GB (all colours), 2,199 € at
 * 512 GB (Graphite/Cream; Lavender has no price) and 2,649 € at 1 TB (all colours). The Fold8 Ultra is 2,199 € at 256 GB
 * (Black inStock, Violet Shadow outOfStock; Cream has no price), 2,399 € at 512 GB (Black only) and 2,849 € at 1 TB (Violet
 * Shadow/Cream; Black has no price). The A57 5G: 128 GB|8 GB Navy 579 € inStock (Gray/Light Blue/Violet have no price),
 * 256 GB|8 GB Navy/Gray/Light Blue 659 € inStock (Violet has no price), and no price at 512 GB|12 GB anywhere. The A17
 * (5G and 4G) has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages carry
 * a schema.org Product with a sku but no offer. Toko carries no entry (codeless) for any of its 10 codes. The S26 FE
 * per-SKU pages DO carry a schema.org offer (list price, inStock) for the priced SKUs. The Galaxy Z Flip9 is not sold in
 * Slovenia: its /buy/ page and landing page are 404s and it appears in no sitemap. There is no trade-in price map: si is
 * not in the buying tool's newHybrisGpvTradein list and GPV sku-devices svn/si and gbr/si are 404s (Resource not found /
 * StorePromoDetailsNotFound); the pages carry no tradeInDiscountPrice anywhere, the S26/S26 Ultra/A57 pages carry the
 * tradeInText "Minimalna ocenjena vrednost vaše stare naprave mora biti večja od 40 €, da lahko sodelujete v programu
 * odkupa." (the old device's minimum estimated value must exceed €40 to join the buyback program) and the Flip8/Fold8/
 * Fold8 Ultra pages carry an empty tradeInText ("&nbsp;"), with no per-device quote. There are no instalments
 * (eipUse N on every buy page) and no promotion price anywhere (promotionPriceDisplay equals the list price).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Slovenian query words mapped to slug words. */
export const SI_ALIASES: Readonly<Record<string, string>> = {
  "preklopni": "flip",
  "tablica": "tab",
  "slušalke": "buds",
};

export const SI_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.si, priceTaxIncluded: true, acceptLanguage: "sl-SI,sl;q=0.9,en;q=0.8", aliases: SI_ALIASES, timeoutMs: 60_000 };

export type SiSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SiSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SiSkuPage = AemSkuPageProduct;

export class SiSamsungService extends AemTokoService {
  constructor(options: SiSamsungServiceOptions = {}) {
    super(SI_MARKET, options);
  }
}

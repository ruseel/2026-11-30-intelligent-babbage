/**
 * Samsung Ireland (shop.samsung.com/ie): Samsung Shop storefront, per-variant product pages (one colour × one
 * storage per page). Prices are EUR including 23 % VAT (the shop's terms: "All prices are stated inclusive of valued
 * added tax (VAT) at the relevant rate at the time of purchase (currently 23%)"). Unlike the AEM markets, the Galaxy
 * Z Flip8 is priced in every colour at both storages (256 GB €1.339, 512 GB €1.539, all in stock); the Galaxy S26+
 * 256 GB is out of stock in every colour while its 512 GB is in stock; the Galaxy A17 5G has an online price
 * (€209, was €309, save €100) but Black and Grey are out of stock and only Blue is in stock. Cashback is claimed
 * off-site after purchase (€230 on Flip8 / S26+ / S26 Ultra, €180 on S26 / S26 FE, €120 on A57; none on A17).
 * There is no trade-in price map: the pages carry a general "Get up to €N off when you trade in your old device"
 * notice (Exertis flow; GPV sku-devices for gbr/ie is a 404 StorePromoDetailsNotFound), so per-device values only
 * appear in the interactive flow.
 */
import { ShopService, type ShopMarket, type ShopServiceOptions } from "../../platforms/shop/service.ts";
import { SHOP_SITES } from "../../platforms/shop/site.ts";

/** English query words mapped to slug words. */
export const IE_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const IE_MARKET: ShopMarket = { site: SHOP_SITES.ie, priceTaxIncluded: true, acceptLanguage: "en-IE,en;q=0.9", aliases: IE_ALIASES, timeoutMs: 60_000 };

export type IeSamsungServiceOptions = ShopServiceOptions;

export class IeSamsungService extends ShopService {
  constructor(options: IeSamsungServiceOptions = {}) {
    super(IE_MARKET, options);
  }
}

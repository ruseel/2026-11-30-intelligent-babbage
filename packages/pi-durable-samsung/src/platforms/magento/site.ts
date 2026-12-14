/**
 * Magento storefronts (shop.samsung.com/<store>/…): server-rendered category and PDP pages, no catalog API and no
 * GraphQL (the /graphql endpoint answers 403). Two sites: latin, whose Ecuador view (ecu/ec) is the reference
 * storefront — the other country views (pa, cr, gt, hn, sv, do, ni, …) price the same SKUs differently, so the
 * service never mixes views — and py, the Paraguay store (shop.samsung.com/latin/py, PYG). The AEM brochure
 * sites (samsung.com/latin, samsung.com/py) are a different system: their family /buy/ pages carry no prices
 * and their Toko endpoints 503, so neither latin nor py is an AEM_TOKO_SITES entry. In particular py's store
 * exists and is readable here, so typing py as "no online store" (never) would be false.
 */
export type MagentoTradeIn =
  | {
      /** "table": the PDP carries a per-device trade-in table (Rapicart widget); "notice": only a program notice. */
      kind: "table" | "notice";
      program: string;
      /** Why there is no GPV quote endpoint, and where the values live when kind is "table". */
      reason: string;
    }
  | {
      /** Checked and absent: no trade-in program, table or quote tool on this storefront. */
      kind: "none";
      reason: string;
    };

export type MagentoSite = {
  /** Shop host segment, e.g. "latin". */
  siteCode: string;
  /** Reference store view root, e.g. https://shop.samsung.com/latin/ecu/ec/ */
  shopRoot: string;
  /** Brochure site root, e.g. https://www.samsung.com/latin/ */
  pageRoot: string;
  currency: "USD" | "PYG";
  acceptLanguage: string;
  /** Listing page (relative to shopRoot) whose items are the product index; "" is the shop home page. */
  indexPath: string;
  /** The index page also lists non-phones (watches, TVs, appliances); keep only phone products. */
  indexPhonesOnly?: boolean;
  /** Declared (so omitting it is a compile error): a Magento site's trade-in values live in the PDP's Rapicart
   *  trade-in table (kind "table"), never on a GPV quote endpoint. */
  tradeIn: MagentoTradeIn;
};

export const MAGENTO_SITES = {
  latin: {
    siteCode: "latin",
    shopRoot: "https://shop.samsung.com/latin/ecu/ec/",
    pageRoot: "https://www.samsung.com/latin/",
    currency: "USD",
    acceptLanguage: "es-EC,es;q=0.9,en;q=0.8",
    indexPath: "shop/smartphones.html",
    tradeIn: {
      kind: "table",
      program: "Eco Canje",
      reason:
        "per-device values in the PDP's Rapicart trade-in table (164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs; no table on the Flip8/Fold8/Fold8 Ultra/A27 PDPs); the Eco Canje program page carries no device-value table and GPV sku-devices ecu/ec and gbr/ec are 404s",
    },
  },
  py: {
    siteCode: "py",
    shopRoot: "https://shop.samsung.com/latin/py/",
    pageRoot: "https://www.samsung.com/py/",
    currency: "PYG",
    acceptLanguage: "es-PY,es;q=0.9,en;q=0.8",
    // The category pages are JS shells with no listing items; the shop home page server-renders the catalog.
    indexPath: "",
    indexPhonesOnly: true,
    tradeIn: {
      kind: "none",
      reason:
        "checked 2026-12-15: PDPs carry addServiceFlag 'trade-in_no', no Rapicart table, no Eco Canje program and no cuotas line; samsung.com/py is a brochure/Where-To-Buy site (priceDisplayYN N) and Toko v2/py 503s, so there is no trade-in quote tool to expose",
    },
  },
} as const satisfies Record<string, MagentoSite>;

export type MagentoSiteCode = keyof typeof MAGENTO_SITES;

/** URL prefixes a Magento service may fetch: its shop view and the brochure site (for the /buy/ 404 checks). */
export const magentoAllowList = (site: MagentoSite): readonly string[] => [site.shopRoot, site.pageRoot];

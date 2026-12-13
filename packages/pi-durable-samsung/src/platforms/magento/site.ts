/**
 * Magento storefronts (shop.samsung.com/<store>/…): server-rendered category and PDP pages, no catalog API and no
 * GraphQL (the /graphql endpoint answers 403). One site so far: latin, whose Ecuador view (ecu/ec) is the reference
 * storefront — the other country views (pa, cr, gt, hn, sv, do, ni, …) price the same SKUs differently, so the
 * service never mixes views. The AEM brochure site (samsung.com/latin) is a different system: its family /buy/
 * pages are 404 and its Toko endpoint 503s, so latin is NOT an AEM_TOKO_SITES entry.
 */
export type MagentoTradeIn = {
  /** "table": the PDP carries a per-device trade-in table (Rapicart widget); "notice": only a program notice. */
  kind: "table" | "notice";
  program: string;
  /** Why there is no GPV quote endpoint, and where the values live when kind is "table". */
  reason: string;
};

export type MagentoSite = {
  /** Shop host segment, e.g. "latin". */
  siteCode: string;
  /** Reference store view root, e.g. https://shop.samsung.com/latin/ecu/ec/ */
  shopRoot: string;
  /** Brochure site root, e.g. https://www.samsung.com/latin/ */
  pageRoot: string;
  currency: "USD";
  acceptLanguage: string;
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
    tradeIn: {
      kind: "table",
      program: "Eco Canje",
      reason:
        "per-device values in the PDP's Rapicart trade-in table (164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs; no table on the Flip8/Fold8/Fold8 Ultra/A27 PDPs); the Eco Canje program page carries no device-value table and GPV sku-devices ecu/ec and gbr/ec are 404s",
    },
  },
} as const satisfies Record<string, MagentoSite>;

/** URL prefixes a Magento service may fetch: its shop view and the brochure site (for the /buy/ 404 checks). */
export const magentoAllowList = (site: MagentoSite): readonly string[] => [site.shopRoot, site.pageRoot];

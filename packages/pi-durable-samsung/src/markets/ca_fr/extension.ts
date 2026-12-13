/**
 * pi-durable integration for Samsung Canada (French storefront): tools.samsung_ca_fr_* in a `samsung_ca_fr`
 * namespace. Family buy pages through the shared AEM + Toko tools, plus per-SKU pages for models with no family buy
 * page (Galaxy A57 5G, Galaxy A17 5G) and for the Galaxy S26 FE's per-SKU variants.
 * This is the French mirror of the same Canadian store as samsung_ca (/ca/, English): same model codes, same CAD
 * prices, same Toko data — only the page language is French (fr-CA). Answer in French.
 * No trade-in tool: ca_fr trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { CaFrSamsungService, type CaFrSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_CA_FR_NAMESPACE = {
  name: "samsung_ca_fr",
  description: "Samsung Canada, French storefront (samsung.com/ca_fr) products: family buy pages and per-SKU pages with live CAD prices (before sales tax) and stock. The site is in French; option names are French (Appareil, Stockage, Couleur), colour names are French (Menthe, Rose, Crème, Or rose, Ombre argent, Violet cobalt, Noir, Bleu ciel, Pistache, Bleuet, Graphite).",
  instructions: [
    "Flow: samsung_ca_fr_search({ query }) -> samsung_ca_fr_get_product({ family }). Flagships (Galaxy S26, S26 Ultra, Z Flip8, Z Fold8, Z Fold8 Ultra) have family buy pages.",
    "Galaxy A57 5G and Galaxy A17 5G have no family buy page in Canada: samsung_ca_fr_search_sku_pages({ query: \"galaxy a57\" }) -> samsung_ca_fr_get_sku_page({ modelCode }). Try it when samsung_ca_fr_search finds nothing. The S26 FE is sold as a model option of the galaxy-s26 buy page and also has per-SKU pages.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). Every SKU is an unlocked …XAC model.",
    "The Galaxy Z Flip8 has a price for all 8 SKUs: 256 Go 1 549,99 $ and 512 Go 1 829,99 $ (Menthe, Rose, Graphite, Crème), all in stock. The Galaxy S26 Ultra 1 To is priced only for Noir (2 849,99 $); the other four 1 To colours (Bleu ciel, Or rose, Ombre argent, Violet cobalt) have no online price.",
    "The Galaxy S26 256 Go is 1 399,99 $ and 512 Go 1 679,99 $; the S26+ 256 Go is 1 679,99 $ and 512 Go 1 959,99 $; the S26 FE 128 Go is 1 049,99 $ and 256 Go 1 189,99 $ (Pistache, Graphite, Bleuet). The Galaxy A57 5G Awesome Navy is 779,99 $ (128 Go, SM-A576WDBAXAC) and 899,99 $ (256 Go, SM-A576WDBFXAC). The Galaxy A17 5G Noir 128 Go is 379,99 $ (SM-A176WZKAXAC).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Appareil), OPT-007 storage (Stockage, written \"256 GB\"), colour (Couleur) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Menthe, Rose, Graphite, Crème, Or rose, Ombre argent, Violet cobalt, Noir, Bleu ciel, Pistache, Bleuet).",
    "live.price.value is the current price in CAD before sales tax (taxInfos is empty; tax depends on the province). live.stock.stockLevelStatus is inStock / lowStock / outOfStock.",
    "There is no trade-in tool for Canada: trade-in values are only shown in the buy page's interactive flow. The buy pages' trade-in service states only a headline maximum (\"Éco. jusqu’à 738 $ sur le Galaxy Z Flip8\", \"Éco. jusqu’à 888$ sur le Galaxy S26+ (512 Go)\"), not a quote for a device.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_CA_FR_CODEMODE_TIPS = [
  "Samsung Canada (French storefront): take family slugs from samsung_ca_fr_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_ca_fr_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_ca_fr_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, stock: s.live?.stock?.stockLevelStatus })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createCaFrSamsungTools(service: CaFrSamsungService) {
  return [...aemTokoTools(service, "samsung_ca_fr", "Samsung Canada (French)"), ...aemSkuPageTools(service, "samsung_ca_fr", "Samsung Canada (French)", { query: "galaxy a57", modelCode: "SM-A576WDBAXAC" })] as const;
}

export type CaFrSamsungExtensionOptions = CaFrSamsungServiceOptions & { service?: CaFrSamsungService };

/** `registry.install(createCaFrSamsungExtension())` */
export function createCaFrSamsungExtension(options: CaFrSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new CaFrSamsungService(options);
  return defineExtension({
    name: "samsung_ca_fr",
    namespace: SAMSUNG_CA_FR_NAMESPACE,
    tools: createCaFrSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_ca_fr", () => SAMSUNG_CA_FR_CODEMODE_TIPS)],
  });
}

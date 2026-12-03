// Minimal live check with plain fetch (no browser, no cookies): 3 requests. Run sparingly (Akamai rate limits).
import { SamsungService } from "../src/service.ts";
const s = new SamsungService();
const p = await s.getProduct({ family: process.argv[2] ?? "galaxy-a37-5g" });
console.log(p.name, p.groupId, p.priceSource, p.priceRange, p.variants.slice(0, 3).map((v) => `${v.sku} ${v.price} ${v.stockStatus}`));
const spec = await s.getSpecs({ family: p.family });
console.log(spec.sku, spec.highlights, spec.groups.length, "groups");
// Optional extras (3 more requests; one is the 4 MB landing page): node … live-check.ts <family> extras
if (process.argv[3] === "extras") {
  const f = await s.getDeviceFacts({ family: p.family });
  console.log(f.name, f.ipRating, f.sPen, f.storageOptions);
  console.log((await s.getFaq({ family: p.family }, { query: "s pen" })).faq[0]);
  console.log((await s.getTradeInInfo()).promos.slice(0, 2));
  const card = await s.getGalaxyCard();
  console.log(card.rewards, card.welcomeBonus, card.annualFee, card.apr, card.redemption.map((r) => r.method));
}

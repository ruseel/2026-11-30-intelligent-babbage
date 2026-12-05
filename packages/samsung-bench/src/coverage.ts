/**
 * Question-type coverage of a task suite.
 *
 * Tasks keep their existing `category` field. This module maps those onto a stable list of eval types (spec, price,
 * offers, compare, feature, …) so a report can show the distribution and name the types that still have no tasks.
 * New tasks are not added here.
 */
export const EVAL_TYPES = [
  "specs",
  "price",
  "offers",
  "compare",
  "feature",
  "availability",
  "reviews",
  "trade_in",
  "accessibility",
  "faq",
  "options",
  "water_resistance",
  "false_premise",
  "abstain",
  "installation_fit",
  "compatibility",
  "recommendation",
  "returns_policy",
  "warranty",
  "care_plus",
  "energy",
  "software_updates",
] as const;

export type EvalType = (typeof EVAL_TYPES)[number];

/** Existing task `category` values (plus `offers`, which is already on the Task type but unused). */
const CATEGORY_TO_TYPE: Record<string, EvalType> = {
  specs: "specs",
  price_deals: "price",
  offers: "offers",
  spec_comparison: "compare",
  options: "options",
  availability: "availability",
  reviews: "reviews",
  trade_in: "trade_in",
  accessibility: "accessibility",
  faq: "faq",
  water_resistance: "water_resistance",
  false_premise: "false_premise",
  abstain: "abstain",
  installation_fit: "installation_fit",
  compatibility: "compatibility",
  recommendation: "recommendation",
  returns_policy: "returns_policy",
  warranty: "warranty",
  care_plus: "care_plus",
  energy: "energy",
  software_updates: "software_updates",
};

export function evalTypeOf(category: string): string {
  return CATEGORY_TO_TYPE[category] ?? category;
}

export type TypeCount = { type: string; count: number; taskIds: string[] };

export type TypeCoverage = {
  byType: TypeCount[];
  emptyTypes: string[];
  /** Categories that are not in the canonical map; they still appear in `byType`. */
  unmapped: { category: string; taskIds: string[] }[];
};

export function typeCoverage(tasks: { id: string; category: string }[]): TypeCoverage {
  const ids: Record<string, string[]> = {};
  const unmapped: Record<string, string[]> = {};
  const known = new Set<string>(EVAL_TYPES);
  for (const t of tasks) {
    const typ = CATEGORY_TO_TYPE[t.category];
    if (!typ) (unmapped[t.category] ??= []).push(t.id);
    const key = typ ?? t.category;
    (ids[key] ??= []).push(t.id);
  }
  const extras = Object.keys(ids).filter((k) => !known.has(k)).sort();
  const byType: TypeCount[] = [
    ...EVAL_TYPES.map((type) => ({ type, count: ids[type]?.length ?? 0, taskIds: ids[type] ?? [] })),
    ...extras.map((type) => ({ type, count: ids[type]!.length, taskIds: ids[type]! })),
  ];
  return { byType, emptyTypes: byType.filter((x) => x.count === 0).map((x) => x.type), unmapped: Object.entries(unmapped).map(([category, taskIds]) => ({ category, taskIds })) };
}

export function formatCoverage(cov: TypeCoverage, title = "Task type coverage"): string {
  const lines = [`${title}:`, ...cov.byType.map((t) => `  ${t.type}: ${t.count}`)];
  if (cov.emptyTypes.length) lines.push(`  empty: ${cov.emptyTypes.join(", ")}`);
  if (cov.unmapped.length) lines.push(`  unmapped categories: ${cov.unmapped.map((u) => `${u.category} (${u.taskIds.join(", ")})`).join("; ")}`);
  return lines.join("\n");
}

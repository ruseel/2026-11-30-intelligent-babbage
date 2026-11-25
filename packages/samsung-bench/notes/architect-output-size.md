# Architect review: codemode output size (input tokens)

Date: 2026-11-25 KST. Status: design only, nothing implemented. Model: Upstage solar-mini-4-5-preview, codemode-only, adapter `pi-durable`.
Evidence: `runs/up-cm-us` (baseline, 10 us tasks), `runs/up-cm2-dump` (q02 prompt dump), `runs/up-cm-evidence` (q06,q08,q09 with every
model request dumped to req-*.json; `notes/analyze_dump.py runs/up-cm-evidence` reproduces the tables).

## 1. Systems traced

| System | Where | What it does that matters here |
|---|---|---|
| pi-durable codemode tool | `pi-durable/dist/codemode/{codemode,describe,output}.js` | Model sees ONE tool, `codemode({code})`. Scripts call `await tools.samsung_*()` in QuickJS and get the full typed object in JS. Only what the script prints/returns (`console.log`, `return`, `text()`) goes back to the model. |
| Prompt section | `describe.js` `codemodeSection` | `<codemode>` section = TS declarations of tools within `inlineBudget` tokens (default 3000 dropped `samsung_get_product`; bench now sets 12000, all 11 tools fit, ~12.5k chars). The namespace `instructions` are NOT inlined (only `describeNamespace()` returns them). Tool description has no batching or output-size advice. |
| Output cap | `output.js` `DEFAULT_MAX_OUTPUT_TOKENS = 10_000`, `truncate()` | Default cap is 10k tokens (~40k chars) per script. Per-script override only, via a first line `// @options: {"max_output_tokens": N}` (parsed in `pi-codemode/dist/source.js`). No host-level default option in `CodemodeToolOptions` (only sandbox, inlineBudget, models, globals). Truncation keeps head+tail, adds "Warning: truncated output", and says "Full output: <path> (read with offset/limit)", but the model has no read tool, so that hint is a dead end. |
| History resend | Harness, openai-completions | Every turn resends system prompt + all earlier assistant/tool messages. A big result costs (its size x remaining turns). |
| Samsung extension | `pi-durable-samsung/src/extension.ts`, `views.ts`, `schemas.ts` | 11 tools; every tool returns its whole normalized view, with `structuredOutputSchema`. `get_product` returns ALL variants (all colors x storage x carrier). `get_specs` all groups. `compare` all rows (only `specGroups` filters). `get_offers`, `get_footnotes` full lists. The extension can also contribute prompt `sections` (the bench-persona extension already does) but ships none. Namespace instructions exist but are not in the prompt. |
| Bench adapter | `samsung-bench/src/adapters/pi-durable.ts` | Owns: provider wiring, preamble (task persona), `PI_CODEMODE_BUDGET`, `CODEMODE_GUIDE` (batching tip + namespace instructions appended to preamble, added today), `PI_TOOL_MODE`, `PI_DUMP_REQUESTS`. |

Key structural fact: in codemode the library's return value never reaches the model. Cost is decided by what the script prints, so the
lever is the print policy, not the shape of the tool outputs.

## 2. Evidence (3 tasks, 23 model requests, every request dumped)

- Chars sent to the model: system prompt 29% (347k), tool results 64% (778k), assistant 7%, user 0.4%.
- Those 778k chars are only 158k unique chars resent ~4.9x. 90% of the unique result chars (142k of 158k) sit in just 6 results of >5k chars.
- Biggest results: 40.2k chars (q08, a script printing device_facts + whole product for 3 families), 38.7k (q09, `samsung_compare` printed whole),
  38.1k (q06, product+reviews+specs+faq printed together), 15.1k (q09, two whole spec sheets), 10.4k (q06, footnotes+offers).
  Several of these are at the 10k-token default cap. Typical filtered results: 85 to 3.7k chars.
- Same model, same prompt: some scripts print exactly the needed fields (e.g. q02 final result 546 chars; q06 follow-ups of 140 to 700 chars),
  others `JSON.stringify` whole objects. So the model can do it but does not do it reliably. Nothing in the prompt asks for it today.
- Baseline us (`up-cm-us`): 618,373 input / 16,798 output tokens over 10 tasks, 5.6 model turns per task on average,
  max 145k input (q06, 10 turns, 2 script errors) and 100k (q02, 7 turns); min 11k (q01).
  Adapter traces cut each result at 4000 chars, so the dump (not the trace) is the source for result sizes.
- Waste beyond size: q06 spent 8 of 10 scripts on retries (invented `setTimeout`, wrong page/limit args, `live: true` on tools that do not take it).

## 3. Shapes

### Shape A: guidance only (prompt)
```ts
// samsung extension owns its usage guidance and ships it as a prompt section
defineExtension({
  name: "samsung", namespace: SAMSUNG_NAMESPACE, tools,
  sections: [section("samsung", () => SAMSUNG_CODEMODE_TIPS, { tag: false })],
});
export const SAMSUNG_CODEMODE_TIPS: string; // namespace instructions + "print only needed fields" rule + 2 examples
```
Rule + example in the prompt: pick fields in the script (`variants.filter(storage==='256GB' && carrier==='Unlocked').map(({sku,color,price,listPrice,availability})=>...)`),
never `JSON.stringify` a whole product/spec/offer/compare object, one script per question, no timers.
Cost: ~300 to 500 tokens added to every request (system prompt is resent each turn). Depends on the model obeying. No code in the tools. Reversible by deleting one section.

### Shape B: lean tool outputs (change the library API)
```ts
samsung_get_product({ family, category?, sku?, live?, storage?: string; color?: string; carrier?: string; fields?: Array<keyof Variant> })
samsung_get_specs({ family, sku?, groups?: string[] })
samsung_get_offers({ ..., publicOnly?: boolean, brief?: boolean })
// or narrow answer-shaped tools:
samsung_get_price({ family, storage?, color?, carrier? }): Array<{ sku; color; storage; carrier; price; listPrice; savings; availability }>
```
Pros: a lean call is one line. Cons: every new parameter enlarges the 12.5k-char declaration block that is resent every turn;
more parameters means more chances for invented or invalid arguments (already seen: `live: true` on tools without it, q06 retries);
the sandbox already filters for free (`.filter().map()`), so a filter argument duplicates a capability the script has, and gives
two ways to do the same task. Narrow tools only help price questions; the 38-40k results came from compare, specs and multi-family
dumps, which need `groups`/`fields` on several tools. Changes library contract, schemas, tests, and the bench's retrieval adapter. Largest blast radius.

### Shape C: hard cap on codemode output (harness)
```ts
// bench adapter (or any host): wrap the codemode tool registration
function capCodemode(tool: ToolRegistration, maxOutputTokens: number): ToolRegistration
//  execute(args): if the script has no `// @options` line, prepend `// @options: {"max_output_tokens": N}`;
//  if it has one with a larger N, clamp to N.
//  PI_CODEMODE_MAX_OUTPUT_TOKENS, default e.g. 2000 (~8k chars)
```
Pros: bounds the worst case whatever the model does (each result <= ~8k chars; the six giant results become 8k each);
single enforcement point; no library change; no prompt growth. Cons: truncation keeps head+tail and cuts the middle (data loss), the
message points to a file the model cannot read, so the model must re-query (extra turn) or answers from partial data (accuracy risk if the cut hides the needed SKU/price).
Unverified: how to wrap a `ToolRegistration` cleanly in pi-durable 1.6 (README says wrappers exist for park behavior; needs a spike), and whether a script-supplied `@options` can be clamped.

### Shape D (recommended): A + C, each with one owner
- Library (`pi-durable-samsung`) owns HOW to use its tools: ship `SAMSUNG_CODEMODE_TIPS` as the extension's own prompt `section` (namespace instructions + output-discipline rule + short example). Today the adapter holds a copy of this guidance (`CODEMODE_GUIDE` + instructions), so every other host would repeat the work; moving it removes the duplicate.
- Host (bench adapter) owns the BUDGET: `inlineBudget` and a max-output cap. The cap is a safety net, not the plan.
- Preamble stays task persona only (who the user is, cite sources).
- Keep tool outputs unchanged. Revisit Shape B only if A+C leaves a measurable waste in specific tools (e.g. a `groups` filter for `get_specs` if spec dumps stay large).
- Also fix the cap's dead-end hint: set the cap note via the tip ("if output says truncated, rerun printing only the fields you need"), since the library cannot change pi-durable's message.

Why D: one owner per concern (usage guidance with the library, limits with the host); one way to filter data (in the script);
no new parameters in the 12.5k-char declaration block; the model's good behavior is encouraged (A) and the bad case is bounded (C).

## 4. Expected savings (estimates from the 3-task dump, not measured after a change)

- Tool results are 64% of input. If A makes big prints (>5k chars) shrink to about 1.5k chars: unique result chars 158k to ~30k, resent total ~778k to ~150k, so input -45 to -50% overall (system prompt share then rises to ~50%).
- C alone (cap 2000 tokens = ~8k chars): the six >5k results become <= 8k, about -35% of result chars, so input about -20 to -25%.
- A+C: about -45 to -55%, with C mostly protecting the tail. Fewer retries (q06-like) save more but are not modeled.
- The 29% system prompt share (12.5k chars of declarations) is untouched. It could shrink via `inlineBudget` (list only the tools a suite needs) or by relying on prompt caching if the provider supports it (Upstage usage reports `cached_tokens`; not verified to be effective).

## 5. Risks to accuracy

- A: the model prints too few fields and misses a fact (e.g. q07 weights, q08 list price were already dropped in baseline when answers were narrow); a wrong example could bias toward one family. Mitigate by an example that names how to choose fields from the question and by keeping `fetchedAt`/url in printed output.
- C: head+tail truncation can hide the middle of a long array; the model may answer from partial data without noticing. Mitigate by cap high enough (>=2000 tokens) and a visible "truncated" warning (already present).
- B: argument hallucination and API surface growth; stale filters (e.g. `carrier` strings differ per family).
- Measurement: the Solar model is nondeterministic (q09 passed 100% in baseline and 83% in the evidence run); small runs (3 to 10 tasks) cannot show a score change below ~10 points. Compare tokens per task and results with fact-level diffs, and repeat key tasks.
- Data drift: baseline failure q05 (`delivery_nov27`) is date drift in live data, not model or harness.

## 6. US baseline so far (no judge, Solar codemode, concurrency 1)

`up-cm-us`: 9/10 passed, mean score 92.9% (retrieval-only baseline: 7/10, 86.7%). Fails/deductions: q05 delivery date (data drift, critical fact),
q07 weights not mentioned (-0.11, still pass), q08 list price 1399.99 not stated (-0.2, pass). The 10 tasks took 16 to 97 s each. kr suite: not run on this setup
(an accidental start of the kr run was killed and its empty output moved to `runs/up-cm-kr-aborted-baseline`).

## 7. Decision needed

Approve D (A in the samsung extension + C in the adapter) or pick another shape. Nothing is implemented. The adapter already has the budget
fix, codemode-only mode, batching guide and request dump (these are in the current baseline).

/**
 * A lookup that samsung.com answered with "no such thing": an answer to report, not an outage.
 * `code` is what a caller branches on; `didYouMean` lists real family slugs or SKUs to retry with.
 * `discontinued`: the page exists but redirects away (end of sale), as /jp/smartphones/galaxy-z-flip7/buy/ does.
 */
export type LookupCode = "unknown_family" | "unknown_sku" | "no_data" | "discontinued";

export class SamsungLookupError extends Error {
  readonly code: LookupCode;
  readonly didYouMean: string[];
  constructor(code: LookupCode, message: string, didYouMean: string[] = []) {
    super(message);
    this.name = "SamsungLookupError";
    this.code = code;
    this.didYouMean = didYouMean;
  }
}

/** What a tool returns instead of throwing, so one failed call in a script does not reject its siblings. */
export type ToolErrorCode = LookupCode | "unavailable" | "failed";
export type ToolError = { code: ToolErrorCode; message: string; didYouMean?: string[] };

/** Lookup errors keep their code; samsung.com outages (HTTP error, block page, timeout) are "unavailable"; anything else "failed". */
export function toToolError(e: unknown): ToolError {
  if (e instanceof SamsungLookupError) return { code: e.code, message: e.message, ...(e.didYouMean.length ? { didYouMean: e.didYouMean } : {}) };
  const message = e instanceof Error ? e.message : String(e);
  return { code: e instanceof Error && e.name === "SamsungApiError" ? "unavailable" : "failed", message };
}

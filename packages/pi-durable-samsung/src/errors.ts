/**
 * A lookup that samsung.com answered with "no such thing": an answer to report, not an outage.
 * `code` is what a caller branches on; `didYouMean` lists real family slugs or SKUs to retry with.
 */
export type LookupCode = "unknown_family" | "unknown_sku" | "no_data";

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

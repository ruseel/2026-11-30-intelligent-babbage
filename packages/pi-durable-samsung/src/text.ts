/** Small HTML-to-text helpers (no DOM; works in Workers). */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", reg: "®", trade: "™", copy: "©", pound: "£", theta: "θ", hellip: "…", bull: "•", deg: "°", times: "×" };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e.toLowerCase()] ?? m),
  );
}

export function stripHtml(s: string): string {
  return s
    .replace(/<sup[^>]*>.*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e.toLowerCase()] ?? m),
    )
    .replace(/\s+/g, " ")
    .trim();
}

/** HTML fragment -> readable text with line breaks kept (`<br>`, `</p>`, `</li>` become newlines). */
export function htmlToText(s: string): string {
  return decodeEntities(
    s
      .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/div>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\u00a0/g, " "),
  )
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/** `<br>`-separated lines of a Compare-JSON cell, without placeholder lines ("-", "N/A"). */
export function htmlLines(s: string | undefined): string[] {
  if (!s) return [];
  return htmlToText(s)
    .split("\n")
    .filter((l) => l && l !== "-" && l.toUpperCase() !== "N/A");
}

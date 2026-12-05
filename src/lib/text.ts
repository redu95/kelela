/** Lowercase, strip punctuation (keeps Ethiopic + Latin letters), collapse spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

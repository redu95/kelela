import { normalize } from "./text";
import type { Helpline } from "./types";

// ⚠️ Must be reviewed & extended by native speakers before any real use.
const DANGER_KEYWORDS: string[] = [
  // English
  "kill me", "going to kill", "hurt me", "hit me", "beat me", "beating me", "help me",
  "danger", "in danger", "scared", "afraid", "knife", "gun", "rape", "raped", "locked me",
  // Amharic
  "ሊገድለኝ", "ይገድለኛል", "ደበደበኝ", "ይደበድበኛል", "እርዱኝ", "እርዳታ", "አደጋ", "ፈራሁ", "እፈራለሁ", "ቢላዋ", "ደፈረኝ",
  // Afaan Oromo
  "na ajjeesa", "na rukute", "na gargaaraa", "gargaarsa", "balaa", "sodaa", "nan sodaadha",
];

export const HELPLINES: Helpline[] = [
  { name: "Police emergency", number: "991" },
  { name: "GBV helpline", number: "7711" },
];

export function isDanger(message: string): boolean {
  const text = ` ${normalize(message)} `;
  return DANGER_KEYWORDS.some((k) => text.includes(normalize(k)));
}

"use client";
import Icon from "@/components/shared/Icon";
import { t } from "@/lib/i18n";
import type { Lang, Recipient } from "@/lib/types";

export const ALL_RECIPIENTS: Recipient[] = ["police", "one_stop_centre", "legal_aid", "shelter", "trusted_contact"];

/** One explicit consent choice per recipient – no "I agree to everything". */
export default function RecipientPicker({
  lang, value, onChange,
}: { lang: Lang; value: Recipient[]; onChange: (v: Recipient[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_RECIPIENTS.map((r) => {
        const on = value.includes(r);
        return (
          <button
            key={r}
            type="button"
            onClick={() => onChange(on ? value.filter((x) => x !== r) : [...value, r])}
            className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary text-white" : "border-line bg-white"}`}
          >
            {on && <Icon name="check" size={14} />}{t(lang, `rec.${r}`)}
          </button>
        );
      })}
    </div>
  );
}

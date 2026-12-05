import { NextResponse } from "next/server";
import { db } from "@/lib/store";
import { raiseSilentAlert } from "@/lib/alerts";
import { containsCodeWord } from "@/lib/codeword";
import { HELPLINES, isDanger } from "@/lib/danger";
import { normalize } from "@/lib/text";
import content from "@/data/chat-content.json";
import type { ChatEntry, ChatReply, Lang } from "@/lib/types";

const entries = content as ChatEntry[];

const NEUTRAL: Record<Lang, string> = {
  en: "Okay, noted 🌙 Is there anything else you'd like to know?",
  am: "እሺ፣ ተመዝግቧል 🌙 ሌላ ማወቅ የምትፈልጊው ነገር አለ?",
  om: "Tole, galmaa'eera 🌙 Waan biraa beekuu barbaaddu qabdaa?",
};
const DANGER: Record<Lang, string> = {
  en: "Your safety comes first. If you are in danger now, call one of these numbers. You can also press SOS, or talk to a person.",
  am: "ደህንነትሽ ይቀድማል። አሁን አደጋ ላይ ከሆንሽ ከእነዚህ ቁጥሮች አንዱን ደውዪ። 'አደጋ' የሚለውን መጫን ወይም ከሰው ጋር መነጋገር ትችያለሽ።",
  om: "Nageenyi kee dursa. Amma balaa keessa yoo jirte, lakkoofsa kana keessaa tokko bilbili.",
};
const FALLBACK: Record<Lang, string> = {
  en: "I'm not sure about that one. I only answer from checked information. Would you like to talk to a person?",
  am: "ስለዚህ እርግጠኛ አይደለሁም። የምመልሰው ከተረጋገጠ መረጃ ብቻ ነው። ከሰው ጋር መነጋገር ትፈልጊያለሽ?",
  om: "Kana irratti mirkanaa'aa miti. Odeeffannoo mirkanaa'e qofaan deebisa. Nama waliin dubbachuu barbaaddaa?",
};

// Order matters: 1) code word (silent)  2) danger check  3) vetted answer only.
// The bot never sees other users' data, so prompt-injection has nothing to leak.
export async function POST(req: Request) {
  const { message = "", lang = "en", profileId } = (await req.json()) as {
    message?: string; lang?: Lang; profileId?: string;
  };
  const l: Lang = ["en", "am", "om"].includes(lang) ? lang : "en";
  const text = String(message).slice(0, 500);

  // Public site sends no profile → no code-word check there.
  const profile = profileId ? db.profiles.get(profileId) : undefined;
  if (profile && containsCodeWord(text, profile.codeWord)) {
    raiseSilentAlert(profile, "code_word");
    return NextResponse.json<ChatReply>({ reply: NEUTRAL[l], kind: "answer", offerHuman: false });
  }

  if (isDanger(text)) {
    return NextResponse.json<ChatReply>({ reply: DANGER[l], kind: "danger", helplines: HELPLINES, offerHuman: true });
  }

  const n = ` ${normalize(text)} `;
  let best: ChatEntry | undefined;
  let bestScore = 0;
  for (const e of entries) {
    const score = e.keywords.filter((k) => n.includes(normalize(k))).length;
    if (score > bestScore) { best = e; bestScore = score; }
  }
  if (best) {
    return NextResponse.json<ChatReply>({ reply: best.answer[l] ?? best.answer.en, kind: "answer", offerHuman: true });
  }
  return NextResponse.json<ChatReply>({ reply: FALLBACK[l], kind: "fallback", offerHuman: true });
}

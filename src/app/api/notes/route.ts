import { NextResponse } from "next/server";
import { db, DEMO_PROFILE_ID } from "@/lib/store";
import { raiseSilentAlert } from "@/lib/alerts";
import { containsCodeWord } from "@/lib/codeword";

// The disguised calendar's "note for today". Notes are NOT stored.
// If the note contains her code word, a silent alert is raised.
// The response is identical either way, so nothing on screen changes.
export async function POST(req: Request) {
  const { text } = (await req.json()) as { text?: string };
  const profile = db.profiles.get(DEMO_PROFILE_ID)!;

  if (text && containsCodeWord(text, profile.codeWord)) {
    raiseSilentAlert(profile, "code_word");
  }
  return NextResponse.json({ saved: true });
}

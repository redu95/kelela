import { NextResponse } from "next/server";
import { profileByDevice } from "@/lib/store";
import { raiseSilentAlert } from "@/lib/alerts";
import { containsCodeWord } from "@/lib/codeword";

// The disguised calendar's "note for today". Notes are NOT stored.
// If the note contains her code word, a silent alert is raised.
// The response is identical either way, so nothing on screen changes.
export async function POST(req: Request) {
  const { text, deviceKey } = (await req.json()) as { text?: string; deviceKey?: string };
  const profile = profileByDevice(deviceKey);
  if (profile && text && containsCodeWord(text, profile.codeWord)) {
    raiseSilentAlert(profile, "code_word");
  }
  return NextResponse.json({ saved: true });
}

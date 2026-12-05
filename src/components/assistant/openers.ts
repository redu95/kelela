// When the assistant starts a conversation by itself ("initiates sometimes", like Flo).
// Only ever shown INSIDE the unlocked app or on the public site – never as a phone notification.
import type { MyCase } from "@/lib/types";
import { DAILY_TIPS, type L, type Option } from "./flows";

export interface Opener { id: string; say: L[]; options: Option[] }

const go = (label: L, next: string): Option => ({ label, action: { type: "go", next } });
const isSixteenDays = (d: Date) => (d.getMonth() === 10 && d.getDate() >= 25) || (d.getMonth() === 11 && d.getDate() <= 10);

/** Highest-priority opener she hasn't seen yet in this session, or null. */
export function appOpener(cases: MyCase[], seen: Set<string>, now = new Date()): Opener | null {
  const list: Opener[] = [];

  for (const c of cases) for (const r of c.referrals) {
    if (r.status === "awaiting_consent") {
      list.push({
        id: `consent-${r.id}`,
        say: [{ en: `${r.fromOrgName.split(" (")[0]} is asking your permission to involve another service. Only you can decide.`, am: `${r.fromOrgName.split(" (")[0]} ሌላ አገልግሎት ለማሳተፍ ፈቃድሽን ይጠይቃል። መወሰን የምትችዪው አንቺ ብቻ ነሽ።` }],
        options: [{ label: { en: "Open My case", am: "የእኔ ጉዳይን ክፈቺ" }, action: { type: "open", tab: "case" } }, go({ en: "What does this mean?", am: "ይህ ምን ማለት ነው?" }, "after")],
      });
    }
    if (r.status === "accepted") {
      const shelter = r.toRole === "shelter";
      list.push({
        id: `accepted-${r.id}`,
        say: [{ en: `Good news: ${r.toServiceName.split(" (")[0]} accepted your referral. Would you like to know what to expect?`, am: `መልካም ዜና፦ ${r.toServiceName.split(" (")[0]} ሪፈራልሽን ተቀብሏል። ምን እንደሚጠብቅሽ ማወቅ ትፈልጊያለሽ?` }],
        options: [go({ en: "Yes, tell me", am: "አዎ፣ ንገረኝ" }, shelter ? "expectShelter" : "expectCentre"), go({ en: "Not now", am: "አሁን አይደለም" }, "start")],
      });
    }
  }

  const recent = cases.find((c) => now.getTime() - Date.parse(c.createdAt) < 24 * 3600_000);
  if (recent) {
    list.push({
      id: `checkin-${recent.id}`,
      say: [{ en: "You reached out earlier. I wanted to check in – how are you feeling right now?", am: "ቀደም ብለሽ እርዳታ ጠይቀሻል። ልጠይቅሽ ፈለግሁ – አሁን እንዴት ነሽ?" }],
      options: [
        go({ en: "I'm okay", am: "ደህና ነኝ" }, "start"),
        go({ en: "I'm scared", am: "ፈርቻለሁ" }, "danger"),
        go({ en: "I feel overwhelmed", am: "ጭንቀት ተሰምቶኛል" }, "feeling"),
        go({ en: "What happens next?", am: "ቀጥሎ ምን ይሆናል?" }, "after"),
      ],
    });
  }

  if (isSixteenDays(now)) {
    list.push({
      id: `16days-${now.getFullYear()}`,
      say: [{ en: "These are the 16 Days of Activism against gender-based violence (25 Nov – 10 Dec). Want to learn your rights in 1 minute?", am: "እነዚህ ጾታዊ ጥቃትን የመቃወም 16 ቀናት ናቸው (ከኅዳር 16 – ታኅሣሥ 1)። መብትሽን በ1 ደቂቃ ማወቅ ትፈልጊያለሽ?" }],
      options: [go({ en: "Yes", am: "አዎ" }, "law"), go({ en: "Maybe later", am: "ምናልባት በኋላ" }, "start")],
    });
  }

  const day = Math.floor(now.getTime() / 86_400_000);
  list.push({
    id: `tip-${day}`,
    say: [DAILY_TIPS[day % DAILY_TIPS.length]],
    options: [go({ en: "Make a safety plan", am: "የደህንነት እቅድ አውጪ" }, "plan1"), go({ en: "Other topics", am: "ሌሎች ርዕሶች" }, "start")],
  });

  return list.find((o) => !seen.has(o.id)) ?? null;
}

export function publicOpener(now = new Date()): Opener {
  return isSixteenDays(now)
    ? {
        id: "public-16days",
        say: [{ en: "Hi 👋 It's the 16 Days of Activism. Have a question about violence, your rights or where to get help? I can answer anonymously.", am: "ሰላም 👋 የ16ቱ የንቅናቄ ቀናት ናቸው። ስለ ጥቃት፣ ስለ መብትሽ ወይም እርዳታ የት እንደሚገኝ ጥያቄ አለሽ? ማንነትሽን ሳልጠይቅ እመልሳለሁ።" }],
        options: [go({ en: "Show topics", am: "ርዕሶችን አሳይ" }, "start"), { label: { en: "🚨 I need help now", am: "🚨 አሁን እርዳታ እፈልጋለሁ" }, action: { type: "go", next: "danger" } }],
      }
    : {
        id: "public-hello",
        say: [{ en: "Hi 👋 Have a question? I can help – anonymously, nothing is saved.", am: "ሰላም 👋 ጥያቄ አለሽ? መርዳት እችላለሁ – ማንነትሽ አይጠየቅም፣ ምንም አይቀመጥም።" }],
        options: [go({ en: "Show topics", am: "ርዕሶችን አሳይ" }, "start")],
      };
}

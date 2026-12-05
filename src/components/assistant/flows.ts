// Kelela Assistant – guided conversations (like Flo's Health Assistant: quick replies,
// short self-checks, vetted answers). Client-safe data. Nothing typed or tapped is stored.
// ⚠️ All content must be reviewed by a GBV expert and native speakers before real use.
import type { Lang } from "@/lib/types";

export type L = Partial<Record<Lang, string>> & { en: string };
export const lx = (lang: Lang, v: L) => v[lang] ?? v.en;

export type AppTab = "sos" | "report" | "help" | "case" | "feed";
export type Action =
  | { type: "go"; next: string }
  | { type: "open"; tab: AppTab }          // app only
  | { type: "call"; number: string }
  | { type: "link"; href: string }          // public site anchor
  | { type: "check"; answer: "yes" | "no" | "unsure" } // self-check answer
  | { type: "about" };

export interface Option { label: L; action: Action; only?: "app" | "public" }
export interface FlowNode { say: L[]; options?: Option[]; checkTag?: CheckTag }

export type CheckTag = "emotional" | "control" | "economic" | "physical" | "sexual" | "online";

const back: Option = { label: { en: "Other topics", am: "ሌሎች ርዕሶች" }, action: { type: "go", next: "start" } };
const call991: Option = { label: { en: "📞 Call 991 (police)", am: "📞 991 ደውዪ (ፖሊስ)" }, action: { type: "call", number: "991" } };
const call7711: Option = { label: { en: "📞 Call 7711 (helpline)", am: "📞 7711 ደውዪ" }, action: { type: "call", number: "7711" } };
const talkExpert: Option = { label: { en: "Talk to a verified expert", am: "ከተረጋገጠ ባለሙያ ጋር ተነጋገሪ" }, action: { type: "open", tab: "help" }, only: "app" };
const seeServices: Option = { label: { en: "See verified services", am: "የተረጋገጡ አገልግሎቶችን እዪ" }, action: { type: "link", href: "#help" }, only: "public" };
const reportSafely: Option = { label: { en: "Report safely", am: "በደህንነት ሪፖርት አድርጊ" }, action: { type: "open", tab: "report" }, only: "app" };

const yesNo = (): Option[] => [
  { label: { en: "Yes", am: "አዎ" }, action: { type: "check", answer: "yes" } },
  { label: { en: "No", am: "አይ" }, action: { type: "check", answer: "no" } },
  { label: { en: "Not sure", am: "እርግጠኛ አይደለሁም" }, action: { type: "check", answer: "unsure" } },
];

export const CHECK_ORDER = ["check1", "check2", "check3", "check4", "check5", "check6"];

export const TAG_LABEL: Record<CheckTag, L> = {
  emotional: { en: "emotional abuse", am: "ስሜታዊ ጥቃት" },
  control: { en: "controlling behaviour", am: "ተቆጣጣሪ ባህሪ" },
  economic: { en: "economic violence", am: "ኢኮኖሚያዊ ጥቃት" },
  physical: { en: "physical violence", am: "አካላዊ ጥቃት" },
  sexual: { en: "sexual violence", am: "ወሲባዊ ጥቃት" },
  online: { en: "online (technology-facilitated) abuse", am: "የኦንላይን ጥቃት" },
};

export const FLOWS: Record<string, FlowNode> = {
  start: {
    say: [{ en: "Hi, I'm Kelela Assistant 🌸 I'm a chatbot, not a person. What would you like to talk about?", am: "ሰላም፣ እኔ የከለላ ረዳት ነኝ 🌸 ሰው ሳልሆን ቻትቦት ነኝ። ስለ ምን ማውራት ትፈልጊያለሽ?" }],
    options: [
      { label: { en: "🚨 I need help now", am: "🚨 አሁን እርዳታ እፈልጋለሁ" }, action: { type: "go", next: "danger" } },
      { label: { en: "Is what's happening to me abuse?", am: "እየደረሰብኝ ያለው ጥቃት ነው?" }, action: { type: "go", next: "checkIntro" } },
      { label: { en: "Make a safety plan", am: "የደህንነት እቅድ አውጪ" }, action: { type: "go", next: "plan1" } },
      { label: { en: "Someone harasses me online", am: "በኦንላይን ያስቸግሩኛል" }, action: { type: "go", next: "online1" } },
      { label: { en: "My rights & the law", am: "መብቴና ሕጉ" }, action: { type: "go", next: "law" } },
      { label: { en: "What happens after I report?", am: "ሪፖርት ካደረግሁ በኋላ ምን ይሆናል?" }, action: { type: "go", next: "after" }, only: "app" },
      { label: { en: "Find support", am: "ድጋፍ ፈልጊ" }, action: { type: "go", next: "services" } },
      { label: { en: "How does this assistant work?", am: "ይህ ረዳት እንዴት ይሰራል?" }, action: { type: "about" } },
    ],
  },

  danger: {
    say: [
      { en: "Your safety comes first. If you are in danger right now, call for help.", am: "ደህንነትሽ ይቀድማል። አሁን አደጋ ላይ ከሆንሽ እርዳታ ጥሪ።" },
      { en: "If you can't talk, the SOS button sends a silent alert to the people you trust.", am: "መናገር ካልቻልሽ የአደጋ ቁልፉ ለምታምኛቸው በድብቅ ማስጠንቀቂያ ይልካል።" },
    ],
    options: [
      call991, call7711,
      { label: { en: "Send SOS", am: "አደጋ ላኪ" }, action: { type: "open", tab: "sos" }, only: "app" },
      { label: { en: "I'm safe for now", am: "አሁን ደህና ነኝ" }, action: { type: "go", next: "start" } },
    ],
  },

  // ---- Self-check (like Flo's symptom checker – information, not a diagnosis) ----
  checkIntro: {
    say: [
      { en: "Let's go through 6 short questions. Your answers are not saved anywhere.", am: "6 አጫጭር ጥያቄዎችን እንመልከት። መልሶችሽ የትም አይቀመጡም።" },
      { en: "This is information to help you decide what to do – not a diagnosis or a legal decision.", am: "ይህ ቀጣዩን ለመወሰን የሚረዳ መረጃ ነው – ምርመራ ወይም የሕግ ውሳኔ አይደለም።" },
    ],
    options: [
      { label: { en: "Start", am: "ጀምሪ" }, action: { type: "go", next: "check1" } },
      back,
    ],
  },
  check1: { checkTag: "emotional", say: [{ en: "1/6 · Does someone often insult you, threaten you, or make you feel afraid?", am: "1/6 · አንድ ሰው ብዙ ጊዜ ይሰድብሻል፣ ያስፈራራሻል ወይም ፍርሃት ያሳድርብሻል?" }], options: yesNo() },
  check2: { checkTag: "control", say: [{ en: "2/6 · Do they control where you go, who you see, or check your phone?", am: "2/6 · የምትሄጂበትን፣ የምታገኛቸውን ይቆጣጠራሉ ወይም ስልክሽን ይፈትሻሉ?" }], options: yesNo() },
  check3: { checkTag: "economic", say: [{ en: "3/6 · Do they take your money or stop you from working?", am: "3/6 · ገንዘብሽን ይወስዳሉ ወይም እንዳትሰሪ ይከለክላሉ?" }], options: yesNo() },
  check4: { checkTag: "physical", say: [{ en: "4/6 · Have they hit, pushed, slapped or hurt you?", am: "4/6 · መተውሽ፣ ገፍተውሽ፣ በጥፊ መተውሽ ወይም ጎድተውሽ ያውቃሉ?" }], options: yesNo() },
  check5: { checkTag: "sexual", say: [{ en: "5/6 · Have they forced or pressured you into sexual acts?", am: "5/6 · ወሲባዊ ድርጊት እንድትፈጽሚ አስገድደውሽ ወይም ጫና አሳድረውብሽ ያውቃሉ?" }], options: yesNo() },
  check6: { checkTag: "online", say: [{ en: "6/6 · Has anyone shared, or threatened to share, your photos – or harassed you online?", am: "6/6 · አንድ ሰው ፎቶሽን አጋርቷል ወይም ለማጋራት አስፈራርቷል – ወይም በኦንላይን አስቸግሮሻል?" }], options: yesNo() },

  // ---- Safety plan ----
  plan1: {
    say: [{ en: "Step 1 of 4 · Choose one trusted person. Agree on a code phrase that means \"I need help\" – like your Kelela code phrase.", am: "ደረጃ 1/4 · አንድ የምታምኚው ሰው ምረጪ። \"እርዳታ እፈልጋለሁ\" የሚል ሚስጥራዊ ሐረግ ተስማሙ።" }],
    options: [{ label: { en: "Next", am: "ቀጣይ" }, action: { type: "go", next: "plan2" } }, back],
  },
  plan2: {
    say: [{ en: "Step 2 of 4 · Keep copies of important documents (ID, birth certificates, marriage papers) with someone you trust.", am: "ደረጃ 2/4 · የአስፈላጊ ሰነዶች ቅጂዎችን (መታወቂያ፣ የልደት ሰርተፊኬት፣ የጋብቻ ወረቀት) ከምታምኚው ሰው ጋር አስቀምጪ።" }],
    options: [{ label: { en: "Next", am: "ቀጣይ" }, action: { type: "go", next: "plan3" } }, back],
  },
  plan3: {
    say: [{ en: "Step 3 of 4 · If you can, set aside a little money and keep your phone charged. Learn 991 and 7711 by heart.", am: "ደረጃ 3/4 · ከቻልሽ ትንሽ ገንዘብ አስቀምጪ፣ ስልክሽን ቻርጅ አድርጊ። 991 እና 7711ን በቃልሽ ያዢ።" }],
    options: [{ label: { en: "Next", am: "ቀጣይ" }, action: { type: "go", next: "plan4" } }, back],
  },
  plan4: {
    say: [{ en: "Step 4 of 4 · Know where you would go: a trusted person's home or the nearest One-Stop Centre. Plan how to get there quickly.", am: "ደረጃ 4/4 · ወዴት እንደምትሄጂ እወቂ፦ የምታምኚው ሰው ቤት ወይም ቅርብ የአንድ ማዕከል አገልግሎት። በፍጥነት እንዴት እንደምትደርሺ አቅጃ።" }],
    options: [talkExpert, seeServices, back],
  },

  // ---- Online abuse ----
  online1: {
    say: [
      { en: "I'm sorry this is happening. Online abuse is real violence, and it's not your fault.", am: "ይህ ስለደረሰብሽ አዝናለሁ። የኦንላይን ጥቃት እውነተኛ ጥቃት ነው፤ ያንቺ ጥፋት አይደለም።" },
      { en: "1) Don't reply or pay. 2) Screenshot messages with dates as evidence. 3) Report and block the account. 4) Change passwords and turn on two-step login.", am: "1) አትመልሺ ወይም አትክፈዪ። 2) መልእክቶችን ከቀን ጋር ስክሪንሾት አድርጊ። 3) አካውንቱን ሪፖርት አድርጊና አግጂ። 4) የይለፍ ቃልሽን ቀይሪ።" },
    ],
    options: [
      { label: { en: "They threaten to share my photos", am: "ፎቶዬን እናጋራለን ብለው ያስፈራሩኛል" }, action: { type: "go", next: "online2" } },
      talkExpert, back,
    ],
  },
  online2: {
    say: [
      { en: "Threatening to share intimate images is a crime (sextortion). Paying usually leads to more demands.", am: "የግል ፎቶዎችን አጋራለሁ ብሎ ማስፈራራት ወንጀል ነው። መክፈል ብዙውን ጊዜ ተጨማሪ ጥያቄ ያስከትላል።" },
      { en: "Keep the evidence, don't delete the chat, and report it. You can get free legal help.", am: "ማስረጃውን ያዢ፣ ውይይቱን አታጥፊ፣ ሪፖርት አድርጊ። ነፃ የሕግ ድጋፍ ማግኘት ትችያለሽ።" },
    ],
    options: [reportSafely, call7711, back],
  },

  // ---- Law ----
  law: {
    say: [{ en: "Which topic?", am: "የትኛው ርዕስ?" }],
    options: [
      { label: { en: "Violence at home", am: "የቤት ውስጥ ጥቃት" }, action: { type: "go", next: "lawHome" } },
      { label: { en: "Rape & sexual violence", am: "አስገድዶ መድፈርና ወሲባዊ ጥቃት" }, action: { type: "go", next: "lawSexual" } },
      { label: { en: "Child marriage & FGM", am: "ያለዕድሜ ጋብቻና ግርዛት" }, action: { type: "go", next: "lawHarmful" } },
      { label: { en: "Free legal aid", am: "ነፃ የሕግ ድጋፍ" }, action: { type: "go", next: "lawAid" } },
      back,
    ],
  },
  lawHome: { say: [{ en: "Violence by a husband or family member is a crime under Ethiopian law. You can report it to the police or a One-Stop Centre. I can't give legal decisions – a lawyer can explain your options.", am: "በባል ወይም በቤተሰብ አባል የሚፈጸም ጥቃት በኢትዮጵያ ሕግ ወንጀል ነው። ለፖሊስ ወይም ለአንድ ማዕከል አገልግሎት ሪፖርት ማድረግ ትችያለሽ።" }], options: [talkExpert, reportSafely, seeServices, back] },
  lawSexual: { say: [{ en: "Rape is a serious crime. If it happened recently, going to a One-Stop Centre within 72 hours helps with emergency medical care and evidence. It is free.", am: "አስገድዶ መድፈር ከባድ ወንጀል ነው። በቅርቡ ከሆነ በ72 ሰዓት ውስጥ ወደ አንድ ማዕከል አገልግሎት መሄድ ለአስቸኳይ ሕክምናና ለማስረጃ ይረዳል። ነፃ ነው።" }], options: [call7711, seeServices, talkExpert, back] },
  lawHarmful: { say: [{ en: "Child marriage and FGM are prohibited in Ethiopia. If a girl is at risk, call 7711 or the police – you can do this anonymously.", am: "ያለዕድሜ ጋብቻና ግርዛት በኢትዮጵያ የተከለከሉ ናቸው። አንዲት ልጅ አደጋ ላይ ከሆነች 7711 ወይም ፖሊስ ደውዪ – ማንነትሽን ሳትገልጪ ይቻላል።" }], options: [call7711, call991, back] },
  lawAid: { say: [{ en: "Free legal aid clinics can explain your rights and help with court. Verified lawyers also volunteer in Kelela.", am: "ነፃ የሕግ ድጋፍ ሰጪዎች መብትሽን ሊያስረዱሽና በፍርድ ቤት ሊረዱሽ ይችላሉ። የተረጋገጡ ጠበቆችም በከለላ በበጎ ፈቃድ ይሰራሉ።" }], options: [talkExpert, seeServices, back] },

  // ---- After reporting (app) ----
  after: {
    say: [
      { en: "You choose who receives your report. Only those organisations see it – and only what you shared.", am: "ሪፖርትሽን ማን እንደሚቀበል የምትመርጪው አንቺ ነሽ። እነዚያ ድርጅቶች ብቻ ያዩታል – ያጋራሽውን ብቻ።" },
      { en: "If they think another service can help (like a safe house), they must ask your permission first. You'll see it in My case, and you can stop sharing at any time.", am: "ሌላ አገልግሎት (እንደ መጠለያ) ሊረዳ ይችላል ብለው ካሰቡ መጀመሪያ ፈቃድሽን መጠየቅ አለባቸው። በ'የእኔ ጉዳይ' ታይዋለሽ፤ በማንኛውም ጊዜ ማጋራቱን ማቆም ትችያለሽ።" },
    ],
    options: [{ label: { en: "Open My case", am: "የእኔ ጉዳይን ክፈቺ" }, action: { type: "open", tab: "case" }, only: "app" }, reportSafely, back],
  },

  expectShelter: {
    say: [{ en: "At a safe house you get a safe bed, food and support from trained staff. Its address is private – staff will arrange how you get there by phone. You can bring your children.", am: "በመጠለያ ደህንነቱ የተጠበቀ መኝታ፣ ምግብና ከሰለጠኑ ሰራተኞች ድጋፍ ታገኛለሽ። አድራሻው ሚስጥር ነው – እንዴት እንደምትደርሺ በስልክ ያመቻቻሉ። ልጆችሽን ይዘሽ መምጣት ትችያለሽ።" }],
    options: [{ label: { en: "Open My case", am: "የእኔ ጉዳይን ክፈቺ" }, action: { type: "open", tab: "case" }, only: "app" }, back],
  },
  expectCentre: {
    say: [{ en: "At a One-Stop Centre a nurse, a counsellor, police and a legal advisor work together, so you tell your story once. Everything is free.", am: "በአንድ ማዕከል አገልግሎት ነርስ፣ አማካሪ፣ ፖሊስና የሕግ አማካሪ አብረው ይሰራሉ፤ ታሪክሽን አንድ ጊዜ ብቻ ትናገሪያለሽ። ሁሉም ነፃ ነው።" }],
    options: [{ label: { en: "Open My case", am: "የእኔ ጉዳይን ክፈቺ" }, action: { type: "open", tab: "case" }, only: "app" }, back],
  },

  feeling: {
    say: [{ en: "Thank you for telling me. Whatever you're feeling is okay. Would you like something that might help right now?", am: "ስለነገርሽኝ አመሰግናለሁ። የሚሰማሽ ማንኛውም ስሜት ትክክል ነው። አሁን ሊረዳሽ የሚችል ነገር ትፈልጊያለሽ?" }],
    options: [
      { label: { en: "A calming exercise", am: "የማረጋጊያ ልምምድ" }, action: { type: "go", next: "breathe" } },
      talkExpert, call7711, back,
    ],
  },
  breathe: {
    say: [{ en: "Let's breathe together: in through your nose for 4… hold for 4… out slowly for 6. Repeat 4 times. Notice 5 things you can see around you.", am: "አብረን እንተንፍስ፦ በአፍንጫሽ ለ4 ቁጠሪ አስገቢ… ለ4 ያዢ… ለ6 ቀስ ብለሽ አውጪ። 4 ጊዜ ድገሚ። በዙሪያሽ የምታይያቸውን 5 ነገሮች አስተውዪ።" }],
    options: [{ label: { en: "That helped", am: "ረድቶኛል" }, action: { type: "go", next: "start" } }, talkExpert],
  },

  services: {
    say: [{ en: "One-Stop Centres give free medical care, counselling, police and legal help in one place. The 7711 helpline can connect you to a safe house.", am: "የአንድ ማዕከል አገልግሎቶች ነፃ ሕክምና፣ ምክር፣ ፖሊስና የሕግ ድጋፍ በአንድ ቦታ ይሰጣሉ። 7711 ከመጠለያ ጋር ሊያገናኝሽ ይችላል።" }],
    options: [seeServices, talkExpert, call7711, back],
  },
};

/** Daily tips the assistant may start a conversation with. */
export const DAILY_TIPS: L[] = [
  { en: "Tip of the day: you can change who receives each report – nobody sees it unless you choose them.", am: "የዕለቱ ምክር፦ እያንዳንዱን ሪፖርት ማን እንደሚቀበል መቀየር ትችያለሽ።" },
  { en: "Tip of the day: check which apps can see your location in your phone settings.", am: "የዕለቱ ምክር፦ በስልክሽ ቅንብሮች የትኞቹ መተግበሪያዎች ያለሽበትን ቦታ እንደሚያዩ ፈትሺ።" },
  { en: "Tip of the day: a safety plan takes 2 minutes. Want to make one together?", am: "የዕለቱ ምክር፦ የደህንነት እቅድ 2 ደቂቃ ይወስዳል። አብረን እናውጣ?" },
  { en: "Tip of the day: controlling money is a form of violence. You have the right to your own income.", am: "የዕለቱ ምክር፦ ገንዘብ መቆጣጠር የጥቃት አይነት ነው። በራስሽ ገቢ መብት አለሽ።" },
];

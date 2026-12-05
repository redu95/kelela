// Public landing-page copy (sections added for the "intro to Kelela" brief).
// English is complete. Amharic: TODO native-speaker review. Afaan Oromo: TODO – falls back to English.
// ⚠️ Items marked PLACEHOLDER must be verified by a legal / GBV expert before launch.
import type { IconName } from "@/components/shared/Icon";
import type { Lang } from "@/lib/types";

export type L = Partial<Record<Lang, string>> & { en: string };
export const lt = (lang: Lang, v: L) => v[lang] ?? v.en;

export const HERO_CTA = {
  getApp: { en: "Get the Safe app", am: "ደህንነቱ የተጠበቀውን መተግበሪያ ያግኙ" }, // TODO am review
  howItWorks: { en: "See how it works", am: "እንዴት እንደሚሰራ ይመልከቱ" }, // TODO am review
};

export const WHY = {
  title: { en: "Why Kelela", am: "ለምን ከለላ" },
  intro: { en: "Many survivors never reach help – not because help doesn't exist, but because asking for it can feel unsafe.", am: "ብዙ ተረፊዎች እርዳታ አያገኙም – እርዳታ ስለሌለ ሳይሆን መጠየቁ አደገኛ ስለሚመስል ነው።" },
  cards: [
    { icon: "anonymous", title: { en: "Fear and stigma", am: "ፍርሃትና መገለል" }, body: { en: "Worry about what family or neighbours will say, or that speaking up makes things worse.", am: "ቤተሰብ ወይም ጎረቤት ምን ይላሉ የሚል ስጋት፣ ወይም መናገር ነገሮችን ያባብሳል የሚል ፍርሃት።" } },
    { icon: "justice", title: { en: "Distrust of authorities", am: "በተቋማት አለመተማመን" }, body: { en: "Not knowing who will listen, or whether a report will be taken seriously.", am: "ማን እንደሚያዳምጥ ወይም ሪፖርቱ በቁም ነገር ይወሰዳል ወይ አለማወቅ።" } },
    { icon: "lock", title: { en: "A phone that isn't private", am: "ግላዊ ያልሆነ ስልክ" }, body: { en: "A partner or family member who checks messages, apps and history.", am: "መልእክቶችን፣ መተግበሪያዎችንና ታሪክን የሚፈትሽ የትዳር አጋር ወይም ቤተሰብ።" } },
  ] as { icon: IconName; title: L; body: L }[],
  closing: { en: "Help is free and confidential. You decide what happens next.", am: "እርዳታ ነፃና ሚስጥራዊ ነው። ቀጥሎ ምን እንደሚሆን የምትወስኚው አንቺ ነሽ።" },
};

export const HOW = {
  title: { en: "How it works", am: "እንዴት ይሰራል" },
  steps: [
    { title: { en: "Open it", am: "ይክፈቱት" }, body: { en: "On the phone it looks like an everyday app. Only you know how to open the real one.", am: "በስልክ ላይ የተለመደ መተግበሪያ ይመስላል። እውነተኛውን እንዴት እንደሚከፍቱ የሚያውቁት እርስዎ ብቻ ነዎት።" } },
    { title: { en: "Choose what to share", am: "ምን እንደሚያጋሩ ይምረጡ" }, body: { en: "No name, phone or email needed. Share only what you want – an area instead of GPS, a menu instead of long text.", am: "ስም፣ ስልክ ወይም ኢሜይል አያስፈልግም። የሚፈልጉትን ብቻ ያጋሩ።" } },
    { title: { en: "Choose who to tell", am: "ለማን እንደሚነግሩ ይምረጡ" }, body: { en: "Police, a One-Stop Centre, legal aid or a shelter – only the ones you pick see anything, and you can stop sharing at any time.", am: "ፖሊስ፣ የአንድ ማዕከል አገልግሎት፣ የሕግ ድጋፍ ወይም መጠለያ – የመረጧቸው ብቻ ያያሉ፤ በማንኛውም ጊዜ ማቆም ይችላሉ።" } },
  ],
};

export const NEWS_TABS = { all: { en: "All", am: "ሁሉም" }, event: { en: "Events", am: "ዝግጅቶች" }, post: { en: "Tips", am: "ምክሮች" } };

// PLACEHOLDER – every answer must be verified by a legal / GBV expert. No laws or statistics invented.
export const RIGHTS_FAQ: { q: L; a: L }[] = [
  { q: { en: "What counts as gender-based violence?", am: "ጾታዊ ጥቃት ምንድን ነው?" }, a: { en: "[PLACEHOLDER – expert to verify] Any harm done to someone because of their gender: physical, sexual, emotional, economic or online abuse, and harmful practices such as child marriage or FGM.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] በጾታ ምክንያት የሚደርስ ማንኛውም ጉዳት፦ አካላዊ፣ ወሲባዊ፣ ስሜታዊ፣ ኢኮኖሚያዊ ወይም የኦንላይን ጥቃት እና ጎጂ ልማዶች።" } },
  { q: { en: "Where can I report?", am: "የት ሪፖርት ማድረግ እችላለሁ?" }, a: { en: "[PLACEHOLDER – expert to verify] You can go to a police station, a One-Stop Centre, or call 991 (police) or 7711 (helpline). You can also report through the Safe app.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] ፖሊስ ጣቢያ፣ የአንድ ማዕከል አገልግሎት ወይም 991 / 7711 መደወል ይችላሉ።" } },
  { q: { en: "What is a One-Stop Centre?", am: "የአንድ ማዕከል አገልግሎት ምንድን ነው?" }, a: { en: "[PLACEHOLDER – expert to verify] A place where medical care, counselling, police and legal support work together, so you tell your story once.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] ሕክምና፣ ምክር፣ ፖሊስና የሕግ ድጋፍ አብረው የሚሰሩበት ቦታ።" } },
  { q: { en: "Is legal aid free?", am: "የሕግ ድጋፍ ነፃ ነው?" }, a: { en: "[PLACEHOLDER – expert to verify] Free legal aid providers exist. They can explain your options and help with court.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] ነፃ የሕግ ድጋፍ ሰጪዎች አሉ።" } },
  { q: { en: "What happens after I report?", am: "ሪፖርት ካደረግሁ በኋላ ምን ይሆናል?" }, a: { en: "[PLACEHOLDER – expert to verify] The organisation you chose contacts you only in the way you agreed. If another service could help, they must ask your permission first.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] የመረጡት ድርጅት በተስማሙበት መንገድ ብቻ ያገኝዎታል። ሌላ አገልግሎት ለማሳተፍ መጀመሪያ ፈቃድዎን ይጠይቃሉ።" } },
  { q: { en: "Can I report anonymously?", am: "ማንነቴን ሳልገልጽ ሪፖርት ማድረግ እችላለሁ?" }, a: { en: "[PLACEHOLDER – expert to verify] In the Safe app, partners never see your name. Sharing an exact location or a phone number can make you identifiable, so share only what you choose.", am: "[ጊዜያዊ – ባለሙያ ያረጋግጥ] በመተግበሪያው ውስጥ አጋሮች ስምዎን አያዩም። ትክክለኛ ቦታ ወይም ስልክ ማጋራት ማንነትዎን ሊያሳውቅ ይችላል።" } },
];

export const HELP = {
  need: { en: "I need", am: "የሚያስፈልገኝ" },
  region: { en: "Area", am: "አካባቢ" },
  language: { en: "Language", am: "ቋንቋ" },
  any: { en: "Any", am: "ማንኛውም" },
  needs: { medical: { en: "Medical care", am: "ሕክምና" }, legal: { en: "Legal help", am: "የሕግ ድጋፍ" }, shelter: { en: "Safe shelter", am: "መጠለያ" }, counselling: { en: "Counselling", am: "ምክር" } },
  none: { en: "No service matches these filters. Call 7711 and they will help you find one.", am: "የሚመሳሰል አገልግሎት የለም። 7711 ይደውሉ።" },
  free: { en: "Free", am: "ነፃ" },
  expectTitle: { en: "What to expect when you call", am: "ሲደውሉ ምን ይጠብቁ" },
  expect: { en: "A trained person answers. You don't have to give your name. You can ask questions first and decide later. If you can't talk freely, say \"wrong number\" and hang up – you can call again later.", am: "የሰለጠነ ሰው ይመልሳል። ስምዎን መስጠት የለብዎትም። መጀመሪያ ጥያቄ መጠየቅና በኋላ መወሰን ይችላሉ። በነፃነት መናገር ካልቻሉ \"የተሳሳተ ቁጥር\" ብለው ይዝጉ።" },
};

export const FEATURES: { icon: IconName; title: L; body: L; soon?: boolean }[] = [
  { icon: "moon", title: { en: "Disguised look", am: "የተደበቀ ገጽታ" }, body: { en: "Looks like an everyday app, so others don't know what it is.", am: "የተለመደ መተግበሪያ ይመስላል።" } },
  { icon: "password", title: { en: "Secret PIN", am: "ሚስጥራዊ ቁጥር" }, body: { en: "The real app opens only with your secret gesture and PIN.", am: "እውነተኛው መተግበሪያ በሚስጥራዊ ምልክትና ቁጥር ብቻ ይከፈታል።" } },
  { icon: "anonymous", title: { en: "Anonymous report", am: "ስም-አልባ ሪፖርት" }, body: { en: "No name, phone or email needed to report.", am: "ለሪፖርት ስም፣ ስልክ ወይም ኢሜይል አያስፈልግም።" } },
  { icon: "key", title: { en: "Silent code word", am: "ድብቅ ሚስጥራዊ ቃል" }, body: { en: "Type your secret phrase and a silent alert goes out. Nothing changes on screen.", am: "ሚስጥራዊ ሐረግዎን ሲጽፉ በድብቅ ማስጠንቀቂያ ይላካል።" } },
  { icon: "lock", title: { en: "Emergency (duress) PIN", am: "የአደጋ ጊዜ ቁጥር" }, body: { en: "If someone forces you to open it, a second PIN shows an empty screen and alerts help.", am: "እንዲከፍቱ ቢገደዱ ሁለተኛ ቁጥር ባዶ ገጽ ያሳያል፣ እርዳታም ይጠራል።" } },
  { icon: "users", title: { en: "Trusted contacts", am: "የሚታመኑ ሰዎች" }, body: { en: "Let a person you trust know when you need help.", am: "እርዳታ ሲፈልጉ የሚያምኑትን ሰው ያሳውቁ።" }, soon: true },
  { icon: "location", title: { en: "One-time location", am: "አንድ ጊዜ ቦታ ማጋራት" }, body: { en: "Location is asked only when you send an alert, and it expires.", am: "ቦታ የሚጠየቀው ማስጠንቀቂያ ሲልኩ ብቻ ነው፤ ይሰረዛልም።" } },
  { icon: "report", title: { en: "Case code", am: "የመከታተያ ኮድ" }, body: { en: "Follow your case and see who is helping – without giving your name.", am: "ስምዎን ሳይሰጡ ጉዳይዎን ይከታተሉ።" } },
  { icon: "shieldUser", title: { en: "Safety plan", am: "የደህንነት እቅድ" }, body: { en: "Make a step-by-step plan in two minutes.", am: "በሁለት ደቂቃ ደረጃ በደረጃ እቅድ ያውጡ።" } },
  { icon: "bot", title: { en: "Safe chatbot", am: "ደህንነቱ የተጠበቀ ቻትቦት" }, body: { en: "Answers from reviewed content, and helplines first when you're in danger.", am: "ከተገመገመ ይዘት ይመልሳል፤ አደጋ ሲኖር መጀመሪያ የስልክ መስመሮችን ያሳያል።" } },
  { icon: "exit", title: { en: "Quick exit", am: "ፈጣን መውጫ" }, body: { en: "One tap leaves instantly – the back button won't bring it back.", am: "አንድ ንክኪ ወዲያው ያስወጣል።" } },
];

export const APP = {
  featuresTitle: { en: "What the Safe app does", am: "መተግበሪያው ምን ያደርጋል" },
  soon: { en: "Coming soon", am: "በቅርቡ" },
  installTitle: { en: "How to get it", am: "እንዴት ማግኘት ይቻላል" },
  installIntro: { en: "The Safe app is a web app – no app store, nothing to download from a store. For your safety we don't publish its name or link here. A trusted person gives it to you.", am: "መተግበሪያው የድር መተግበሪያ ነው – መደብር አያስፈልግም። ለደህንነትዎ ስሙንና ሊንኩን እዚህ አናትምም። የሚታመን ሰው ይሰጥዎታል።" },
  get: [
    { en: "Ask at any One-Stop Centre or health centre, call 7711, or ask a trusted women's group or social worker.", am: "በአንድ ማዕከል አገልግሎት ወይም ጤና ጣቢያ ይጠይቁ፣ 7711 ይደውሉ፣ ወይም የሚያምኑትን የሴቶች ማህበር ይጠይቁ።" },
    { en: "They show you the link in person and help you set it up – it takes about 2 minutes.", am: "ሊንኩን በአካል ያሳዩዎታል፤ ለማዘጋጀት 2 ደቂቃ ይወስዳል።" },
  ],
  android: { en: "Android (Chrome)", am: "አንድሮይድ (Chrome)" },
  androidSteps: [
    { en: "Open the link in Chrome.", am: "ሊንኩን በChrome ይክፈቱ።" },
    { en: "Tap the ⋮ menu → \"Add to Home screen\" (or \"Install app\").", am: "⋮ ምናሌ → \"Add to Home screen\" ይንኩ።" },
    { en: "It appears on your home screen like any everyday app.", am: "እንደ ተለመደ መተግበሪያ በመነሻ ገጽዎ ይታያል።" },
  ],
  iphone: { en: "iPhone (Safari)", am: "አይፎን (Safari)" },
  iphoneSteps: [
    { en: "Open the link in Safari.", am: "ሊንኩን በSafari ይክፈቱ።" },
    { en: "Tap Share (□↑) → \"Add to Home Screen\".", am: "Share (□↑) → \"Add to Home Screen\" ይንኩ።" },
    { en: "Tap \"Add\". It looks like an everyday app.", am: "\"Add\" ይንኩ። የተለመደ መተግበሪያ ይመስላል።" },
  ],
};

export const PRIVACY = {
  title: { en: "Your safety and privacy", am: "ደህንነትዎና ግላዊነትዎ" },
  neverTitle: { en: "Kelela never", am: "ከለላ በፍጹም" },
  never: [
    { en: "Tracks your location continuously – it's asked only at the moment you send an alert, and it expires.", am: "ቦታዎን በቀጣይነት አይከታተልም – የሚጠየቀው ማስጠንቀቂያ ሲልኩ ብቻ ነው።" },
    { en: "Stores your reports, chats or notes in the browser.", am: "ሪፖርቶችዎን፣ ውይይቶችዎን ወይም ማስታወሻዎችዎን በብራውዘሩ ውስጥ አያስቀምጥም።" },
    { en: "Sends notifications that could be seen on your lock screen.", am: "በስልክ ማያ ላይ የሚታዩ ማሳወቂያዎችን አይልክም።" },
    { en: "Shares your case with an organisation you didn't choose – except in an emergency where your life is in danger, and you are told why.", am: "ያልመረጡት ድርጅት ጋር ጉዳይዎን አያጋራም – ሕይወትዎ አደጋ ላይ ካልሆነ በስተቀር፤ ምክንያቱም ይነገርዎታል።" },
    { en: "Uses trackers, ads or analytics.", am: "መከታተያዎችን፣ ማስታወቂያዎችን ወይም ትንታኔዎችን አይጠቀምም።" },
  ],
  limitsTitle: { en: "Honest limits", am: "ታማኝ ገደቦች" },
  limits: [
    { en: "If you share an exact location or a phone number, you can be identified, even in an anonymous report.", am: "ትክክለኛ ቦታ ወይም ስልክ ቁጥር ካጋሩ ስም-አልባ ሪፖርት ቢሆንም ሊታወቁ ይችላሉ።" },
    { en: "If someone has installed spyware (stalkerware) on your phone, no app can fully protect you. Use a safer phone if you can, or call 7711.", am: "አንድ ሰው በስልክዎ ላይ የስለላ ሶፍትዌር ከጫነ ማንኛውም መተግበሪያ ሙሉ በሙሉ ሊጠብቅዎ አይችልም። ከተቻለ ሌላ ስልክ ይጠቀሙ ወይም 7711 ይደውሉ።" },
    { en: "Visiting this website can appear in your browser history. Use a private tab.", am: "ይህን ድረ-ገጽ መጎብኘት በብራውዘር ታሪክ ሊታይ ይችላል። የግል ገጽ ይጠቀሙ።" },
  ],
};

export const FAQ: { q: L; a: L }[] = [
  { q: { en: "Will someone see I visited this site?", am: "ይህን ድረ-ገጽ መጎብኘቴን ሰው ያያል?" }, a: { en: "It can appear in your browser history. Use a private / incognito tab, press Exit (or Esc twice) to leave quickly, and delete this site from your history afterwards.", am: "በብራውዘር ታሪክ ሊታይ ይችላል። የግል ገጽ ይጠቀሙ፣ በፍጥነት ለመውጣት Exit ይጫኑ፣ ከዚያ ከታሪክ ያጥፉ።" } },
  { q: { en: "Is it really anonymous?", am: "በእርግጥ ስም-አልባ ነው?" }, a: { en: "Partners never see your name, and none is needed. But details you choose to share – like an exact location or a phone number – can identify you. You decide what to share.", am: "አጋሮች ስምዎን አያዩም። ነገር ግን የሚያጋሩት ዝርዝር እንደ ትክክለኛ ቦታ ማንነትዎን ሊያሳውቅ ይችላል።" } },
  { q: { en: "What if my phone is monitored?", am: "ስልኬ ቢፈተሽስ?" }, a: { en: "The Safe app looks like an everyday app and keeps nothing about violence on the phone. If you think spyware is installed, use a different phone or call 7711 from a safe phone.", am: "መተግበሪያው የተለመደ መተግበሪያ ይመስላል፤ ስለ ጥቃት ምንም በስልኩ ላይ አያስቀምጥም። የስለላ ሶፍትዌር ካለ ሌላ ስልክ ይጠቀሙ።" } },
  { q: { en: "Does it cost anything?", am: "ክፍያ አለው?" }, a: { en: "No. The app, the helplines 991 and 7711, One-Stop Centres and free legal aid do not charge you. Normal mobile data may apply.", am: "አይ። መተግበሪያው፣ 991 እና 7711፣ የአንድ ማዕከል አገልግሎቶችና ነፃ የሕግ ድጋፍ አያስከፍሉም።" } },
  { q: { en: "Will the police come without my permission?", am: "ያለ ፈቃዴ ፖሊስ ይመጣል?" }, a: { en: "Only the organisations you choose receive your report or alert. If your life is in immediate danger, call 991.", am: "የመረጧቸው ድርጅቶች ብቻ ሪፖርትዎን ይቀበላሉ። ሕይወትዎ አደጋ ላይ ከሆነ 991 ይደውሉ።" } },
  { q: { en: "I'm worried about a friend. What can I do?", am: "ስለ ጓደኛዬ እጨነቃለሁ። ምን ማድረግ እችላለሁ?" }, a: { en: "Listen without judging, let her lead, and share the 7711 helpline. Don't confront the person causing harm – it can put her at more risk.", am: "ሳይፈርዱ ያዳምጡ፣ እሷ ትምራ፣ 7711ን ያጋሩ። ጉዳት የሚያደርሰውን ሰው አይጋፈጡ – አደጋዋን ሊጨምር ይችላል።" } },
];

export const PARTNERS = {
  title: { en: "For partners", am: "ለአጋሮች" },
  body: { en: "One-Stop Centres, police units, NGOs, legal aid groups and shelters can join Kelela to receive consent-based alerts and referrals – seeing only what survivors choose to share.", am: "የአንድ ማዕከል አገልግሎቶች፣ ፖሊስ፣ መንግሥታዊ ያልሆኑ ድርጅቶች፣ የሕግ ድጋፍ ሰጪዎችና መጠለያዎች ከለላን መቀላቀል ይችላሉ።" },
  contact: { en: "Contact us: partners@kelela.test", am: "ያግኙን፦ partners@kelela.test" },
  signIn: { en: "Partner sign-in", am: "የአጋር መግቢያ" },
};

export const FOOTER_DANGER = { en: "If you are in immediate danger, call 991.", am: "አፋጣኝ አደጋ ላይ ከሆኑ 991 ይደውሉ።" };
export const FAQ_TITLE = { en: "Questions", am: "ጥያቄዎች" };

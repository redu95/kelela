// Public-site copy. ⚠️ Amharic must be reviewed by a native speaker.
import type { Lang } from "@/lib/types";

type L = Partial<Record<Lang, string>> & { en: string };
export const tx = (lang: Lang, v: L) => v[lang] ?? v.en;

export const COPY = {
  nav: { news: { en: "News & events", am: "ዜናና ዝግጅቶች" }, rights: { en: "Know your rights", am: "መብትሽን እወቂ" }, help: { en: "Get help", am: "እርዳታ" }, app: { en: "Safe app", am: "ደህንነቱ የተጠበቀ መተግበሪያ" } },
  heroTitle1: { en: "You are not alone.", am: "ብቻሽን አይደለሽም።" },
  heroTitle2: { en: "Help is free and confidential.", am: "እርዳታ ነፃና ሚስጥራዊ ነው።" },
  getHelp: { en: "Get help", am: "እርዳታ ያግኙ" },
  footerTagline: { en: "Information, safe reporting and verified support for women and girls facing violence in Ethiopia.", am: "በኢትዮጵያ ጥቃት ለሚደርስባቸው ሴቶችና ልጃገረዶች መረጃ፣ ደህንነቱ የተጠበቀ ሪፖርትና የተረጋገጠ ድጋፍ።" },
  footLearn: { en: "Learn", am: "ይማሩ" },
  footHelp: { en: "Get help", am: "እርዳታ" },
  footPartners: { en: "Partners", am: "አጋሮች" },
  heroBody: {
    en: "Information on gender-based violence, your rights, community events and verified services across Ethiopia – in Amharic, Afaan Oromo and English.",
    am: "ስለ ጾታዊ ጥቃት፣ ስለ መብትሽ፣ ስለ ማህበረሰብ ዝግጅቶችና በመላው ኢትዮጵያ ስላሉ የተረጋገጡ አገልግሎቶች መረጃ።",
  },
  call991: { en: "Police emergency", am: "የፖሊስ አደጋ ጊዜ" },
  call7711: { en: "GBV helpline", am: "የጾታዊ ጥቃት የስልክ መስመር" },
  safety: {
    en: "Worried someone checks your phone or browser? Use a private/incognito tab, press Exit (or Esc twice) to leave instantly, and clear this page from your history.",
    am: "አንድ ሰው ስልክሽን ወይም ብራውዘርሽን ይፈትሻል ብለሽ ትጨነቂያለሽ? የግል (incognito) ገጽ ተጠቀሚ፣ ወዲያው ለመውጣት 'ውጣ'ን ተጫኚ፣ ይህን ገጽ ከታሪክ አጥፊ።",
  },
  newsTitle: { en: "News & events", am: "ዜናና ዝግጅቶች" },
  rightsTitle: { en: "Know your rights", am: "መብትሽን እወቂ" },
  helpTitle: { en: "Verified support services", am: "የተረጋገጡ የድጋፍ አገልግሎቶች" },
  helpBody: { en: "All listed organisations are verified partners. Shelter locations are never published – call 7711 to be connected safely.", am: "የተዘረዘሩት ሁሉ የተረጋገጡ አጋሮች ናቸው። የመጠለያ ቦታዎች በፍጹም አይታተሙም – በደህና ለመገናኘት 7711 ይደውሉ።" },
  appTitle: { en: "A private app that doesn't look like one", am: "የማይመስል ሚስጥራዊ መተግበሪያ" },
  appBody: {
    en: "Kelela also has a private app for reporting, silent alerts and safe referrals. On the phone it looks like an everyday app – so for your safety we never publish its name or icon here.",
    am: "ከለላ ለሪፖርት፣ ለድብቅ ማስጠንቀቂያና ለደህንነቱ የተጠበቀ ሪፈራል ሚስጥራዊ መተግበሪያ አለው። በስልክ ላይ የተለመደ መተግበሪያ ይመስላል – ለደህንነትሽ ስሙንና ምልክቱን እዚህ አናትምም።",
  },
  appHow: {
    en: ["Ask at any One-Stop Centre or health centre", "Call the 7711 helpline", "Ask a trusted women's group or social worker"],
    am: ["በማንኛውም የአንድ ማዕከል አገልግሎት ወይም ጤና ጣቢያ ጠይቂ", "ወደ 7711 ደውዪ", "የምታምኚውን የሴቶች ማህበር ወይም ማህበራዊ ሰራተኛ ጠይቂ"],
  },
  partners: { en: "Are you a police station, One-Stop Centre, legal aid provider or shelter?", am: "ፖሊስ ጣቢያ፣ የአንድ ማዕከል አገልግሎት፣ የሕግ ድጋፍ ሰጪ ወይም መጠለያ ነዎት?" },
  partnersCta: { en: "Partner sign-in", am: "የአጋር መግቢያ" },
  event: { en: "Event", am: "ዝግጅት" },
  tip: { en: "Tip", am: "ምክር" },
  empty: { en: "No news yet.", am: "እስካሁን ዜና የለም።" },
};

export const RIGHTS: { icon: "justice" | "sos" | "report" | "hospital" | "shield" | "users"; title: L; body: L }[] = [
  { icon: "sos", title: { en: "Violence is never your fault", am: "ጥቃት በፍጹም ያንቺ ጥፋት አይደለም" },
    body: { en: "Physical, sexual, emotional, economic and online violence are all forms of GBV. No reason justifies it.", am: "አካላዊ፣ ወሲባዊ፣ ስሜታዊ፣ ኢኮኖሚያዊና የኦንላይን ጥቃት ሁሉም ጾታዊ ጥቃቶች ናቸው። ምንም ምክንያት አያጸድቀውም።" } },
  { icon: "justice", title: { en: "The law protects you", am: "ሕጉ ይጠብቅሻል" },
    body: { en: "Ethiopian law prohibits rape, domestic violence and harmful practices such as child marriage and FGM. Free legal aid is available.", am: "የኢትዮጵያ ሕግ አስገድዶ መድፈርን፣ የቤት ውስጥ ጥቃትንና እንደ ያለዕድሜ ጋብቻና ግርዛት ያሉ ጎጂ ልማዶችን ይከለክላል። ነፃ የሕግ ድጋፍ አለ።" } },
  { icon: "hospital", title: { en: "Go within 72 hours", am: "በ72 ሰዓት ውስጥ ሂጂ" },
    body: { en: "After sexual violence, One-Stop Centres give free medical care, counselling, police and legal support in one place. Going within 72 hours helps emergency care.", am: "ከወሲባዊ ጥቃት በኋላ የአንድ ማዕከል አገልግሎቶች ነፃ ሕክምና፣ ምክር፣ ፖሊስና የሕግ ድጋፍ በአንድ ቦታ ይሰጣሉ። በ72 ሰዓት ውስጥ መሄድ ይረዳል።" } },
  { icon: "report", title: { en: "Controlling money is violence", am: "ገንዘብ መቆጣጠር ጥቃት ነው" },
    body: { en: "Taking your income or stopping you from working is economic violence. You have the right to your own money and work.", am: "ገቢሽን መውሰድ ወይም እንዳትሰሪ መከልከል ኢኮኖሚያዊ ጥቃት ነው። በራስሽ ገንዘብና ስራ መብት አለሽ።" } },
  { icon: "shield", title: { en: "Threatened with your photos?", am: "በፎቶሽ ያስፈራሩሻል?" },
    body: { en: "Don't pay or negotiate. Screenshot the messages with dates, report the account to the platform, change your passwords and ask for help.", am: "አትክፈዪ ወይም አትደራደሪ። መልእክቶቹን ከቀን ጋር ስክሪንሾት አድርጊ፣ አካውንቱን ሪፖርት አድርጊ፣ የይለፍ ቃልሽን ቀይሪ፣ እርዳታ ጠይቂ።" } },
  { icon: "users", title: { en: "You decide who knows", am: "ማን እንደሚያውቅ የምትወስኚው አንቺ ነሽ" },
    body: { en: "Services must keep your information confidential and share it only with your consent – except when your life is in immediate danger.", am: "አገልግሎቶች መረጃሽን በሚስጥር መያዝና በፈቃድሽ ብቻ ማጋራት አለባቸው – ሕይወትሽ አፋጣኝ አደጋ ላይ ካልሆነ በስተቀር።" } },
];

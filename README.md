# ከለላ Kelela – hidden inside ጨረቃ Chereka

**BRUH-ENAT Women's Tech Innovation Hackathon 2026 · Track 1: Reporting GBV & Accessing Support**

> Kelela hides inside Chereka. To anyone else it's a moon calendar. To her, it's cover.

⚠️ **SYNTHETIC DATA ONLY.** No real survivor information may be collected, stored or used — not in code, tests, prompts, screenshots or demos.

## Run it

```bash
npm install
cp .env.example .env.local   # optional – demo defaults work without it
npm run dev
```

| URL | Who |
|---|---|
| http://localhost:3000/kelela | Survivor app (looks like the Chereka cycle calendar) |
| http://localhost:3000 | Public awareness site (news & events, rights, helplines, partners). In production: its own domain, never names the disguised app |
| http://localhost:3000/demo | Demo guide: links to everything + partner logins (demo mode only) |
| http://localhost:3000/login | Partner portal sign-in (police, organisations, admin) |
| http://localhost:3000/responder | Responder dashboard (police, One-Stop Centre, legal aid, shelter) |
| http://localhost:3000/admin | Admin: overview, experts, events & posts, partner accounts |

On a laptop the survivor app is shown inside a phone frame; on a real phone it is full screen.

### Partner portal demo accounts (synthetic, local only)
Defined in `src/data/demo-accounts.ts` and clickable on the login page in dev mode.
Roles: admin · police · one_stop_centre · legal_aid · shelter. 5 wrong passwords → 5-minute lock.
Accounts and sessions live in memory: restarting `npm run dev` resets everything.

### First-time setup (no registration)
First tap on the moon (3×) on a new browser opens **setup**: PIN, emergency (duress) PIN, secret code phrase, area,
who may receive alerts, optional recovery code. No name, phone or email. The browser keeps ONE random key under a
calendar-looking name (`chereka.calendar.device`); everything else stays on the server. Restore on a new phone with
recovery code + PIN (the old phone is signed out). In dev, the setup screen has a "use the demo profile" link.
Restarting `npm run dev` wipes profiles – the app then simply shows setup again.

### Demo credentials (synthetic, demo profile)
| | |
|---|---|
| Secret entry | Tap the 🌙 moon **3 times quickly** |
| Real PIN | `1234` |
| Duress PIN | `0000` → harmless calendar + silent alert |
| Code word | `red tomatoes` → works in chat **and** in the calendar's "note for today" |
| Quick exit | **Exit** button, or press **Esc twice** |

## 6-step demo story (open `/` and `/responder` side by side)
1. Calendar opens → tap the moon 3× → PIN `1234` → Kelela.
2. **Report**: anonymous by default, area (no GPS), type from a menu, choose who receives it → reference code + nearest verified services.
3. **Code word**: in Ask, type "remind me to buy red tomatoes" → normal reply; alert appears on `/responder`.
4. **Responder** (sign in as police at `/login`): sees only consented fields → Acknowledge → Dispatch → Close (location deleted).
5. **Chatbot**: "what is economic abuse?" → vetted answer; "he is going to kill me" → helplines 991 / 7711 first.
6. **Quick exit** at any moment → weather page, Back button doesn't return.

Bonus: lock → calendar note "buy red tomatoes" → silent alert. Duress PIN `0000` → decoy + alert.

## Structure
```
src/app/page.tsx            survivor app – ONE route, screens switch by state (no history trail)
src/app/responder|admin     org dashboard / posts admin
src/app/api/*               Node route handlers (auth/unlock, notes, reports, alerts, chat, services, professionals, posts)
src/components/disguise     CycleTracker, PinPad
src/components/survivor     SurvivorApp + Report / SOS / Chat / Experts / News panels
src/components/responder    AlertBoard
src/components/shared       QuickExit, LanguageSwitcher, SyntheticBadge
src/lib/types.ts            ⭐ shared contracts – announce changes to the team
src/lib/store.ts            in-memory DB (server only)
src/lib/alerts.ts           silent alerts (code word / duress)
src/lib/codeword.ts, danger.ts, geo.ts, i18n.ts, api.ts, quickExit.ts
src/data/*.json             SYNTHETIC services, regions, experts, posts, vetted chat content
docs/                       architecture + Do No Harm answers (for the deck)
```

## Team rules
- Branch per person: `feat/<name>`. Pull `main` and merge every 1–2 hours. One person merges.
- Own your folders (see the team table in `docs/architecture.md`) to avoid conflicts.
- Private repo, MFA on GitHub, secrets only in `.env.local`. No analytics/ad SDKs. Log events, never people.
- Amharic & Afaan Oromo strings in `src/lib/i18n.ts` and `src/data/chat-content.json` **must be reviewed by a native speaker**.

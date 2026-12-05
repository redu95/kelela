# Kelela – Architecture (for the Day-1 architecture deck)

## Overview
One Next.js (React + Node) app → one repo, one deploy.

```
 Survivor phone (browser)                    Next.js server (Node)                    Responder (verified org)
┌──────────────────────────┐   HTTPS   ┌─────────────────────────────────┐   HTTPS   ┌────────────────────────┐
│ "/" Chereka calendar      │ ───────▶ │ /api/auth/unlock  PIN / duress   │ ◀──────── │ /responder dashboard    │
│  ├ moon ×3 → PIN pad      │           │ /api/notes        code word check│  poll 3s  │  sees consented fields  │
│  └ Kelela (state only)    │           │ /api/chat  code word→danger→vetted│           │  ack → dispatch → close │
│    Report · SOS · Ask     │           │ /api/reports      consent filter │           └────────────────────────┘
│    Experts · News · Exit  │           │ /api/alerts       nearest service│
│ nothing stored on device  │           │ in-memory store (synthetic)      │
└──────────────────────────┘           └─────────────────────────────────┘
```

## Data flow & protection
| Data | Collected? | Where | Protection |
|---|---|---|---|
| Name | Optional display name only | server memory | never shown to responders |
| Location | Only on SOS, only if she picks "exact"; otherwise area | alert | expires after 24h, deleted on close |
| Report details | Optional free text, max 1000 chars | server memory | shared only with recipients she ticked |
| Phone | Only if she wants a callback | report | — |
| Chat messages | Not stored | React memory only | gone on exit/lock/refresh |
| Calendar notes | Not stored | — | only scanned for code word |
| PINs | Hashed | server | demo: SHA-256; production: argon2/bcrypt |
| Logs | Events + IDs only | stdout | no names, numbers, locations or message text |

## Device-level safety (threat: the abuser has her phone)
- Disguised as a working cycle calendar (title, icon, content).
- Single route → browser history only shows "Chereka". `location.replace` quick exit.
- No localStorage/cookies, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, no notifications.
- Duress PIN → decoy calendar + silent alert. Code word → silent alert, normal-looking reply.
- Auto-lock after 3 min of inactivity; 3 wrong PINs → back to calendar.

## AI / chatbot
Rule-based, answers only from reviewed content (`src/data/chat-content.json`). Order: code word → danger check (helplines 991/7711 first) → vetted answer → "Talk to a person". It never gives legal/medical verdicts and has no access to other users' data.

## Production path (pitch)
Postgres hosted in Ethiopia (Proclamation 1321/2024), encryption at rest, verified-org accounts with MFA + role-based access, audit log, USSD/SMS channel for basic phones, on-device or self-hosted model if AI is added, pilot with One-Stop Centres.

## Team ownership (Day 1)
| Person | Owns |
|---|---|
| Lead | `components/disguise`, `components/shared`, `app/page.tsx`, integration |
| 2 | `components/survivor/ReportFlow`, `SosPanel`, `RecipientPicker` |
| 3 | `ChatPanel`, `api/chat`, `lib/codeword.ts`, `lib/danger.ts`, `data/chat-content.json` |
| 4 | `app/api/*`, `lib/store.ts`, `lib/geo.ts`, `components/responder` |
| 5 | `docs/`, `data/`, `ProfessionalsPanel`, `FeedPanel`, `app/admin`, translations, deck & demo video |

## Partner portal (police & organisations)
- `/login` → scrypt-hashed passwords, random session token in an httpOnly, SameSite=Strict cookie (8 h), 5 failed attempts → 5 min lock, same error for unknown email or wrong password.
- Roles: `admin`, `police`, `one_stop_centre`, `legal_aid`, `shelter`. Server layouts check the role before rendering; every API checks it again.
- Responders: the role comes from the session (not the URL), so a police account can never request One-Stop Centre data.
- Admin: manages experts (pending → verified → suspended), events & posts, partner accounts (create / deactivate – deactivation ends sessions). Admin sees **counts only**, never case details.
- Experts are visible to survivors only when `verified`; licence numbers never leave the admin area.

## Referrals between partners (consent-based)
**Rule: partners never forward a case – only she decides who knows.**

1. A partner who can see a case (she chose their type, or they received a live referral) presses **Refer**: need, target organisation (nearest verified first), urgency, and the minimum fields to share (reference code always; the rest opt-in).
2. Consent:
   - she already chose that type of organisation → **sent** immediately;
   - otherwise **ask her in the app** (silent request behind the PIN, no notification) → *awaiting consent* → she taps Yes/No;
   - or **verbal consent** recorded by the referring organisation (name + time);
   - or **emergency (break-glass)**: urgency *now* + written reason (20+ chars); flagged on the admin overview and shown to her with the reason.
3. The receiver sees **only the ticked fields**, and only while the referral is live → **Accept / Decline (reason) → She arrived → Closed**. A decline lets the sender pick another organisation; she never starts again.
4. A coordination thread exists **per referral**, visible only to the two organisations: quick-reply templates + short notes. Phone numbers and addresses are blocked – those go by phone.
5. **Lead organisation**: the first organisation to act on a case; shown to everyone involved and to her.
6. She sees "My case": who she chose, the lead, every referral and its status, and can **stop sharing** at any time – the receiver loses access immediately.
7. Every step is in the **audit log** (organisation + action + reference code, never content).

"Anonymous" means partners never learn who she is; Kelela keeps an internal link (never sent to partners) so she can approve referrals and withdraw consent.

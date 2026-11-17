# AGENTS.md: A Little Birthday Journey

This file is the standing instruction set for every agent session in this repository.
Read it fully before doing anything. Detailed rules live in `.agents/rules/`; reusable procedures live in `.agents/workflows/` and `.agents/skills/`.

---

## 1. Mission and source of truth

We are building **A Little Birthday Journey**: a mobile-first, interactive birthday website that is a personal gift for one specific person. A cat character guides the visitor through 8 screens (welcome, a small question, a hidden-cat mini game, a gift box, a scrapbook, an optional feelings question, a private guestbook, and a birthday finale).

- **The PRD is the single source of truth:** `docs/PRD.md` (v1.1). If this file and the PRD disagree, the PRD wins on product behavior, and this file wins on engineering process. If something is ambiguous, **ask; do not invent behavior.**
- **Product principle:** *Simple to explore, personal to remember.* Every decision should make the experience feel gentle, warm and effortless. This is not a complex app.
- The audience is one person who will most likely open the link on a phone, possibly inside the WhatsApp or Instagram in-app browser. **Mobile comes first. Always.**

---

## 2. Working agreement (how you must work)

1. **Plan first.** At the start of each task, produce a short plan (files to create or change, approach, risks) and wait for approval before writing code. Do not skip this even for small tasks.
2. **One milestone per session.** Work only on the milestone the user names. Milestones are listed in section 12 and in `docs/PRD.md` section 15. Never start the next milestone on your own.
3. **Stop and report.** When a milestone is done, run the `/check-milestone` workflow, then stop and give a report: what was built, what was verified, what is not done, open questions.
4. **Small, reviewable changes.** Prefer several focused commits over one giant change. Do not refactor unrelated code.
5. **Ask before:**
   - changing the database schema, RLS policies or SQL functions,
   - adding a new dependency (explain why it is needed and its size),
   - deviating from the PRD,
   - deleting files you did not create.
6. **Never guess content.** All visible copy, names, photos and messages come from `src/content.js`. If something is missing there, add a clearly marked `TODO` placeholder and tell the user. Do not write fake personal messages.
7. **Never fabricate verification.** If you could not run or test something, say so plainly.

---

## 3. Tech stack (fixed)

| Area | Choice | Notes |
|---|---|---|
| Framework | React 18+ with Vite | JavaScript (JSX). No TypeScript unless the user asks. |
| Animation | `motion` package, imported from `motion/react` | Do not install both `motion` and `framer-motion`. |
| Backend | Supabase (PostgreSQL) via `@supabase/supabase-js` | Browser uses the **publishable (anon) key only**. |
| Styling | Plain CSS with CSS variables (`src/styles/tokens.css`) plus CSS modules or a single global stylesheet | No Tailwind or component library unless approved. |
| State | `useReducer` + context, a single state machine | **No react-router.** |
| Fonts | Playfair Display, Nunito Sans, Caveat (Google Fonts, or self-hosted for speed) | Use `font-display: swap`. |
| Hosting | Vercel or Netlify (static) | Edge Function for notifications runs on Supabase. |

Keep dependencies minimal. Every new package needs a reason.

---

## 4. Project structure

```
src/
  main.jsx
  App.jsx
  content.js                  # ALL copy, captions, alt text, photo paths, quiz options
  config.js                   # names, feature flags, hotspot coordinates, timings
  state/
    journeyReducer.js         # stages, actions, initial state
    JourneyContext.jsx
  lib/
    supabase.js               # client (publishable key only)
    session.js                # session create / progress / complete
    responses.js              # saveAnswer(), saveGuestbook()
    storage.js                # safe localStorage wrapper (stage + sessionId only)
    audio.js                  # music controller with mute
  hooks/
    useReducedMotion.js
    useSwipe.js
  components/
    JourneyShell.jsx          # layout, transitions, progress dots, back button, mute
    ProgressDots.jsx
    CatCharacter.jsx          # states: sleeping, waking, idle, happy, carryingCake
    Button.jsx
    SpeechBubble.jsx
    Confetti.jsx
    screens/
      Welcome.jsx
      Mood.jsx
      HiddenCat.jsx
      Gift.jsx
      Scrapbook/
        Scrapbook.jsx
        Cover.jsx  PhotoPage.jsx  NotePage.jsx  ClosingPage.jsx  Lightbox.jsx
      Curiosity.jsx
      Guestbook.jsx
      Finale.jsx
  styles/
    tokens.css
    global.css
public/
  cats/  photos/  rooms/  gift/  audio/  og-image.png  robots.txt
supabase/
  migrations/                 # SQL lives here; the USER runs it, not the agent
  functions/notify/           # Edge Function for owner notifications
docs/
  PRD.md
```

Do not invent extra top-level folders without asking.

---

## 5. The journey (state machine)

Stages are numbered 1 to 8 and mirror the PRD:

`1 Welcome` > `2 Mood` > `3 HiddenCat` > `4 Gift` > `5 Scrapbook` > `6 Curiosity` > `7 Guestbook` > `8 Finale`

Rules:

- One reducer owns `{ stage, sessionId, isReplay, answers, gameAttempts, hintUsed }`. Actions: `NEXT`, `BACK`, `ANSWER`, `GAME_MISS`, `GAME_FOUND`, `RESET`.
- If `config.features.curiosity === false`, stage 6 is skipped in both directions (including back navigation and progress dots).
- Screen transitions use `AnimatePresence mode="wait"` (300 to 500 ms). Animations must **never block** navigation buttons.
- Back button is subtle and hidden on stage 1, stage 3 (game) and stage 8 (finale).
- `localStorage` stores **only** `{ stage, sessionId }`. Never store answers, messages, names or anything personal. Wrap every access in try/catch (in-app browsers can block storage).
- On load, resume from the saved stage if valid. A refresh must not restart the journey. After the finale, resuming should land on the finale.
- **Replay:** clears saved progress, creates a **new session with `is_replay = true`**, and returns to stage 1. In replay mode do **not** re-save answers for stage 2 and stage 6. The guestbook stays available.

---

## 6. Content rules

- Every user-visible string is defined in `src/content.js`. Components receive copy via props or an import. **No hardcoded copy in JSX.**
- Placeholders such as `{name}` and `{sender}` are interpolated from `config.recipientName` and `config.senderName` (in `src/config.js`) with the `t()` helper in `src/lib/interpolate.js`.
- Alt text for every photo comes from `content.js`.
- Scrapbook pages are data-driven: an ordered array of `{ type: "photo" | "note" | "closing", ... }`. Adding or removing a page must require only a content change.
- UI language is English by default. If the user changes language, they edit `content.js` only.
- Typographic quotes and the ellipsis character are fine; keep the tone warm, light and never overly romantic.

---

## 7. Design system (summary; full detail in `.agents/rules/design-and-ux.md`)

- Palette tokens: `--cream #F7F3EB`, `--beige #E8D9CE`, `--rose #D9A9A0`, `--rose-strong #A9645A`, `--sage #777C69`, `--brown #594638`.
- **Primary button background is `--rose-strong`** with white text (contrast about 4.5:1). Never white text on `--rose`.
- Fonts: Playfair Display for headings, Nunito Sans for body, Caveat for handwriting (sticky notes, captions).
- Layout: mobile-first, content column max-width about 430px centered on larger screens. Scrapbook becomes a two-page spread at 900px and above.
- Use `dvh`, never `100vh`. Respect safe-area insets. Inputs are at least 16px so iOS does not zoom.
- Touch targets are at least 44 by 44 px.
- Do **not** render the fake browser window chrome that appears in the mockup. That is presentation styling only.

---

## 8. Backend and security: HARD RULES

These are non-negotiable. Details and code patterns are in `.agents/rules/supabase-security.md`.

1. The browser uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. **The service role key must never appear** in source code, `.env*` files that are committed, the Vite bundle, logs, or chat output.
2. RLS is enabled on every table. Anonymous visitors can **INSERT only**. They cannot SELECT, UPDATE or DELETE anything.
3. Because anon has no SELECT permission, **never chain `.select()` after `.insert()`**. Generate UUIDs on the client with `crypto.randomUUID()`.
4. Progress updates go through the `update_session_progress` RPC, never through a direct UPDATE.
5. The agent does **not** run SQL against the user's Supabase project and does not edit migrations without approval. Write migration files to `supabase/migrations/` and let the user apply them.
6. Visitor input is validated in the client (length, trimming) **and** by database CHECK constraints.
7. The guestbook never displays any list of messages. After a successful send it shows a success state only.
8. No analytics or third-party trackers.
9. The page ships with `<meta name="robots" content="noindex,nofollow">` and a `robots.txt` that disallows all.

---

## 9. Error handling philosophy

| Situation | Behavior |
|---|---|
| Session creation fails at start | Continue the journey in offline mode. Do not show an error. |
| Saving stage 2 or stage 6 answer fails | Retry silently once, then move on. Never block progress. |
| Guestbook send fails | Show a friendly error, **keep the typed text**, allow retry. |
| Image fails to load | Show a soft placeholder, never a broken icon. |
| Audio autoplay blocked | Do nothing; music starts only after the first user tap. |
| `localStorage` unavailable | Fall back to in-memory state. |

Never show raw error messages, stack traces or Supabase error text to the visitor.

---

## 10. Accessibility and performance

- Respect `prefers-reduced-motion`: replace large motion (cat walking, confetti, page slides) with simple fades or static states.
- Every interactive element is reachable by touch and keyboard, has a visible focus style, and has an accessible name.
- Provide non-gesture alternatives: the gift box also has an "Open the Gift" button; the cat has a visible start fallback after 6 seconds.
- Status messages (wrong guess, success, error) use `aria-live="polite"`.
- Performance: lazy-load scrapbook photos and the finale assets, use WebP, keep initial JS lean, avoid layout shift by reserving image aspect ratios.
- Audio is optional, small, loops, and always has a visible mute toggle.

---

## 11. Definition of Done (for any task or milestone)

A task is done only when all of these are true:

- [ ] `npm run build` succeeds with no errors, and `npm run lint` is clean (if configured).
- [ ] Verified at **390 by 844** and **1280 by 800** viewports (screenshots or a described manual check).
- [ ] No hardcoded copy; no secrets; no console errors or warnings introduced.
- [ ] Reduced-motion path works for any animation added.
- [ ] Keyboard and touch both work for new interactions.
- [ ] The relevant PRD acceptance criteria were checked (see `docs/PRD.md` section 14).
- [ ] A short report is written: built, verified, not done, questions.

Run the `/check-milestone` workflow to do this systematically.

---

## 12. Milestone map

| # | Name | Scope |
|---|---|---|
| 0 | Prep | `AGENTS.md`, rules, `content.js` skeleton, placeholder assets |
| 1 | Foundation | Vite app, tokens, fonts, shell, reducer, transitions, 8 placeholder screens navigable |
| 2 | Core interaction | Welcome, Mood, HiddenCat, Gift |
| 3 | Personal content | Scrapbook, Curiosity, Guestbook (UI + validation, still without backend) |
| 4 | Backend | Supabase client, sessions, responses, guestbook insert, localStorage progress, RLS verification |
| 5 | Finalization | Finale, replay, music, noindex, OG image, notification Edge Function, deploy |

Use the `/start-milestone` workflow to begin one.

---

## 13. Git conventions

- Work on a branch per milestone: `milestone/1-foundation`, etc.
- Conventional commits: `feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `chore:`.
- Never commit `.env`, `.env.local`, or anything containing keys. Only `.env.example` is committed.
- Do not force-push. Do not rewrite history.

---

## 14. Forbidden list (quick reference)

- Service role key anywhere in the frontend or repo.
- `.insert(...).select()` with the anon client.
- Displaying guestbook messages or any visitor data back to visitors.
- Personal data in `localStorage`.
- `100vh` for full-height layouts.
- Hardcoded copy in components.
- react-router, Tailwind, UI kits or state libraries without approval.
- Starting a milestone that was not requested.
- Editing the PRD. Propose changes in your report instead.

---

## 15. When uncertain

Stop and ask one clear question, offering your recommended default. A short question is always better than a wrong assumption baked into the code.

# 🐱 A Little Birthday Journey

A mobile-first, interactive birthday website — a personal gift for one special person. A cat character guides the visitor through 8 screens, each with its own little surprise.

> **Private by design.** This site is noindexed, unauthenticated, and built for one person only.

---

## ✨ The Journey

| # | Screen | What happens |
|---|--------|-------------|
| 1 | **Welcome** | A sleeping cat wakes up when you tap it |
| 2 | **Mood Check** | A short "how's your day?" question — reply is saved privately |
| 3 | **Find the Hidden Cat** | A mini game: spot the cat hiding in the room illustration |
| 4 | **Gift Box** | Tap to open a gift box — the cat pops out with a surprise |
| 5 | **Scrapbook** | A personal photo album with sticky notes and a closing letter |
| 6 | **Curiosity** | An optional question about your connection (can be disabled) |
| 7 | **Guestbook** | Leave a private message for the sender |
| 8 | **Finale** | Blow out the candle and read the birthday wish |

---

## 🛠 Tech Stack

| Area | Choice |
|------|--------|
| Framework | React 19 + Vite |
| Animation | `motion` (from `motion/react`) |
| Backend | Supabase (PostgreSQL) |
| Styling | Plain CSS with CSS variables |
| State | `useReducer` + Context (no router) |
| Fonts | Playfair Display · Nunito Sans · Caveat |
| Hosting | Vercel / Netlify (static) |

---

## 🚀 Getting Started

### 1. Clone & install

```bash
git clone https://github.com/netph4ntom/foryousa.git
cd foryousa
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials in `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
```

> ⚠️ **Never** use the service role key here. The anon (publishable) key only.

### 3. Set up the database

Apply the migration in your Supabase project (SQL Editor or Supabase CLI):

```bash
# with Supabase CLI
supabase db push
```

Or paste the contents of `supabase/migrations/01_initial_schema.sql` directly into the SQL Editor.

### 4. Personalize the content

Edit **`src/content.js`** — this is the single source of truth for all visible text, captions, and messages. Search for `TODO(owner)` to find everything you need to fill in.

Edit **`src/config.js`** to set:
- `recipientName` — the birthday person's name
- `senderName` — your name
- `features.curiosity` — `true` or `false` to show/hide stage 6
- `game.target` — hotspot coordinates for the hidden cat mini game

### 5. Add your photos & audio

```
public/
  photos/     ← 01.jpeg, 02.jpeg, 03.jpeg … (WebP preferred, max 1600px long side)
  audio/      ← bgm.mp3 (optional background music)
  rooms/      ← room.jpg (the hidden cat scene illustration)
```

### 6. Run locally

```bash
npm run dev
```

---

## 📦 Build & Deploy

```bash
npm run build   # outputs to dist/
```

Deploy the `dist/` folder to **Vercel** or **Netlify** as a static site. Add your environment variables in the platform's dashboard.

---

## 🔒 Security Notes

- RLS is enabled on every Supabase table — anonymous visitors can **INSERT only**
- No visitor data is ever displayed back to visitors
- The guestbook shows a success state only after sending (no message list)
- The site ships with `<meta name="robots" content="noindex,nofollow">` and a `robots.txt` that disallows all crawlers
- No third-party analytics or trackers

---

## 📁 Project Structure

```
src/
  App.jsx
  content.js          ← all copy, captions, alt text
  config.js           ← names, feature flags, timings, game calibration
  state/              ← reducer + context
  lib/                ← supabase client, session, storage helpers
  hooks/              ← useSwipe, useReducedMotion
  components/
    screens/          ← Welcome, Mood, HiddenCat, Gift, Scrapbook, Curiosity, Guestbook, Finale
public/
  cats/  photos/  rooms/  gift/  audio/
supabase/
  migrations/         ← SQL schema (apply manually)
  functions/notify/   ← Edge Function for owner notifications
```

---

## 📜 License

Private repository. Not for redistribution.

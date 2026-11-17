# Rule: Supabase, data and security

Applies to every task that touches data, environment variables, or network calls. These rules protect a private, personal gift; treat them as strict.

## 1. Keys and environment

- Frontend env vars (Vite): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Never** create or reference a service role key in the frontend, in committed files, in logs, or in your messages.
- `.env.local` is git-ignored. Only `.env.example` (with empty values) is committed.
- Before every commit, check that no secret appears in the diff.
- If you find a secret in the repo, stop, tell the user, and do not copy it elsewhere.

## 2. Schema (managed by the user)

The authoritative SQL is in `docs/PRD.md` section 8 and in `supabase/migrations/`. Summary:

- `journey_sessions(id uuid pk, started_at, completed_at, current_stage 1..8, game_attempts, hint_used, is_replay)`
- `birthday_responses(id uuid pk, session_id fk, question_type in ('daily_mood','connection'), answer 1..200 chars, created_at)`
- `guestbook_entries(id uuid pk, session_id fk nullable, nickname null or <= 40, message 1..1000, created_at)`
- RPC `update_session_progress(p_id uuid, p_stage smallint, p_attempts int, p_hint boolean, p_completed boolean)`

RLS is enabled on all tables. The `anon` role may only INSERT (and execute the RPC). There is no SELECT, UPDATE or DELETE for anon.

**You must not run SQL against the live project or modify policies without explicit approval.** If a schema change is needed, write a new numbered file in `supabase/migrations/`, explain it, and wait.

## 3. Client pattern

`src/lib/supabase.js`:

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  : null; // offline mode: the journey must still work without Supabase
```

Rules:

- The visitor is anonymous. Do not add authentication to the visitor flow.
- If `supabase` is `null` (missing env), all save functions resolve quietly and the journey continues.

## 4. Insert pattern (important)

Anon has no SELECT permission, so a chained `.select()` fails. Use client-generated UUIDs and **do not** chain `.select()`.

```js
// src/lib/responses.js
import { supabase } from "./supabase";

export async function saveAnswer({ sessionId, questionType, answer }) {
  if (!supabase) return { ok: true, skipped: true };
  const row = {
    id: crypto.randomUUID(),
    session_id: sessionId,
    question_type: questionType,          // 'daily_mood' | 'connection'
    answer: String(answer).trim().slice(0, 200),
  };
  const { error } = await supabase.from("birthday_responses").insert(row); // no .select()
  return { ok: !error };
}

export async function saveGuestbook({ sessionId, nickname, message }) {
  if (!supabase) return { ok: false, reason: "offline" };
  const msg = String(message).trim();
  if (msg.length < 1 || msg.length > 1000) return { ok: false, reason: "invalid" };
  const nick = String(nickname || "").trim().slice(0, 40) || null;
  const { error } = await supabase.from("guestbook_entries").insert({
    id: crypto.randomUUID(),
    session_id: sessionId,
    nickname: nick,
    message: msg,
  }); // no .select()
  return { ok: !error };
}
```

## 5. Session pattern

```js
// src/lib/session.js
import { supabase } from "./supabase";

export async function startSession({ isReplay = false } = {}) {
  const id = crypto.randomUUID();
  if (!supabase) return id;
  await supabase.from("journey_sessions").insert({ id, is_replay: isReplay }); // fire and forget; ignore errors
  return id;
}

export async function reportProgress({ sessionId, stage, attempts, hint, completed }) {
  if (!supabase || !sessionId) return;
  await supabase.rpc("update_session_progress", {
    p_id: sessionId,
    p_stage: stage,
    p_attempts: attempts,
    p_hint: hint,
    p_completed: !!completed,
  });
}
```

Rules:

- Session creation and progress reporting must never throw to the UI or block navigation. Catch and ignore.
- Report progress on stage change and on completion (finale reached). Do not spam: at most one call per stage change.
- In replay mode, create a new session with `isReplay: true` and skip saving answers for stage 2 and stage 6.

## 6. localStorage

- Allowed keys: `lbj:stage`, `lbj:sessionId`. Nothing else.
- Never store names, answers, messages, or any Supabase data.
- Always wrap in try/catch and fall back to memory (in-app browsers can block storage).

## 7. Input validation

- Trim whitespace. Enforce max lengths before sending. Do not strip normal punctuation or emoji.
- Render user-provided text as plain text only. Never use `dangerouslySetInnerHTML`.
- Honeypot field on the guestbook: if filled, show success but do not send.
- Add a simple client-side cooldown (for example 5 seconds between guestbook submissions) to prevent accidental double-sends. Disable the button while sending.

## 8. Privacy

- Visitors never see stored data from any table.
- Show the short transparency line ("Only I can read this.") on the Mood, Curiosity and Guestbook screens.
- No analytics, no third-party scripts, no fingerprinting, no IP or location capture.
- `index.html` contains `<meta name="robots" content="noindex,nofollow">`. `public/robots.txt` disallows everything.
- Scrapbook photos live in `public/photos`. Remind the user that anyone with the direct URL can open them; do not include sensitive photos.

## 9. Notifications (Milestone 5)

- Implemented as a Supabase Edge Function in `supabase/functions/notify/`, triggered by Database Webhooks on `guestbook_entries` (insert) and `journey_sessions` (completion).
- Telegram bot token and chat id are **Edge Function secrets**, never in the frontend.
- The notification text should be a short summary. Keep the full message readable only in the Supabase Dashboard unless the user decides otherwise.

## 10. Verification you must be able to demonstrate

Use the `supabase-rls-check` skill. Before closing Milestone 4, show evidence that, using only the publishable key:

1. INSERT into each of the three tables works (with valid data).
2. SELECT on each table returns no rows or is denied.
3. UPDATE and DELETE are denied.
4. Invalid data (empty message, 1001 characters, unknown `question_type`) is rejected.

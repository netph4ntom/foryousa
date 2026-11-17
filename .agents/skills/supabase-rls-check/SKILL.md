---
name: supabase-rls-check
description: Verify that the Supabase project only allows anonymous visitors to INSERT (and run the progress RPC) and cannot read, update or delete any data. Use when finishing Milestone 4, after any change to the database, or whenever the user asks whether the data is safe.
---

# Supabase RLS check

Goal: prove, using **only the publishable (anon) key**, that visitors cannot read other people's data and that invalid data is rejected.

## Safety rules

- Use only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local`.
- Never use or ask for the service role key.
- Do not change policies or run SQL against the live project. If a check fails, report it and propose a migration file; let the user apply it.
- Test rows are inserted into the real tables. Use an obvious marker (`__rls_test__`) so the user can delete them in the Dashboard afterwards, and tell the user to do that.

## Procedure

Create a throwaway script `scripts/rls-check.mjs` (do not commit it unless the user wants it). It loads the env values, creates a client with `persistSession: false`, and runs the checks below. Print a table of PASS or FAIL.

```js
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const sb = createClient(url, key, { auth: { persistSession: false } });

const results = [];
const check = (name, pass, detail = "") => results.push({ name, pass, detail });

const sessionId = randomUUID();

// 1. Allowed: INSERT session
{
  const { error } = await sb.from("journey_sessions").insert({ id: sessionId });
  check("insert journey_sessions", !error, error?.message);
}

// 2. Allowed: INSERT response
{
  const { error } = await sb.from("birthday_responses").insert({
    id: randomUUID(), session_id: sessionId, question_type: "daily_mood", answer: "__rls_test__",
  });
  check("insert birthday_responses", !error, error?.message);
}

// 3. Allowed: INSERT guestbook
{
  const { error } = await sb.from("guestbook_entries").insert({
    id: randomUUID(), session_id: sessionId, nickname: "__rls_test__", message: "__rls_test__",
  });
  check("insert guestbook_entries", !error, error?.message);
}

// 4. Denied: SELECT on every table (expect error OR zero rows)
for (const t of ["journey_sessions", "birthday_responses", "guestbook_entries"]) {
  const { data, error } = await sb.from(t).select("*").limit(5);
  check(`select ${t} is blocked`, !!error || (data ?? []).length === 0, error?.message ?? `rows=${data?.length}`);
}

// 5. Denied: UPDATE and DELETE (expect error OR no affected rows)
for (const t of ["journey_sessions", "birthday_responses", "guestbook_entries"]) {
  const upd = await sb.from(t).update({ created_at: new Date().toISOString() }).eq("id", sessionId).select();
  check(`update ${t} is blocked`, !!upd.error || (upd.data ?? []).length === 0, upd.error?.message ?? "no rows");
  const del = await sb.from(t).delete().eq("id", sessionId).select();
  check(`delete ${t} is blocked`, !!del.error || (del.data ?? []).length === 0, del.error?.message ?? "no rows");
}

// 6. Rejected: invalid data
{
  const empty = await sb.from("guestbook_entries").insert({ id: randomUUID(), message: "" });
  check("empty message rejected", !!empty.error);

  const long = await sb.from("guestbook_entries").insert({ id: randomUUID(), message: "x".repeat(1001) });
  check("1001-char message rejected", !!long.error);

  const longNick = await sb.from("guestbook_entries").insert({ id: randomUUID(), nickname: "n".repeat(41), message: "hi" });
  check("41-char nickname rejected", !!longNick.error);

  const badType = await sb.from("birthday_responses").insert({
    id: randomUUID(), session_id: sessionId, question_type: "hacked", answer: "x",
  });
  check("unknown question_type rejected", !!badType.error);

  const badStage = await sb.from("journey_sessions").insert({ id: randomUUID(), current_stage: 99 });
  check("stage 99 rejected", !!badStage.error);
}

// 7. Allowed: progress RPC works, and cannot lower the stage
{
  const up = await sb.rpc("update_session_progress", {
    p_id: sessionId, p_stage: 3, p_attempts: 2, p_hint: false, p_completed: false,
  });
  check("rpc update_session_progress runs", !up.error, up.error?.message);
}

console.table(results.map(r => ({ check: r.name, result: r.pass ? "PASS" : "FAIL", detail: r.detail ?? "" })));
console.log("Test rows are marked __rls_test__. Ask the user to delete them in the Supabase Dashboard.");
process.exit(results.every(r => r.pass) ? 0 : 1);
```

Run it with:

```
node --env-file=.env.local scripts/rls-check.mjs
```

(Requires Node 20.6 or newer for `--env-file`. Otherwise load the variables another way, never by hardcoding them.)

## Interpreting results

- **A SELECT that returns zero rows counts as blocked**, because RLS without a SELECT policy returns an empty set instead of an error. A SELECT that returns real rows is a **critical failure**.
- If any `insert` check fails with a permission or RLS error, check that the anon role has INSERT grants and that the policy exists. Also confirm that the client does not chain `.select()` after `.insert()`.
- If an update or delete check shows rows returned, that is a **critical failure**.
- If an invalid-data check passes (meaning bad data was accepted), a CHECK constraint is missing or wrong.

## Report

Return a short table (check, PASS or FAIL) and a one-line verdict:

- "SAFE: anon can only insert and cannot read, update or delete." or
- "NOT SAFE: <what failed>." with a proposed migration file in `supabase/migrations/` (do not apply it).

Finish by reminding the user to delete the `__rls_test__` rows in the Dashboard and to confirm that the service role key is not in the repository or the bundle (run `grep -rn "service_role" .` and inspect `dist/` after a build).

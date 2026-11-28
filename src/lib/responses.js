// src/lib/responses.js
import { supabase } from "./supabase.js";
import { generateUUID } from "./uuid.js";

export async function saveAnswer({ sessionId, questionType, answer }) {
  if (!supabase || !sessionId) {
    return { ok: true, skipped: true };
  }

  const row = {
    id: generateUUID(),
    session_id: sessionId,
    question_type: questionType, // 'daily_mood' | 'connection'
    answer: String(answer).trim().slice(0, 200),
  };

  try {
    const { error } = await supabase.from("birthday_responses").insert(row);
    if (error) {
      // Retry silently once
      const retry = await supabase.from("birthday_responses").insert(row);
      return { ok: !retry.error };
    }
    return { ok: true };
  } catch {
    // Retry silently once
    try {
      const retry = await supabase.from("birthday_responses").insert(row);
      return { ok: !retry.error };
    } catch {
      return { ok: false };
    }
  }
}

export async function saveGuestbook({ sessionId, nickname, message }) {
  if (!supabase) {
    return { ok: false, reason: "offline" };
  }

  const msg = String(message || "").trim();
  if (msg.length < 1 || msg.length > 1000) {
    return { ok: false, reason: "invalid" };
  }

  const nick = String(nickname || "").trim().slice(0, 40) || null;

  // Always send session_id as null to avoid FK violations.
  // The session may have failed to persist in the DB even though the client
  // holds a local UUID, which would cause a foreign key constraint error.
  const row = {
    id: generateUUID(),
    session_id: null,
    nickname: nick,
    message: msg,
  };

  try {
    const { error } = await supabase.from("guestbook_entries").insert(row);
    if (error) {
      return { ok: false, reason: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err?.message || "network_error" };
  }
}

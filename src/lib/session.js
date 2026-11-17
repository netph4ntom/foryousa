// src/lib/session.js
import { supabase } from "./supabase.js";
import { saveSessionId } from "./storage.js";
import { generateUUID } from "./uuid.js";

export async function startSession({ isReplay = false } = {}) {
  const id = generateUUID();
  saveSessionId(id);

  if (!supabase) return id;

  try {
    // Fire and forget; never chain .select()
    await supabase.from("journey_sessions").insert({
      id,
      is_replay: isReplay,
      current_stage: 1,
    });
  } catch {
    // Catch and ignore in offline mode
  }

  return id;
}

export async function reportProgress({
  sessionId,
  stage,
  attempts = 0,
  hint = false,
  completed = false,
}) {
  if (!supabase || !sessionId) return;

  try {
    await supabase.rpc("update_session_progress", {
      p_id: sessionId,
      p_stage: stage,
      p_attempts: attempts,
      p_hint: hint,
      p_completed: Boolean(completed),
    });
  } catch {
    // Non-blocking catch
  }
}

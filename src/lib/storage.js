// src/lib/storage.js
// Safe localStorage wrapper for stage and sessionId ONLY.
// Any other keys or personal data are strictly forbidden.

const STAGE_KEY = "lbj:stage";
const SESSION_KEY = "lbj:sessionId";

export function loadSavedProgress() {
  try {
    const rawStage = localStorage.getItem(STAGE_KEY);
    const sessionId = localStorage.getItem(SESSION_KEY);
    const parsedStage = rawStage ? parseInt(rawStage, 10) : null;
    const stage = parsedStage && parsedStage >= 1 && parsedStage <= 8 ? parsedStage : null;
    return { stage, sessionId };
  } catch {
    return { stage: null, sessionId: null };
  }
}

export function saveStage(stage) {
  try {
    if (typeof stage === "number" && stage >= 1 && stage <= 8) {
      localStorage.setItem(STAGE_KEY, String(stage));
    }
  } catch {
    // Ignore storage errors in restricted web views
  }
}

export function saveSessionId(sessionId) {
  try {
    if (sessionId) {
      localStorage.setItem(SESSION_KEY, String(sessionId));
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedProgress() {
  try {
    localStorage.removeItem(STAGE_KEY);
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}


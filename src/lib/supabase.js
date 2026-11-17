// src/lib/supabase.js
// Supabase client initialization using the anonymous/publishable key only.
// The service role key is strictly forbidden and must never be referenced.
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key
  ? createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null; // Offline mode fallback: journey continues smoothly without throwing errors


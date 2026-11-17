// supabase/functions/notify/index.ts
// Supabase Edge Function to notify the project owner on Telegram when:
// 1. A new guestbook entry is inserted.
// 2. A journey session is completed.
//
// Deploy with Supabase CLI:
//   supabase functions deploy notify
//
// Configure secrets in Supabase Dashboard (Project Settings -> Edge Functions -> Secrets):
//   TELEGRAM_BOT_TOKEN
//   TELEGRAM_CHAT_ID

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

interface WebhookPayload {
  type: "INSERT" | "UPDATE";
  table: string;
  schema: string;
  record: Record<string, unknown>;
  old_record?: Record<string, unknown>;
}

Deno.serve(async (req) => {
  // Verify POST request
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID");

  if (!botToken || !chatId) {
    return new Response(
      JSON.stringify({
        warning: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured in Supabase Secrets.",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    const payload: WebhookPayload = await req.json();
    let text = "";

    if (payload.table === "guestbook_entries" && payload.type === "INSERT") {
      const nick = payload.record.nickname || "Anonymous";
      const msg = String(payload.record.message || "").slice(0, 300);
      text = `💌 *New Guestbook Note!*\n\n*From:* ${nick}\n*Message:* ${msg}\n\n_Read full message in Supabase Dashboard._`;
    } else if (
      payload.table === "journey_sessions" &&
      payload.record.completed_at &&
      (!payload.old_record || !payload.old_record.completed_at)
    ) {
      const attempts = payload.record.game_attempts ?? 0;
      const hint = payload.record.hint_used ? "Yes" : "No";
      const isReplay = payload.record.is_replay ? "Yes" : "No";
      text = `🎂 *A Little Birthday Journey Completed!*\n\n*Attempts in game:* ${attempts}\n*Hint used:* ${hint}\n*Replay:* ${isReplay}`;
    }

    if (text) {
      const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
      await fetch(telegramUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});


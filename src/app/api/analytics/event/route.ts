import { type NextRequest, NextResponse } from "next/server";
import { createAnalyticsSupabaseClient } from "@/lib/analytics/supabase-admin";
import { clampString, isBotUserAgent } from "@/lib/analytics/ua";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set([
  "scroll_depth",
  "engagement_time",
  "outbound_click",
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const path = clampString(body.path, 500);
    const eventType = clampString(body.event_type, 40);

    if (!path || !eventType || !ALLOWED_TYPES.has(eventType)) {
      return NextResponse.json({ error: "invalid payload" }, { status: 400 });
    }

    const ua = request.headers.get("user-agent") ?? "";
    if (isBotUserAgent(ua, Boolean(body.is_bot))) {
      return NextResponse.json({ ok: true, note: "bot skipped" });
    }

    const supabase = createAnalyticsSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, note: "no config" });
    }

    let eventValue: number | null = null;
    if (typeof body.event_value === "number" && Number.isFinite(body.event_value)) {
      eventValue = Math.max(0, Math.min(body.event_value, 1_000_000));
    }

    const meta =
      body.meta && typeof body.meta === "object" && !Array.isArray(body.meta)
        ? body.meta
        : {};

    const { error } = await supabase.from("analytics_events").insert({
      path,
      event_type: eventType,
      event_value: eventValue,
      visitor_id: clampString(body.visitor_id, 80),
      session_id: clampString(body.session_id, 80),
      meta,
    });

    if (error) {
      console.error("Analytics event insert error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics event exception:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

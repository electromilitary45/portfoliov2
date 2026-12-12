import { type NextRequest, NextResponse } from "next/server";
import { createAnalyticsSupabaseClient } from "@/lib/analytics/supabase-admin";
import {
  clampString,
  isBotUserAgent,
  parseUserAgent,
} from "@/lib/analytics/ua";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const path = clampString(body.path, 500);

    if (!path) {
      return NextResponse.json({ error: "path is required" }, { status: 400 });
    }

    const supabase = createAnalyticsSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, note: "no config" });
    }

    const ua = request.headers.get("user-agent") ?? "";
    const clientBot = Boolean(body.is_bot);
    const bot = isBotUserAgent(ua, clientBot);
    const parsed = parseUserAgent(ua);
    const country =
      clampString(request.headers.get("x-vercel-ip-country"), 8) ?? null;

    const clientDevice = clampString(body.device, 32);
    const device =
      clientDevice === "mobile" ||
      clientDevice === "tablet" ||
      clientDevice === "desktop"
        ? clientDevice
        : parsed.device === "bot"
          ? "bot"
          : parsed.device;

    const { error } = await supabase.from("page_views").insert({
      path,
      referrer: clampString(body.referrer, 1000) ?? "",
      visitor_id: clampString(body.visitor_id, 80),
      session_id: clampString(body.session_id, 80),
      utm_source: clampString(body.utm_source, 120),
      utm_medium: clampString(body.utm_medium, 120),
      utm_campaign: clampString(body.utm_campaign, 120),
      device,
      os: parsed.os,
      browser: parsed.browser,
      country,
      is_bot: bot || parsed.device === "bot",
    });

    if (error) {
      console.error("Analytics insert error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics track exception:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

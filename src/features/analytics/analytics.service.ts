import { unstable_rethrow } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AnalyticsRange,
  AnalyticsSummary,
  DailyVisits,
  NamedCount,
  PageView,
} from "@/features/analytics/analytics.type";

type RawPageView = {
  id: string;
  path: string;
  referrer: string;
  visitor_id: string | null;
  session_id: string | null;
  device: string | null;
  os: string | null;
  browser: string | null;
  country: string | null;
  utm_source: string | null;
  created_at: string;
};

type RawEvent = {
  path: string;
  event_type: string;
  event_value: number | null;
  meta: Record<string, unknown> | null;
  session_id: string | null;
};

function mapPageView(row: RawPageView): PageView {
  return {
    id: row.id,
    path: row.path,
    referrer: row.referrer,
    visitorId: row.visitor_id,
    sessionId: row.session_id,
    device: row.device,
    os: row.os,
    browser: row.browser,
    country: row.country,
    utmSource: row.utm_source,
    createdAt: row.created_at,
  };
}

function shouldUseMock() {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function getTodayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start.getTime() + 86_400_000);
  return { start: start.toISOString(), end: end.toISOString() };
}

function daysAgoIso(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function emptySummary(rangeDays: AnalyticsRange): AnalyticsSummary {
  return {
    totalVisits: 0,
    todayVisits: 0,
    uniqueVisitors: 0,
    sessions: 0,
    bounceRate: 0,
    avgEngagementSeconds: 0,
    avgScrollDepth: 0,
    rangeDays,
    periodVisits: 0,
    previousPeriodVisits: 0,
    dailyVisits: [],
    topPages: [],
    topReferrers: [],
    topDevices: [],
    topCountries: [],
    topUtmSources: [],
    topOutbound: [],
    recentVisits: [],
  };
}

function topCounts(
  values: Array<string | null | undefined>,
  limit = 8,
): NamedCount[] {
  const map = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getAnalyticsSummary(
  rangeDays: AnalyticsRange = 30,
): Promise<AnalyticsSummary> {
  if (shouldUseMock()) {
    return emptySummary(rangeDays);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const today = getTodayRange();
    const rangeStart = daysAgoIso(rangeDays);
    const previousStart = daysAgoIso(rangeDays * 2);

    const [
      totalRes,
      todayRes,
      periodRes,
      previousRes,
      recentRes,
      eventsRes,
    ] = await Promise.all([
      supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .eq("is_bot", false),
      supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .eq("is_bot", false)
        .gte("created_at", today.start)
        .lt("created_at", today.end),
      supabase
        .from("page_views")
        .select(
          "id,path,referrer,visitor_id,session_id,device,os,browser,country,utm_source,created_at",
        )
        .eq("is_bot", false)
        .gte("created_at", rangeStart),
      supabase
        .from("page_views")
        .select("*", { count: "exact", head: true })
        .eq("is_bot", false)
        .gte("created_at", previousStart)
        .lt("created_at", rangeStart),
      supabase
        .from("page_views")
        .select(
          "id,path,referrer,visitor_id,session_id,device,os,browser,country,utm_source,created_at",
        )
        .eq("is_bot", false)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("analytics_events")
        .select("path,event_type,event_value,meta,session_id")
        .gte("created_at", rangeStart),
    ]);

    const totalVisits = totalRes.count ?? 0;
    const todayVisits = todayRes.count ?? 0;
    const previousPeriodVisits = previousRes.count ?? 0;
    const allViews = (periodRes.data ?? []) as RawPageView[];
    const events = (eventsRes.data ?? []) as RawEvent[];

    const uniqueIds = new Set(
      allViews.filter((v) => v.visitor_id).map((v) => v.visitor_id),
    );
    const uniqueVisitors = uniqueIds.size;
    const periodVisits = allViews.length;

    const sessionCounts = new Map<string, number>();
    for (const view of allViews) {
      const key = view.session_id || view.visitor_id || view.id;
      sessionCounts.set(key, (sessionCounts.get(key) ?? 0) + 1);
    }
    const sessions = sessionCounts.size;
    const bounced = [...sessionCounts.values()].filter((n) => n === 1).length;
    const bounceRate =
      sessions > 0 ? Math.round((bounced / sessions) * 100) : 0;

    const dailyMap = new Map<string, { visits: number; unique: Set<string> }>();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dailyMap.set(d.toISOString().slice(0, 10), {
        visits: 0,
        unique: new Set(),
      });
    }

    for (const v of allViews) {
      const key = new Date(v.created_at).toISOString().slice(0, 10);
      const entry = dailyMap.get(key);
      if (entry) {
        entry.visits++;
        if (v.visitor_id) entry.unique.add(v.visitor_id);
      }
    }

    const dailyVisits: DailyVisits[] = [...dailyMap.entries()].map(
      ([date, data]) => ({
        date,
        visits: data.visits,
        unique_visitors: data.unique.size,
      }),
    );

    const pageCount = new Map<string, number>();
    for (const v of allViews) {
      pageCount.set(v.path, (pageCount.get(v.path) ?? 0) + 1);
    }
    const topPages = [...pageCount.entries()]
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topReferrers = topCounts(
      allViews.map((v) => v.referrer || "(direct)"),
    ).map(({ name, count }) => ({ referrer: name, count }));

    const topDevices = topCounts(allViews.map((v) => v.device));
    const topCountries = topCounts(allViews.map((v) => v.country));
    const topUtmSources = topCounts(allViews.map((v) => v.utm_source));

    const engagementValues = events
      .filter((e) => e.event_type === "engagement_time" && e.event_value != null)
      .map((e) => Number(e.event_value));
    const avgEngagementSeconds =
      engagementValues.length > 0
        ? Math.round(
            engagementValues.reduce((a, b) => a + b, 0) /
              engagementValues.length,
          )
        : 0;

    const scrollBySessionPath = new Map<string, number>();
    for (const event of events) {
      if (event.event_type !== "scroll_depth" || event.event_value == null) {
        continue;
      }
      const key = `${event.session_id ?? "anon"}:${event.path}`;
      const current = scrollBySessionPath.get(key) ?? 0;
      scrollBySessionPath.set(
        key,
        Math.max(current, Number(event.event_value)),
      );
    }
    const scrollValues = [...scrollBySessionPath.values()];
    const avgScrollDepth =
      scrollValues.length > 0
        ? Math.round(
            scrollValues.reduce((a, b) => a + b, 0) / scrollValues.length,
          )
        : 0;

    const outboundHosts: string[] = [];
    for (const event of events) {
      if (event.event_type !== "outbound_click") continue;
      const host =
        typeof event.meta?.host === "string"
          ? event.meta.host
          : typeof event.meta?.url === "string"
            ? event.meta.url
            : "external";
      outboundHosts.push(host);
    }
    const topOutbound = topCounts(outboundHosts);

    const recentVisits = ((recentRes.data ?? []) as RawPageView[]).map(
      mapPageView,
    );

    return {
      totalVisits,
      todayVisits,
      uniqueVisitors,
      sessions,
      bounceRate,
      avgEngagementSeconds,
      avgScrollDepth,
      rangeDays,
      periodVisits,
      previousPeriodVisits,
      dailyVisits,
      topPages,
      topReferrers,
      topDevices,
      topCountries,
      topUtmSources,
      topOutbound,
      recentVisits,
    };
  } catch (err) {
    unstable_rethrow(err);
    console.error("Analytics summary error:", err);
    return emptySummary(rangeDays);
  }
}

export async function getPageViewCount(path: string): Promise<number> {
  if (shouldUseMock()) return 0;

  try {
    const supabase = await createSupabaseServerClient();
    const { count, error } = await supabase
      .from("page_views")
      .select("*", { count: "exact", head: true })
      .eq("path", path)
      .eq("is_bot", false);

    if (error) return 0;
    return count ?? 0;
  } catch (err) {
    unstable_rethrow(err);
    return 0;
  }
}

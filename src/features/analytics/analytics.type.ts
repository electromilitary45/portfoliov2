export type PageView = {
  id: string;
  path: string;
  referrer: string;
  visitorId?: string | null;
  sessionId?: string | null;
  device?: string | null;
  os?: string | null;
  browser?: string | null;
  country?: string | null;
  utmSource?: string | null;
  createdAt: string;
};

export type DailyVisits = {
  date: string;
  visits: number;
  unique_visitors: number;
};

export type NamedCount = {
  name: string;
  count: number;
};

export type AnalyticsRange = 7 | 30 | 90;

export type AnalyticsSummary = {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  sessions: number;
  bounceRate: number;
  avgEngagementSeconds: number;
  avgScrollDepth: number;
  rangeDays: AnalyticsRange;
  periodVisits: number;
  previousPeriodVisits: number;
  dailyVisits: DailyVisits[];
  topPages: { path: string; count: number }[];
  topReferrers: { referrer: string; count: number }[];
  topDevices: NamedCount[];
  topCountries: NamedCount[];
  topUtmSources: NamedCount[];
  topOutbound: NamedCount[];
  recentVisits: PageView[];
};

export const ANALYTICS_RANGES: AnalyticsRange[] = [7, 30, 90];

export function parseAnalyticsRange(value?: string): AnalyticsRange {
  const n = Number(value);
  if (n === 7 || n === 30 || n === 90) return n;
  return 30;
}

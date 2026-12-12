export type PageView = {
  id: string;
  path: string;
  referrer: string;
  visitorId?: string | null;
  createdAt: string;
};

export type DailyVisits = {
  date: string;
  visits: number;
  unique_visitors: number;
};

export type AnalyticsRange = 7 | 30 | 90;

export type AnalyticsSummary = {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  rangeDays: AnalyticsRange;
  periodVisits: number;
  previousPeriodVisits: number;
  dailyVisits: DailyVisits[];
  topPages: { path: string; count: number }[];
  topReferrers: { referrer: string; count: number }[];
  recentVisits: PageView[];
};

export const ANALYTICS_RANGES: AnalyticsRange[] = [7, 30, 90];

export function parseAnalyticsRange(value?: string): AnalyticsRange {
  const n = Number(value);
  if (n === 7 || n === 30 || n === 90) return n;
  return 30;
}

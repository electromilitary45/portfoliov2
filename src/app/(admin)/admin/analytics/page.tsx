import Link from "next/link";
import { getAnalyticsSummary } from "@/features/analytics/analytics.service";
import { parseAnalyticsRange } from "@/features/analytics/analytics.type";
import { AnalyticsCards } from "@/features/analytics/components/AnalyticsCards";
import { AnalyticsRangeSelector } from "@/features/analytics/components/AnalyticsRangeSelector";
import { EngagementStats } from "@/features/analytics/components/EngagementStats";
import { NamedCountList } from "@/features/analytics/components/NamedCountList";
import { RecentVisits } from "@/features/analytics/components/RecentVisits";
import { TopPagesTable } from "@/features/analytics/components/TopPagesTable";
import { TopReferrers } from "@/features/analytics/components/TopReferrers";
import { VisitsChart } from "@/features/analytics/components/VisitsChart";
import { WeeklyTrend } from "@/features/analytics/components/WeeklyTrend";

type AdminAnalyticsPageProps = {
  searchParams: Promise<{ range?: string }>;
};

export default async function AdminAnalyticsPage({
  searchParams,
}: AdminAnalyticsPageProps) {
  const params = await searchParams;
  const rangeDays = parseAnalyticsRange(params.range);
  const analytics = await getAnalyticsSummary(rangeDays);

  const empty =
    analytics.periodVisits === 0 && analytics.totalVisits === 0;

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
            Admin / Analítica
          </p>
          <h1 className="mt-2 text-3xl font-light text-white">Analítica web</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-neutral-400">
            Tráfico first-party, contexto de visita (UTM, device, país) y
            engagement (scroll, tiempo, clicks salientes). Los bots se excluyen.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AnalyticsRangeSelector current={rangeDays} />
          <Link
            href="/admin"
            className="border border-white/10 px-4 py-2.5 text-sm text-neutral-300 transition hover:border-white/30 hover:text-white"
          >
            Volver al dashboard
          </Link>
        </div>
      </div>

      {empty ? (
        <div className="border border-white/10 bg-white/[0.02] px-5 py-16 text-center">
          <p className="text-sm text-neutral-400">
            Todavía no hay tráfico registrado. Cuando el sitio público reciba
            visitas, verás métricas, engagement y fuentes aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          <section>
            <AnalyticsCards
              totalVisits={analytics.totalVisits}
              todayVisits={analytics.todayVisits}
              uniqueVisitors={analytics.uniqueVisitors}
              periodVisits={analytics.periodVisits}
              previousPeriodVisits={analytics.previousPeriodVisits}
              rangeDays={analytics.rangeDays}
              sparkline={analytics.dailyVisits}
            />
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-light text-white">Engagement</h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
                Sesiones y calidad de visita
              </p>
            </div>
            <EngagementStats
              sessions={analytics.sessions}
              bounceRate={analytics.bounceRate}
              avgEngagementSeconds={analytics.avgEngagementSeconds}
              avgScrollDepth={analytics.avgScrollDepth}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <VisitsChart
                data={analytics.dailyVisits}
                rangeDays={analytics.rangeDays}
              />
            </div>
            <WeeklyTrend
              current={analytics.periodVisits}
              previous={analytics.previousPeriodVisits}
              rangeDays={analytics.rangeDays}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <TopPagesTable data={analytics.topPages} />
            <TopReferrers data={analytics.topReferrers} />
            <NamedCountList
              title="Fuentes UTM"
              data={analytics.topUtmSources}
              emptyText="Sin campañas UTM en el rango"
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <NamedCountList title="Dispositivos" data={analytics.topDevices} />
            <NamedCountList title="Países" data={analytics.topCountries} />
            <NamedCountList
              title="Clicks salientes"
              data={analytics.topOutbound}
              emptyText="Sin clicks externos todavía"
            />
          </section>

          <section>
            <RecentVisits data={analytics.recentVisits} />
          </section>
        </div>
      )}
    </div>
  );
}

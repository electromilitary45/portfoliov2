import { FolderKanban, FileText, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { getDashboardData } from "@/features/dashboard/dashboard.service";
import {
  getAnalyticsSummary,
} from "@/features/analytics/analytics.service";
import { parseAnalyticsRange } from "@/features/analytics/analytics.type";
import {
  getUnreadMessages,
  getUnreadMessagesCount,
} from "@/features/contact/contact.service";
import { StatsCard } from "@/features/dashboard/components/StatsCard";
import { RecentList } from "@/features/dashboard/components/RecentList";
import { StatusBar } from "@/features/dashboard/components/StatusBar";
import { AttentionPanel } from "@/features/dashboard/components/AttentionPanel";
import { UnreadMessagesPanel } from "@/features/dashboard/components/UnreadMessagesPanel";
import { AnalyticsCards } from "@/features/analytics/components/AnalyticsCards";
import { AnalyticsRangeSelector } from "@/features/analytics/components/AnalyticsRangeSelector";
import { VisitsChart } from "@/features/analytics/components/VisitsChart";
import { TopPagesTable } from "@/features/analytics/components/TopPagesTable";
import { TopReferrers } from "@/features/analytics/components/TopReferrers";
import { WeeklyTrend } from "@/features/analytics/components/WeeklyTrend";
import { RecentVisits } from "@/features/analytics/components/RecentVisits";

type AdminDashboardPageProps = {
  searchParams: Promise<{ range?: string; updated?: string }>;
};

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const params = await searchParams;
  const rangeDays = parseAnalyticsRange(params.range);

  const [unreadMessages, unreadPreview] = await Promise.all([
    getUnreadMessagesCount(),
    getUnreadMessages(3),
  ]);

  const [data, analytics] = await Promise.all([
    getDashboardData(unreadMessages),
    getAnalyticsSummary(rangeDays),
  ]);

  const todayLabel = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const quickActions = [
    { label: "Nuevo Proyecto", href: "/admin/proyectos?new=1" },
    { label: "Nuevo Post", href: "/admin/blog?new=1" },
    { label: "Editar Perfil", href: "/admin/perfil" },
    { label: "Ver mensajes", href: "/admin/mensajes" },
  ];

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
            {todayLabel}
          </p>
          <h1 className="mt-2 text-3xl font-light text-white">Dashboard</h1>
          <p className="mt-1.5 max-w-xl text-sm text-neutral-400">
            Qué revisar hoy, borradores pendientes y tráfico del sitio público.
          </p>
        </div>
        <Link
          href="/"
          className="border border-white/10 px-4 py-2.5 text-sm text-neutral-300 transition hover:border-white/30 hover:text-white"
        >
          Ver sitio público
        </Link>
      </div>

      {params.updated === "true" && (
        <p className="mb-6 border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          Mensaje actualizado.
        </p>
      )}

      {/* Operativo: atención + mensajes + borradores */}
      <section className="grid gap-4 xl:grid-cols-3">
        <AttentionPanel items={data.attention} />
        <UnreadMessagesPanel
          messages={unreadPreview}
          totalUnread={unreadMessages}
        />
        <div className="space-y-4">
          <RecentList
            title="Borradores de proyectos"
            items={data.draftProjects}
            emptyText="No hay borradores de proyectos"
            createHref="/admin/proyectos?new=1"
            createLabel="Crear"
          />
          <RecentList
            title="Borradores de posts"
            items={data.draftPosts}
            emptyText="No hay borradores de posts"
            createHref="/admin/blog?new=1"
            createLabel="Crear"
          />
        </div>
      </section>

      {/* Salud de contenido */}
      <section className="mt-12">
        <div className="mb-6">
          <h2 className="text-xl font-light text-white">Contenido</h2>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
            Métricas principales del CMS
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            label="Proyectos"
            value={data.projects.total}
            icon={FolderKanban}
            sub={`${data.projects.published} publicados · ${data.projects.draft} borradores`}
            href="/admin/proyectos"
            accent
          />
          <StatsCard
            label="Blog"
            value={data.blogPosts.total}
            icon={FileText}
            sub={`${data.blogPosts.published} publicados · ${data.blogPosts.draft} borradores`}
            href="/admin/blog"
          />
          <StatsCard
            label="Mensajes"
            value={unreadMessages}
            icon={Mail}
            sub={
              unreadMessages > 0 ? "sin leer — revisa tu bandeja" : "todo al día"
            }
            href="/admin/mensajes"
            accent={unreadMessages > 0}
          />
          <StatsCard
            label="Perfil"
            value={data.experiences + data.education + data.certificates}
            icon={UserRound}
            sub={`${data.experiences} exp · ${data.education} edu · ${data.certificates} cert`}
            href="/admin/perfil"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <StatusBar
            label="Estado proyectos"
            published={data.projects.published}
            draft={data.projects.draft}
            archived={data.projects.archived}
            total={data.projects.total}
          />
          <StatusBar
            label="Estado blog"
            published={data.blogPosts.published}
            draft={data.blogPosts.draft}
            archived={data.blogPosts.archived}
            total={data.blogPosts.total}
          />
        </div>
      </section>

      {/* Analítica */}
      <section className="mt-12">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-light text-white">Analítica Web</h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
              Tráfico y visitantes del sitio público
            </p>
          </div>
          <AnalyticsRangeSelector current={rangeDays} />
        </div>

        {analytics.periodVisits === 0 && analytics.totalVisits === 0 ? (
          <div className="border border-white/10 bg-white/[0.02] px-5 py-10 text-center">
            <p className="text-sm text-neutral-400">
              Todavía no hay tráfico registrado. Cuando el sitio reciba visitas,
              verás gráficos y páginas populares aquí.
            </p>
          </div>
        ) : (
          <>
            <AnalyticsCards
              totalVisits={analytics.totalVisits}
              todayVisits={analytics.todayVisits}
              uniqueVisitors={analytics.uniqueVisitors}
              periodVisits={analytics.periodVisits}
              previousPeriodVisits={analytics.previousPeriodVisits}
              rangeDays={analytics.rangeDays}
              sparkline={analytics.dailyVisits}
            />

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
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
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <TopPagesTable data={analytics.topPages} />
              <TopReferrers data={analytics.topReferrers} />
              <RecentVisits data={analytics.recentVisits} />
            </div>
          </>
        )}
      </section>

      {/* Recientes + acciones */}
      <section className="mt-12 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <RecentList
            title="Últimos Proyectos"
            items={data.recentProjects}
            emptyText="No hay proyectos todavía"
            createHref="/admin/proyectos?new=1"
            createLabel="Crear"
          />
          <RecentList
            title="Últimos Posts"
            items={data.recentPosts}
            emptyText="No hay posts todavía"
            createHref="/admin/blog?new=1"
            createLabel="Crear"
          />
        </div>

        <div>
          <div className="border border-white/10 bg-white/[0.02] p-5">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
              Acciones Rápidas
            </p>
            <div className="mt-4 space-y-2">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="block border border-white/10 px-4 py-3 text-sm text-neutral-300 transition hover:border-red-500 hover:bg-white/[0.03] hover:text-white"
                >
                  {action.label}
                </Link>
              ))}
              <Link
                href="/"
                className="block border border-white/10 px-4 py-3 text-sm text-neutral-300 transition hover:border-white/30 hover:bg-white/[0.03] hover:text-white"
              >
                Ver sitio público
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { FolderKanban, FileText, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { getDashboardData } from "@/features/dashboard/dashboard.service";
import { getAnalyticsSummary } from "@/features/analytics/analytics.service";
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

type AdminDashboardPageProps = {
  searchParams: Promise<{ updated?: string }>;
};

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const params = await searchParams;

  const [unreadMessages, unreadPreview] = await Promise.all([
    getUnreadMessagesCount(),
    getUnreadMessages(3),
  ]);

  const [data, analytics] = await Promise.all([
    getDashboardData(unreadMessages),
    getAnalyticsSummary(30),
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
    { label: "Abrir analítica", href: "/admin/analytics" },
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
            Qué revisar hoy, borradores pendientes y un resumen del tráfico.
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

      <section className="mt-12">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-light text-white">Analítica (30 días)</h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
              Resumen rápido del sitio público
            </p>
          </div>
          <Link
            href="/admin/analytics"
            className="border border-red-500/40 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-red-300 transition hover:border-red-500 hover:bg-red-500/10"
          >
            Abrir analítica
          </Link>
        </div>

        {analytics.periodVisits === 0 && analytics.totalVisits === 0 ? (
          <div className="border border-white/10 bg-white/[0.02] px-5 py-10 text-center">
            <p className="text-sm text-neutral-400">
              Todavía no hay tráfico registrado. Abre la página de analítica
              cuando empiecen a llegar visitas.
            </p>
          </div>
        ) : (
          <AnalyticsCards
            totalVisits={analytics.totalVisits}
            todayVisits={analytics.todayVisits}
            uniqueVisitors={analytics.uniqueVisitors}
            periodVisits={analytics.periodVisits}
            previousPeriodVisits={analytics.previousPeriodVisits}
            rangeDays={analytics.rangeDays}
            sparkline={analytics.dailyVisits}
          />
        )}
      </section>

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

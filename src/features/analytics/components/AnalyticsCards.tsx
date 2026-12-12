import { Eye, Users, BarChart3 } from "lucide-react";
import type { DailyVisits } from "@/features/analytics/analytics.type";

type AnalyticsCardsProps = {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  periodVisits: number;
  previousPeriodVisits: number;
  rangeDays: number;
  sparkline: DailyVisits[];
};

function formatDelta(current: number, previous: number): string | null {
  if (previous > 0) {
    const delta = Math.round(((current - previous) / previous) * 100);
    if (delta > 0) return `+${delta}%`;
    if (delta < 0) return `${delta}%`;
    return "0%";
  }
  if (current > 0) return "nuevo";
  return null;
}

function Sparkline({ data }: { data: DailyVisits[] }) {
  if (data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.visits), 1);

  return (
    <div className="mt-4 flex h-8 items-end gap-px">
      {data.map((day) => (
        <span
          key={day.date}
          className="flex-1 bg-red-500/40"
          style={{ height: `${Math.max((day.visits / max) * 100, 4)}%` }}
          title={`${day.date}: ${day.visits}`}
        />
      ))}
    </div>
  );
}

export function AnalyticsCards({
  totalVisits,
  todayVisits,
  uniqueVisitors,
  periodVisits,
  previousPeriodVisits,
  rangeDays,
  sparkline,
}: AnalyticsCardsProps) {
  const periodDelta = formatDelta(periodVisits, previousPeriodVisits);

const cards = [
    {
      label: "Visitas Totales",
      value: totalVisits,
      icon: BarChart3,
      sub: null as string | null,
      spark: false,
      accent: false,
    },
    {
      label: "Visitas Hoy",
      value: todayVisits,
      icon: Eye,
      sub: null as string | null,
      spark: false,
      accent: true,
    },
    {
      label: "Visitantes Únicos",
      value: uniqueVisitors,
      icon: Users,
      sub: `en los últimos ${rangeDays} días`,
      spark: false,
      accent: false,
    },
    {
      label: `Periodo ${rangeDays}d`,
      value: periodVisits,
      icon: BarChart3,
      sub: periodDelta
        ? `${periodDelta} vs periodo anterior`
        : "Sin tráfico en el rango",
      spark: true,
      accent: false,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`group relative overflow-hidden border p-5 transition ${
            card.accent
              ? "border-red-500/30 bg-red-500/[0.03] hover:border-red-500"
              : "border-white/10 bg-white/[0.02] hover:border-white/20"
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
                {card.label}
              </p>
              <p className="mt-2 text-4xl font-light text-white tabular-nums">
                {card.value.toLocaleString()}
              </p>
              {card.sub && (
                <p className="mt-1 text-xs text-neutral-500">{card.sub}</p>
              )}
              {card.spark && <Sparkline data={sparkline} />}
            </div>
            <card.icon
              size={24}
              className={`mt-1 shrink-0 transition ${
                card.accent
                  ? "text-red-500/50 group-hover:text-red-400"
                  : "text-neutral-600 group-hover:text-neutral-400"
              }`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

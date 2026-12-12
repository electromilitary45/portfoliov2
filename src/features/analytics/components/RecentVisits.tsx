import type { PageView } from "@/features/analytics/analytics.type";
import { formatRelativeDate } from "@/features/dashboard/components/relative-date";

type RecentVisitsProps = {
  data: PageView[];
};

export function RecentVisits({ data }: RecentVisitsProps) {
  if (data.length === 0) {
    return (
      <div className="border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
          Visitas recientes
        </p>
        <p className="mt-8 text-center text-sm text-neutral-600">
          Aún no hay visitas registradas
        </p>
      </div>
    );
  }

  return (
    <div className="border border-white/10 bg-white/[0.02] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
        Visitas recientes
      </p>

      <div className="mt-4 space-y-1.5">
        {data.map((visit) => {
          const meta = [visit.device, visit.country, visit.browser]
            .filter(Boolean)
            .join(" · ");

          return (
            <div
              key={visit.id}
              className="flex items-center justify-between gap-3 px-2 py-1.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-neutral-300">
                  {visit.path || "/"}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-neutral-600">
                  {meta ||
                    (visit.referrer
                      ? visit.referrer.length > 36
                        ? `${visit.referrer.slice(0, 36)}…`
                        : visit.referrer
                      : "Directo")}
                </p>
              </div>
              <time className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-600">
                {formatRelativeDate(visit.createdAt)}
              </time>
            </div>
          );
        })}
      </div>
    </div>
  );
}

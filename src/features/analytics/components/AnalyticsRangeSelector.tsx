import Link from "next/link";
import type { AnalyticsRange } from "@/features/analytics/analytics.type";
import { ANALYTICS_RANGES } from "@/features/analytics/analytics.type";

type AnalyticsRangeSelectorProps = {
  current: AnalyticsRange;
  basePath?: string;
};

export function AnalyticsRangeSelector({
  current,
  basePath = "/admin/analytics",
}: AnalyticsRangeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      {ANALYTICS_RANGES.map((days) => {
        const active = days === current;
        return (
          <Link
            key={days}
            href={`${basePath}?range=${days}`}
            scroll={false}
            className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition ${
              active
                ? "border-red-500 bg-red-500/10 text-red-300"
                : "border-white/10 text-neutral-500 hover:border-white/30 hover:text-neutral-300"
            }`}
          >
            {days}d
          </Link>
        );
      })}
    </div>
  );
}

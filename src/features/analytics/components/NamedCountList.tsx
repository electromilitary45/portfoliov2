import type { NamedCount } from "@/features/analytics/analytics.type";

type NamedCountListProps = {
  title: string;
  data: NamedCount[];
  emptyText?: string;
};

export function NamedCountList({
  title,
  data,
  emptyText = "Sin datos todavía",
}: NamedCountListProps) {
  if (data.length === 0) {
    return (
      <div className="border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
          {title}
        </p>
        <p className="mt-8 text-center text-sm text-neutral-600">{emptyText}</p>
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="border border-white/10 bg-white/[0.02] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
        {title}
      </p>
      <div className="mt-4 space-y-2">
        {data.map((item) => (
          <div key={item.name} className="space-y-1 px-1">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-neutral-300">{item.name}</span>
              <span className="font-mono text-xs tabular-nums text-neutral-500">
                {item.count}
              </span>
            </div>
            <div className="h-1 w-full bg-white/5">
              <div
                className="h-full bg-red-500/50"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

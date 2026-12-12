type EngagementStatsProps = {
  sessions: number;
  bounceRate: number;
  avgEngagementSeconds: number;
  avgScrollDepth: number;
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export function EngagementStats({
  sessions,
  bounceRate,
  avgEngagementSeconds,
  avgScrollDepth,
}: EngagementStatsProps) {
  const items = [
    { label: "Sesiones", value: sessions.toLocaleString() },
    { label: "Bounce rate", value: `${bounceRate}%` },
    { label: "Tiempo medio", value: formatDuration(avgEngagementSeconds) },
    { label: "Scroll medio", value: `${avgScrollDepth}%` },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="border border-white/10 bg-white/[0.02] p-5"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
            {item.label}
          </p>
          <p className="mt-3 text-3xl font-light tabular-nums text-white">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}

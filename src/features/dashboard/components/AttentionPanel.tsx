import Link from "next/link";
import type { AttentionItem } from "@/features/dashboard/dashboard.service";

type AttentionPanelProps = {
  items: AttentionItem[];
};

const toneStyles: Record<AttentionItem["tone"], string> = {
  alert: "border-red-500/40 text-red-300",
  warn: "border-yellow-500/30 text-yellow-300",
  info: "border-white/15 text-neutral-300",
};

export function AttentionPanel({ items }: AttentionPanelProps) {
  if (items.length === 0) {
    return (
      <div className="border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
          Atención hoy
        </p>
        <p className="mt-3 text-sm text-neutral-400">
          Todo al día. No hay pendientes urgentes.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-white/10 bg-white/[0.02] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
        Atención hoy
      </p>
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className={`flex items-start justify-between gap-3 border px-4 py-3 transition hover:bg-white/[0.03] ${toneStyles[item.tone]}`}
            >
              <span>
                <span className="block text-sm text-white">{item.label}</span>
                <span className="mt-1 block text-xs text-neutral-500">
                  {item.detail}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] text-neutral-500">
                Ir
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

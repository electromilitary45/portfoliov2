import Link from "next/link";
import { markMessageReadAction } from "@/app/actions/contact/mark-message-read.action";
import type { ContactMessage } from "@/features/contact/contact-message.type";
import { formatRelativeDate } from "@/features/dashboard/components/relative-date";

type UnreadMessagesPanelProps = {
  messages: ContactMessage[];
  totalUnread: number;
};

export function UnreadMessagesPanel({
  messages,
  totalUnread,
}: UnreadMessagesPanelProps) {
  return (
    <div className="border border-white/10 bg-white/[0.02] p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
            Mensajes sin leer
          </p>
          <p className="mt-1 text-sm text-neutral-400">
            {totalUnread > 0
              ? `${totalUnread} pendiente${totalUnread === 1 ? "" : "s"}`
              : "Bandeja al día"}
          </p>
        </div>
        <Link
          href="/admin/mensajes"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-400 transition hover:text-red-300"
        >
          Ver todos
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {messages.length === 0 && (
          <p className="py-6 text-center text-sm text-neutral-600">
            No hay mensajes nuevos
          </p>
        )}

        {messages.map((message) => {
          const excerpt =
            message.message.length > 110
              ? `${message.message.slice(0, 110).trim()}…`
              : message.message;

          return (
            <article
              key={message.id}
              className="border border-red-500/20 bg-red-500/[0.03] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-medium text-white">
                    {message.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                    {message.email}
                  </p>
                </div>
                <time className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-600">
                  {formatRelativeDate(message.createdAt)}
                </time>
              </div>

              <p className="mt-3 text-sm leading-6 text-neutral-300">
                {excerpt}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <form action={markMessageReadAction}>
                  <input type="hidden" name="messageId" value={message.id} />
                  <input type="hidden" name="isRead" value="true" />
                  <input type="hidden" name="redirectTo" value="/admin" />
                  <button
                    type="submit"
                    className="border border-white/10 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-red-500 hover:text-white"
                  >
                    Marcar leído
                  </button>
                </form>
                <Link
                  href="/admin/mensajes"
                  className="border border-white/10 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/30 hover:text-white"
                >
                  Abrir bandeja
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

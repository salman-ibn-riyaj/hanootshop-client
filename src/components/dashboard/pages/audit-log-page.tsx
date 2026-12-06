"use client";

import { useEffect, useMemo, useState } from "react";

type Log = {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
};

function getActionBadgeStyle(action: string) {
  const normalized = action.toLowerCase();
  if (
    normalized.includes("delete") ||
    normalized.includes("remove") ||
    normalized.includes("ban") ||
    normalized.includes("revoke")
  ) {
    return "border-red-500/20 bg-red-500/10 text-red-700 dark:border-red-400/20 dark:bg-red-500/15 dark:text-red-300";
  }
  if (
    normalized.includes("create") ||
    normalized.includes("add") ||
    normalized.includes("approve") ||
    normalized.includes("publish")
  ) {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300";
  }
  if (
    normalized.includes("update") ||
    normalized.includes("edit") ||
    normalized.includes("change") ||
    normalized.includes("status")
  ) {
    return "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300";
  }
  return "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
}

function formatTimestamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AuditLogPage() {
  const [items, setItems] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const load = async () => {
      if (!baseUrl) {
        if (active) {
          setError("Audit log API is not configured.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(`${baseUrl}/api/v1/admin/audit-log`, {
          credentials: "include",
        });
        const result = (await response.json()) as {
          data?: Log[];
          message?: string;
        };
        if (!response.ok) {
          throw new Error(result.message ?? "Unable to load audit logs.");
        }
        if (active) {
          setItems(result.data ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load audit logs."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return items;
    return items.filter(
      (item) =>
        item.action.toLowerCase().includes(trimmed) ||
        item.entity.toLowerCase().includes(trimmed) ||
        (item.entityId && item.entityId.toLowerCase().includes(trimmed))
    );
  }, [items, query]);

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Security &amp; Governance
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Audit Log
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Instant Filter Input */}
            <div className="relative w-full sm:w-64">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter action, entity, ID..."
                aria-label="Filter audit logs"
                className="w-full rounded-full border border-zinc-200/90 bg-white py-1.5 pr-3.5 pl-9 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400"
              />
            </div>

            {!loading && (
              <span className="inline-flex items-center rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                {filteredItems.length.toLocaleString("en-BD")}{" "}
                {filteredItems.length === 1 ? "entry" : "entries"}
              </span>
            )}
          </div>
        </header>

        {/* ERROR ALERT */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <svg
              className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* AUDIT FEED CONTAINER */}
        <section
          aria-label="Audit trail events"
          className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70"
        >
          {loading ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-28 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-4 w-44 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
                  </div>
                  <div className="h-4 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              ))}
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-zinc-50/90 sm:flex-row sm:items-center sm:px-6 dark:hover:bg-zinc-900"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${getActionBadgeStyle(
                        item.action
                      )}`}
                    >
                      {item.action}
                    </span>

                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold capitalize text-zinc-900 dark:text-zinc-100">
                        {item.entity}
                      </span>

                      {item.entityId && (
                        <>
                          <span
                            aria-hidden="true"
                            className="text-zinc-300 dark:text-zinc-700"
                          >
                            ·
                          </span>
                          <code className="rounded-md border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-amber-300/90">
                            {item.entityId}
                          </code>
                        </>
                      )}
                    </div>
                  </div>

                  <time
                    dateTime={item.createdAt}
                    className="shrink-0 text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400"
                  >
                    {formatTimestamp(item.createdAt)}
                  </time>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                {query
                  ? "No matching audit records found."
                  : "No audit events recorded yet."}
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                {query
                  ? "Try clearing your search filter to view all entries."
                  : "Administrative actions and system changes will appear here."}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
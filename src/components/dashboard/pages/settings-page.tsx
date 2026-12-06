"use client";

import { useEffect, useState } from "react";

type Setting = { key: string; value: unknown };

export default function SettingsPage() {
  const [items, setItems] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const load = async () => {
      if (!baseUrl) {
        if (active) {
          setError("Settings API is not configured.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(`${baseUrl}/api/v1/admin/settings`, {
          credentials: "include",
        });
        const j = (await response.json()) as {
          data?: Setting[];
          message?: string;
        };
        if (!response.ok) {
          throw new Error(j.message ?? "Unable to load site settings.");
        }
        if (active) {
          setItems(j.data ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load site settings."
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

  function copyJson(key: string, value: unknown) {
    void navigator.clipboard.writeText(JSON.stringify(value, null, 2));
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              System Configuration
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Site Settings
            </h1>
          </div>

          {!loading && (
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {items.length.toLocaleString("en-BD")}{" "}
              {items.length === 1 ? "Parameter" : "Parameters"}
            </span>
          )}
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

        {/* SETTINGS LIST */}
        <section aria-label="Configured site parameters" className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="h-5 w-40 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                  <div className="mt-4 h-20 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-950" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-4">
              {items.map((i) => {
                const isCopied = copiedKey === i.key;
                return (
                  <article
                    key={i.key}
                    className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <strong className="font-mono text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                          {i.key}
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyJson(i.key, i.value)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-amber-400 dark:hover:text-amber-300"
                      >
                        {isCopied ? "Copied" : "Copy JSON"}
                      </button>
                    </div>

                    <div className="p-5">
                      <pre className="overflow-x-auto rounded-xl border border-zinc-200/70 bg-zinc-950 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-amber-200/95 dark:border-zinc-800">
                        {JSON.stringify(i.value, null, 2)}
                      </pre>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No site settings configured yet.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                System environment parameters and storefront configurations will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
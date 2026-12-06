"use client";

import { useEffect, useState } from "react";

type Variant = { id: string; sku: string; stock: number };

export default function InventoryPage() {
  const [items, setItems] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const load = async () => {
      if (!baseUrl) {
        if (active) {
          setError("Inventory API is not configured.");
          setLoading(false);
        }
        return;
      }

      try {
        const r = await fetch(`${baseUrl}/api/v1/admin/analytics`, {
          credentials: "include",
        });
        const j = (await r.json()) as {
          data?: { lowStock?: Variant[] };
          message?: string;
        };
        if (!r.ok) {
          throw new Error(j.message ?? "Unable to load inventory data.");
        }
        if (active) {
          setItems(j.data?.lowStock ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load inventory data."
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

  async function save(id: string, stock: number) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return;

    setSavingId(id);
    try {
      await fetch(`${baseUrl}/api/v1/admin/inventory/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      });
      window.location.reload();
    } catch {
      setSavingId(null);
    }
  }

  const outOfStockCount = items.filter((i) => i.stock === 0).length;

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Stock &amp; Fulfillment
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Inventory Watchlist
            </h1>
          </div>

          {!loading && (
            <div className="flex items-center gap-2">
              {outOfStockCount > 0 && (
                <span className="rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                  {outOfStockCount} depleted
                </span>
              )}
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {items.length.toLocaleString("en-BD")} flagged items
              </span>
            </div>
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

        {/* INVENTORY LIST */}
        <section aria-label="Low stock inventory items">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-10 w-24 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-3">
              {items.map((i) => {
                const isOutOfStock = i.stock === 0;
                const isSaving = savingId === i.id;

                return (
                  <article
                    key={i.id}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4.5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-2.5 w-2.5 shrink-0 rounded-full ${
                          isOutOfStock ? "bg-red-500 animate-pulse" : "bg-amber-500"
                        }`}
                      />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                          Variant SKU
                        </span>
                        <span className="truncate font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {i.sku}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {isSaving && (
                        <span className="text-xs font-medium text-amber-600 dark:text-amber-400 animate-pulse">
                          Saving...
                        </span>
                      )}
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          defaultValue={i.stock}
                          onBlur={(e) => void save(i.id, Number(e.target.value))}
                          aria-label={`Stock quantity for ${i.sku}`}
                        className="w-28 rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-center text-sm font-bold tabular-nums text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                All inventory levels are healthy.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                No items are currently running low on stock.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
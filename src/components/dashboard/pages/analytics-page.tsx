"use client";

import { useEffect, useState } from "react";

type AnalyticsData = {
  orders: number;
  revenue: string;
  products: number;
  customers: number;
  lowStock: Array<{ sku: string; stock: number }>;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

    const load = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/v1/admin/analytics`, {
          credentials: "include",
        });
        const result = (await response.json()) as {
          data?: AnalyticsData;
          message?: string;
        };
        if (!response.ok || !result.data) {
          throw new Error(result.message ?? "Unable to load analytics data.");
        }
        if (active) {
          setData(result.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load analytics data."
          );
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
        <div className="mx-auto max-w-7xl">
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
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] p-4 sm:p-6 lg:p-8 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="border-b border-zinc-200/80 pb-6 dark:border-zinc-800">
            <div className="h-3 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-2.5 h-8 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-zinc-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70"
              >
                <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="mt-4 h-8 w-32 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="mt-3 h-3 w-36 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="h-5 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  const numericRevenue = Number(data.revenue) || 0;
  const avgOrderValue =
    data.orders > 0 ? Math.round(numericRevenue / data.orders) : 0;
  const ordersPerCustomer =
    data.customers > 0 ? (data.orders / data.customers).toFixed(1) : "0.0";

  const metrics = [
    {
      label: "Total Revenue",
      value: `৳${numericRevenue.toLocaleString("en-BD")}`,
      subtext: `Avg. order value ৳${avgOrderValue.toLocaleString("en-BD")}`,
      highlight: true,
    },
    {
      label: "Total Orders",
      value: data.orders.toLocaleString("en-BD"),
      subtext: `${ordersPerCustomer} orders per customer`,
      highlight: false,
    },
    {
      label: "Active Products",
      value: data.products.toLocaleString("en-BD"),
      subtext: "Live catalog listings",
      highlight: false,
    },
    {
      label: "Customers",
      value: data.customers.toLocaleString("en-BD"),
      subtext: "Registered buyer accounts",
      highlight: false,
    },
  ];

  const outOfStockCount = data.lowStock.filter((item) => item.stock === 0).length;

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Performance &amp; Insights
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Store Analytics
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            All-Time Store Metrics
          </div>
        </header>

        {/* PRIMARY KPI CARDS */}
        <section
          aria-label="Key store metrics"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {metrics.map((metric) => (
            <article
              key={metric.label}
              className={`relative overflow-hidden rounded-2xl border p-6 transition-all duration-200 ${
                metric.highlight
                  ? "border-zinc-900 bg-zinc-950 text-white shadow-lg shadow-zinc-950/10 dark:border-amber-500/30 dark:bg-gradient-to-br dark:from-zinc-900 dark:to-zinc-950"
                  : "border-zinc-200/80 bg-white text-zinc-900 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white"
              }`}
            >
              {metric.highlight && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-500/20 blur-2xl"
                />
              )}

              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  metric.highlight
                    ? "text-amber-400"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {metric.label}
              </p>

              <strong className="mt-2 block text-3xl font-bold tracking-tight tabular-nums">
                {metric.value}
              </strong>

              <p
                className={`mt-2 text-xs ${
                  metric.highlight
                    ? "text-zinc-400"
                    : "text-zinc-500 dark:text-zinc-500"
                }`}
              >
                {metric.subtext}
              </p>
            </article>
          ))}
        </section>

        {/* LOW STOCK INVENTORY WATCHLIST */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                Low Stock Watchlist
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                SKUs requiring restock attention to prevent missed sales
              </p>
            </div>

            {data.lowStock.length > 0 && (
              <div className="flex items-center gap-2">
                {outOfStockCount > 0 && (
                  <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-700 dark:text-red-400">
                    {outOfStockCount} depleted
                  </span>
                )}
                <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  {data.lowStock.length} flagged
                </span>
              </div>
            )}
          </div>

          {data.lowStock.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.lowStock.map((item) => {
                const isOut = item.stock === 0;
                return (
                  <div
                    key={item.sku}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3.5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
                  >
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        SKU
                      </span>
                      <span className="truncate font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.sku}
                      </span>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                        isOut
                          ? "bg-red-500/10 text-red-700 dark:text-red-400"
                          : "bg-amber-500/10 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isOut ? "bg-red-500" : "bg-amber-500"
                        }`}
                      />
                      {isOut ? "Out of stock" : `${item.stock} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-200 py-12 text-center dark:border-zinc-800">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                All SKUs are well stocked.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                No items are currently below your low-stock threshold.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
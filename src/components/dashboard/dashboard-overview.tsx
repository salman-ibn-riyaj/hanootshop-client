"use client";

import { useEffect, useState } from "react";
import type { StaffRole } from "@/lib/dashboard";

type Summary = {
  totalOrders: number;
  newOrders: number;
  todayOrders: number;
  revenue: string;
  ordersByStatus: Array<{ status: string; count: number }>;
  pendingReviews: number;
  reportedContent: number;
  lowStock: Array<{ sku: string; stock: number }>;
  topProducts: Array<{ name: string; quantity: number }>;
  customers: number;
};

const emptySummary: Summary = {
  totalOrders: 0,
  newOrders: 0,
  todayOrders: 0,
  revenue: "0",
  ordersByStatus: [],
  pendingReviews: 0,
  reportedContent: 0,
  lowStock: [],
  topProducts: [],
  customers: 0,
};

export function DashboardOverview({ role }: Readonly<{ role: StaffRole }>) {
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) {
        if (active) {
          setError("Dashboard API is not configured.");
          setLoading(false);
        }
        return;
      }
      try {
        const response = await fetch(`${baseUrl}/api/v1/admin/dashboard-summary`, {
          credentials: "include",
        });
        const result = (await response.json()) as {
          data?: Summary;
          message?: string;
        };
        if (!response.ok) {
          throw new Error(result.message ?? "Unable to load dashboard data.");
        }
        if (active) {
          setSummary({ ...emptySummary, ...result.data });
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load dashboard data."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const cards =
    role === "moderator"
      ? [
          {
            label: "Pending Reviews",
            value: summary.pendingReviews.toLocaleString("en-BD"),
            badge: "Awaiting action",
            accent: false,
          },
          {
            label: "Reported Content",
            value: summary.reportedContent.toLocaleString("en-BD"),
            badge: "Priority queue",
            accent: summary.reportedContent > 0,
          },
        ]
      : [
          {
            label: "Total Orders",
            value: summary.totalOrders.toLocaleString("en-BD"),
            badge: "All-time volume",
            accent: false,
          },
          {
            label: "New / Pending",
            value: summary.newOrders.toLocaleString("en-BD"),
            badge: "Needs fulfillment",
            accent: false,
          },
          {
            label: "Today's Orders",
            value: summary.todayOrders.toLocaleString("en-BD"),
            badge: "Last 24 hours",
            accent: false,
          },
          {
            label: "Total Revenue",
            value: `৳${Number(summary.revenue || 0).toLocaleString("en-BD")}`,
            badge: "Gross sales",
            accent: true,
          },
        ];

  const maxStatusCount = Math.max(
    ...summary.ordersByStatus.map((row) => row.count),
    1
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-6 text-zinc-900 transition-colors duration-300 sm:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-center dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                Control Center
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live · 30s sync
              </span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              {role === "moderator"
                ? "Moderation Overview"
                : `${role[0].toUpperCase()}${role.slice(1)} Overview`}
            </h1>
          </div>

          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Real-time store telemetry &amp; operational metrics
          </p>
        </header>

        {/* ERROR BANNER */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <svg
              className="h-5 w-5 shrink-0 text-red-500"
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

        {/* KPI SUMMARY CARDS */}
        <section
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Dashboard summary"
        >
          {cards.map((card) => (
            <article
              key={card.label}
              className={`group relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                card.accent
                  ? "border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 text-white dark:border-amber-500/30 dark:from-zinc-900 dark:to-zinc-950"
                  : "border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/80"
              }`}
            >
              {card.accent && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-500/15 blur-2xl"
                />
              )}

              <div className="flex items-center justify-between">
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    card.accent
                      ? "text-amber-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {card.label}
                </p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    card.accent
                      ? "bg-white/10 text-zinc-200"
                      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {card.badge}
                </span>
              </div>

              {loading ? (
                <div className="mt-4 h-8 w-28 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              ) : (
                <strong
                  className={`mt-3 block text-3xl font-bold tracking-tight tabular-nums ${
                    card.accent
                      ? "text-white"
                      : "text-zinc-900 dark:text-white"
                  }`}
                >
                  {card.value}
                </strong>
              )}
            </article>
          ))}
        </section>

        {/* ORDERS BY STATUS */}
        {role !== "moderator" && (
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                  Orders by Status
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Distribution across fulfillment stages
                </p>
              </div>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                {summary.ordersByStatus.length} stages
              </span>
            </div>

            {summary.ordersByStatus.length > 0 ? (
              <div className="space-y-4">
                {summary.ordersByStatus.map((item) => {
                  const pct = Math.max(
                    4,
                    (item.count / maxStatusCount) * 100
                  );
                  return (
                    <div
                      key={item.status}
                      className="grid grid-cols-[120px_1fr_56px] items-center gap-4 text-sm"
                    >
                      <span className="truncate font-medium capitalize text-zinc-700 dark:text-zinc-300">
                        {item.status.replaceAll("_", " ")}
                      </span>
                      <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                          role="img"
                          aria-label={`${item.count} ${item.status} orders`}
                        />
                      </div>
                      <strong className="text-right font-semibold tabular-nums text-zinc-900 dark:text-white">
                        {item.count.toLocaleString("en-BD")}
                      </strong>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                No order status records available yet.
              </p>
            )}
          </section>
        )}

        {/* LOW-STOCK ALERTS & TOP PRODUCTS */}
        {(role === "admin" || role === "superadmin") && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Low-Stock Alerts */}
            <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/80">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                    Low-Stock Alerts
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    SKUs requiring immediate restock
                  </p>
                </div>
                {summary.lowStock.length > 0 && (
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {summary.lowStock.length} flagged
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {summary.lowStock.length ? (
                  summary.lowStock.map((item) => {
                    const isCritical = item.stock <= 3;
                    return (
                      <div
                        key={item.sku}
                        className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-4 py-3 text-sm transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700"
                      >
                        <span className="font-mono text-xs font-semibold tracking-wide text-zinc-800 dark:text-zinc-200">
                          {item.sku}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                            isCritical
                              ? "bg-red-500/10 text-red-600 dark:text-red-400"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          }`}
                        >
                          {item.stock} left
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    Inventory levels are healthy. No low-stock items.
                  </div>
                )}
              </div>
            </section>

            {/* Top Products */}
            <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/80">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                    Top Products
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Best-performing catalog items by units sold
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {summary.topProducts.length ? (
                  summary.topProducts.map((item, idx) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-4 py-3 text-sm transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-amber-400 dark:bg-zinc-800">
                          {idx + 1}
                        </span>
                        <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                          {item.name}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-zinc-200/70 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                        {item.quantity.toLocaleString("en-BD")} sold
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    No product sales recorded yet.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* SUPERADMIN SYSTEM OVERVIEW */}
        {role === "superadmin" && (
          <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white dark:border-zinc-800 dark:bg-zinc-900/90">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-amber-500/10 blur-2xl"
            />
            <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                  Superadmin Telemetry
                </span>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-white">
                  System Overview
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <span className="block text-xs text-zinc-400">
                    Registered Customers
                  </span>
                  <strong className="text-lg font-bold tabular-nums text-white">
                    {summary.customers.toLocaleString("en-BD")}
                  </strong>
                </div>
                <div className="h-8 w-px bg-zinc-800" />
                <div>
                  <span className="block text-xs text-zinc-400">
                    Order Status Groups
                  </span>
                  <strong className="text-lg font-bold tabular-nums text-amber-400">
                    {summary.ordersByStatus.length}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
"use client";

import { useCallback, useEffect, useState } from "react";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  status: string;
};

type Report = {
  id: string;
  reviewId: string;
  reason: string;
  createdAt: string;
  reviewTitle: string | null;
  reviewBody: string | null;
  rating: number;
};

export default function ReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      setError("Dashboard API is not configured.");
      setLoading(false);
      return;
    }

    try {
      const [reviewResponse, reportResponse] = await Promise.all([
        fetch(`${baseUrl}/api/v1/admin/reviews`, { credentials: "include" }),
        fetch(`${baseUrl}/api/v1/admin/reports`, { credentials: "include" }),
      ]);
      const reviewResult = (await reviewResponse.json()) as {
        data?: Review[];
        message?: string;
      };
      const reportResult = (await reportResponse.json()) as {
        data?: Report[];
        message?: string;
      };

      if (!reviewResponse.ok || !reportResponse.ok) {
        throw new Error(
          reviewResult.message ??
            reportResult.message ??
            "Unable to load moderation queue."
        );
      }

      setError("");
      setItems(reviewResult.data ?? []);
      setReports(reportResult.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load moderation queue."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function updateReview(id: string, status: "approved" | "hidden") {
    setProcessingId(id);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const response = await fetch(`${baseUrl}/api/v1/admin/reviews/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { message?: string };
        throw new Error(result.message ?? "Unable to update review.");
      }
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update review."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Permanently delete this review?")) return;
    setProcessingId(id);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const response = await fetch(`${baseUrl}/api/v1/admin/reviews/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const result = (await response.json()) as { message?: string };
        throw new Error(result.message ?? "Unable to delete review.");
      }
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete review."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function resolveReport(id: string, status: "resolved" | "dismissed") {
    setProcessingId(id);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const response = await fetch(`${baseUrl}/api/v1/admin/reports/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { message?: string };
        throw new Error(result.message ?? "Unable to resolve report.");
      }
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to resolve report."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Community &amp; Safety
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Review Moderation
            </h1>
          </div>

          {!loading && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {items.length.toLocaleString("en-BD")} pending reviews
              </span>
              <span className="inline-flex items-center rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                {reports.length.toLocaleString("en-BD")} reports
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

        {/* PENDING REVIEWS SECTION */}
        <section aria-label="Pending reviews queue" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Pending Reviews ({items.length})
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="mt-3 h-12 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-3.5">
              {items.map((item) => {
                const isBusy = processingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold tabular-nums text-amber-800 dark:text-amber-300">
                            ★ {item.rating}/5
                          </span>
                          <strong className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {item.title || "Untitled Review"}
                          </strong>
                        </div>
                        {item.body && (
                          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                            {item.body}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void updateReview(item.id, "approved")}
                          disabled={isBusy}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateReview(item.id, "hidden")}
                          disabled={isBusy}
                          className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                        >
                          Hide
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteReview(item.id)}
                          disabled={isBusy}
                          className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/20 disabled:opacity-60 dark:border-red-400/20 dark:bg-red-500/15 dark:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No pending reviews in the queue.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                New customer reviews requiring moderation will appear here.
              </p>
            </div>
          )}
        </section>

        {/* REPORTED CONTENT SECTION */}
        <section aria-label="Reported content queue" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Reported Content ({reports.length})
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="h-4 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="mt-3 h-12 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
                </div>
              ))}
            </div>
          ) : reports.length > 0 ? (
            <div className="space-y-3.5">
              {reports.map((report) => {
                const isBusy = processingId === report.id;
                return (
                  <article
                    key={report.id}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold tabular-nums text-red-700 dark:text-red-400">
                            ★ {report.rating}/5
                          </span>
                          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {report.reviewTitle ?? "Reported review"}
                          </span>
                        </div>

                        {report.reviewBody && (
                          <p className="text-sm text-zinc-600 dark:text-zinc-300">
                            &ldquo;{report.reviewBody}&rdquo;
                          </p>
                        )}

                        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 dark:border-red-500/20 dark:bg-red-950/20">
                          <p className="text-xs font-semibold text-red-800 dark:text-red-300">
                            Reason: {report.reason}
                          </p>
                          <div className="mt-1 flex items-center gap-3 text-[11px] text-zinc-400 dark:text-zinc-500">
                            <span className="font-mono">
                              Review ID: {report.reviewId}
                            </span>
                            <span>·</span>
                            <time dateTime={report.createdAt}>
                              {new Date(report.createdAt).toLocaleString()}
                            </time>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void resolveReport(report.id, "resolved")}
                          disabled={isBusy}
                          className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => void resolveReport(report.id, "dismissed")}
                          disabled={isBusy}
                          className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No reported content.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Flagged reviews and user reports will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
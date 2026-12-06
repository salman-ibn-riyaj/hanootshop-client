"use client";

import { useState } from "react";

export default function CouponsPage() {
  const [code, setCode] = useState("");
  const [value, setValue] = useState("10");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      setStatus({
        type: "error",
        message: "API endpoint is not configured.",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch(`${baseUrl}/api/v1/admin/coupons`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type: "percent",
          value: Number(value) || 0,
          minOrder: 0,
          isActive: true,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(result.message ?? "Unable to create coupon.");
      }

      setCode("");
      setValue("10");
      setStatus({
        type: "success",
        message: "Discount coupon created successfully.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Unable to create coupon.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Marketing &amp; Promotions
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Coupons
            </h1>
          </div>

          <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Percentage Discount Engine
          </span>
        </header>

        {/* FEEDBACK ALERT */}
        {status && (
          <div
            role="alert"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50/90 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50/90 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  status.type === "success" ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              <span>{status.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatus(null)}
              aria-label="Dismiss message"
              className="text-xs opacity-70 transition-opacity hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* CREATE COUPON FORM CARD */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mb-5">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Create New Coupon
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Generate active percentage discount codes for your checkout system
            </p>
          </div>

          <form onSubmit={create} className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <label
                htmlFor="coupon-code"
                className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Coupon Code
              </label>
              <input
                id="coupon-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., EID2026"
                required
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 font-mono uppercase text-sm text-zinc-900 placeholder:font-sans placeholder:normal-case placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              />
            </div>

            <div className="w-full sm:w-36">
              <label
                htmlFor="coupon-value"
                className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Discount (%)
              </label>
              <input
                id="coupon-value"
                type="number"
                min={1}
                max={100}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm font-semibold tabular-nums text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Coupon
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>

          {code.trim() && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/50">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                </span>
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                    {code.trim().toUpperCase()}
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Grants {value || 0}% discount with no minimum order requirement
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Ready to issue
              </span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
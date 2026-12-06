"use client";

import { useEffect, useState } from "react";

type Customer = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
};

type StaffSession = { user?: { role?: string } };

export default function StaffPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function load() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      setError("Dashboard API is not configured.");
      setLoading(false);
      return;
    }

    try {
      const [customerResponse, sessionResponse] = await Promise.all([
        fetch(`${baseUrl}/api/v1/admin/customers`, { credentials: "include" }),
        fetch(`${baseUrl}/api/v1/me`, { credentials: "include" }),
      ]);

      const customerResult = (await customerResponse.json()) as {
        data?: Customer[];
        message?: string;
      };
      const sessionResult = (await sessionResponse.json()) as {
        data?: StaffSession;
        message?: string;
      };

      if (!customerResponse.ok || !sessionResponse.ok) {
        throw new Error(
          customerResult.message ??
            sessionResult.message ??
            "Unable to load staff."
        );
      }

      setCustomers(customerResult.data ?? []);
      setRole(sessionResult.data?.user?.role ?? "");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load staff."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    const run = async () => {
      await load();
      if (!active) return;
    };

    void run();
    return () => {
      active = false;
    };
  }, []);

  async function setUserRole(id: string, nextRole: string) {
    setUpdatingId(id);
    setError("");
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/staff/${id}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: nextRole }),
        }
      );
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(result.message ?? "Unable to update role.");
      }
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update role."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function setBanned(customer: Customer, banned: boolean) {
    const reason = banned
      ? window.prompt(`Why are you banning ${customer.name}?`)
      : undefined;
    if (banned && !reason) return;

    setUpdatingId(customer.id);
    setError("");
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/users/${customer.id}/ban`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            banned,
            ...(reason ? { reason } : {}),
          }),
        }
      );
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(result.message ?? "Unable to update ban.");
      }
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update ban."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const bannedCount = customers.filter((c) => c.banned).length;

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Access Control
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Staff and customers
            </h1>
          </div>

          {!loading && (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {customers.length.toLocaleString("en-BD")}{" "}
                {customers.length === 1 ? "Account" : "Accounts"}
              </span>
              {bannedCount > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  {bannedCount.toLocaleString("en-BD")} banned
                </span>
              )}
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

        {/* LIST */}
        <section aria-label="Staff and customer accounts" className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-2">
                      <div className="h-5 w-40 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-4 w-56 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-950" />
                    </div>
                    <div className="h-9 w-28 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-950" />
                  </div>
                </div>
              ))}
            </div>
          ) : customers.length > 0 ? (
            <div className="space-y-4">
              {customers.map((customer) => {
                const canChangeRole =
                  role === "superadmin"
                    ? customer.role !== "superadmin"
                    : role === "admin" &&
                      !["admin", "superadmin"].includes(customer.role);
                const isUpdating = updatingId === customer.id;
                const canBan =
                  role === "superadmin" && customer.role === "user";

                return (
                  <article
                    key={customer.id}
                    className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                  >
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
                            {customer.name}
                          </strong>
                          {customer.banned && (
                            <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                              Banned
                            </span>
                          )}
                        </div>

                        <p className="truncate text-sm text-zinc-600 dark:text-zinc-400">
                          {customer.email}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-amber-300/90">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            {customer.role}
                          </span>
                          {customer.banned && customer.banReason && (
                            <span className="text-xs text-zinc-500 dark:text-zinc-500">
                              Reason: {customer.banReason}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {canChangeRole && (
                          <select
                            aria-label={`Set role for ${customer.email}`}
                            value={customer.role}
                            disabled={isUpdating}
                            onChange={(event) =>
                              void setUserRole(customer.id, event.target.value)
                            }
                            className="rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm transition-colors hover:border-zinc-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-500 dark:focus:border-amber-400"
                          >
                            <option value="user">user</option>
                            <option value="moderator">moderator</option>
                            <option value="agent">agent</option>
                            {role === "superadmin" && (
                              <option value="admin">admin</option>
                            )}
                          </select>
                        )}

                        {canBan && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              void setBanned(customer, !customer.banned)
                            }
                            className={`inline-flex items-center rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              customer.banned
                                ? "border-zinc-200/90 bg-white text-zinc-700 hover:border-zinc-900 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
                                : "border-red-200 bg-red-50 text-red-700 hover:border-red-400 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:border-red-700 dark:hover:bg-red-950/70"
                            }`}
                          >
                            {isUpdating
                              ? "…"
                              : customer.banned
                                ? "Unban"
                                : "Ban"}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No staff or customer accounts found.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Accounts will appear here once users register or are invited.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
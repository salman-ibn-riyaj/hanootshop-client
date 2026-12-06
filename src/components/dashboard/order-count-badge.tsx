"use client";

import { useEffect, useState } from "react";

export function OrderCountBadge() {
  const [count, setCount] = useState(0);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) {
        if (active) setUnavailable(true);
        return;
      }
      try {
        const response = await fetch(`${baseUrl}/api/v1/admin/dashboard-summary`, {
          credentials: "include",
        });
        const result = (await response.json()) as {
          data?: { newOrders?: number };
          message?: string;
        };
        if (!response.ok) {
          throw new Error(result.message ?? "Order count unavailable");
        }
        if (active) {
          setCount(result.data?.newOrders ?? 0);
          setUnavailable(false);
        }
      } catch {
        if (active) setUnavailable(true);
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  if (unavailable) {
    return (
      <span
        aria-label="New order count unavailable"
        title="New order count unavailable"
        className="ml-auto inline-flex items-center justify-center rounded-full border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 text-[11px] font-medium text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500"
      >
        —
      </span>
    );
  }

  if (!count) return null;

  const displayCount = count > 99 ? "99+" : count.toLocaleString("en-BD");

  return (
    <span
      aria-label={`${count} new orders`}
      className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-zinc-950 px-2.5 py-0.5 text-[11px] font-semibold tracking-tight tabular-nums text-amber-400 shadow-2xs transition-colors dark:border-amber-400/25 dark:bg-amber-400/15 dark:text-amber-300"
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse"
      />
      {displayCount}
    </span>
  );
}
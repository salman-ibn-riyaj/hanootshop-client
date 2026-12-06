"use client";

import { useEffect, useState } from "react";

type Item = {
  wishlistId: string;
  productId: string;
};

export default function WishlistPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;

    const load = async () => {
      if (!baseUrl) {
        if (active) {
          setError("Wishlist API is not configured.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(`${baseUrl}/api/v1/wishlist`, {
          credentials: "include",
        });
        const result = (await response.json()) as {
          data?: Item[];
          message?: string;
        };

        if (!response.ok) {
          throw new Error(result.message ?? "Unable to load wishlist.");
        }

        if (active) {
          setItems(result.data ?? []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load wishlist."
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

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Saved Items
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Wishlist
            </h1>
          </div>

          {!loading && items.length > 0 && (
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {items.length.toLocaleString("en-BD")}{" "}
              {items.length === 1 ? "Item" : "Items"}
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

        {/* LIST */}
        <section aria-label="Wishlist items" className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-5 w-48 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-4 w-32 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-950" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.wishlistId}
                  className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                >
                  <div className="flex items-center gap-4 p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950">
                      <svg
                        className="h-5 w-5 text-amber-600 dark:text-amber-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        Product
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {item.productId}
                      </p>
                    </div>

                    <span className="hidden rounded-md border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 sm:inline-flex dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
                      {item.wishlistId.slice(0, 8)}…
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950">
                <svg
                  className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                Your wishlist is empty
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Sign in to sync and view your saved items, or add products from
                the storefront.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
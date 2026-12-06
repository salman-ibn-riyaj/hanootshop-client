"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart-store";

export default function CartPage() {
  const { items, setQuantity, remove, clear } = useCartStore();
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Shopping Bag
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Your cart
            </h1>
          </div>

          {items.length > 0 && (
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {itemCount.toLocaleString("en-BD")}{" "}
              {itemCount === 1 ? "Item" : "Items"}
            </span>
          )}
        </header>

        {items.length === 0 ? (
          /* EMPTY STATE */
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
              Your cart is empty
            </p>
            <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
              Browse the shop and add items you love.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            {/* CART ITEMS */}
            <section aria-label="Cart items" className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.variantId}
                  className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-sm font-medium tabular-nums text-zinc-600 dark:text-zinc-400">
                        ৳{item.price.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Quantity controls */}
                      <div className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            setQuantity(item.variantId, item.quantity - 1)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-l-lg text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                          −
                        </button>
                        <span className="min-w-[2.5rem] text-center text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            setQuantity(item.variantId, item.quantity + 1)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-r-lg text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => remove(item.variantId)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:border-red-400 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:border-red-700 dark:hover:bg-red-950/70"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              <button
                type="button"
                onClick={clear}
                className="text-sm font-medium text-zinc-500 underline-offset-4 transition-colors hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                Clear cart
              </button>
            </section>

            {/* SUMMARY */}
            <aside className="h-fit overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                    Order summary
                  </strong>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Subtotal
                  </span>
                  <strong className="tabular-nums text-zinc-900 dark:text-white">
                    ৳{subtotal.toLocaleString("en-BD")}
                  </strong>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Shipping
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-500">
                    Calculated at checkout
                  </span>
                </div>

                <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                      Total
                    </span>
                    <strong className="text-lg tabular-nums text-zinc-900 dark:text-white">
                      ৳{subtotal.toLocaleString("en-BD")}
                    </strong>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
                >
                  Proceed to checkout
                </Link>

                <Link
                  href="/shop"
                  className="block text-center text-xs font-medium text-zinc-500 underline-offset-4 transition-colors hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
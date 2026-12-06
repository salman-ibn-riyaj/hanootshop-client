"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      contact: {
        name: String(form.get("name")),
        phone: String(form.get("phone")),
        email: String(form.get("email") || "") || undefined,
      },
      address: {
        division: String(form.get("division")),
        district: String(form.get("district")),
        upazila: String(form.get("upazila")),
        addressLine: String(form.get("addressLine")),
        deliveryNote: String(form.get("deliveryNote") || "") || undefined,
      },
      paymentMethod: String(form.get("paymentMethod")),
      couponCode: String(form.get("couponCode") || "") || undefined,
      items: items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    };

    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
      const response = await fetch(`${baseUrl}/api/v1/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: { orderNo: string };
      };

      if (!result.success || !result.data) {
        setError(result.message ?? "Could not place order");
        setLoading(false);
        return;
      }

      clear();
      const paymentMethod = String(payload.paymentMethod);
      if (paymentMethod !== "cod") {
        router.push(`/payments/mock/${result.data.orderNo}`);
        return;
      }
      router.push(`/order-success/${result.data.orderNo}`);
    } catch {
      setError("Could not place order. Please try again.");
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-zinc-200/90 bg-white px-3.5 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400";

  const sectionCardClass =
    "overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70";

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Complete Purchase
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Checkout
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
              Add items to your cart before checking out.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
            {/* LEFT: CONTACT + ADDRESS */}
            <div className="space-y-6">
              {/* Contact */}
              <section className={sectionCardClass}>
                <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                      Contact
                    </strong>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <input
                    name="name"
                    className={inputClass}
                    placeholder="Full name"
                    required
                  />
                  <input
                    name="phone"
                    className={inputClass}
                    placeholder="01XXXXXXXXX"
                    pattern="(?:\+?8801|01)[0-9]{9}"
                    required
                  />
                  <input
                    name="email"
                    type="email"
                    className={inputClass}
                    placeholder="Email (optional)"
                  />
                </div>
              </section>

              {/* Address */}
              <section className={sectionCardClass}>
                <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                      Delivery address
                    </strong>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <select name="division" className={inputClass} required>
                    <option value="">Division</option>
                    <option>Dhaka</option>
                    <option>Chattogram</option>
                    <option>Rajshahi</option>
                    <option>Khulna</option>
                    <option>Barishal</option>
                    <option>Sylhet</option>
                    <option>Rangpur</option>
                    <option>Mymensingh</option>
                  </select>
                  <input
                    name="district"
                    className={inputClass}
                    placeholder="District"
                    required
                  />
                  <input
                    name="upazila"
                    className={inputClass}
                    placeholder="Upazila / Thana"
                    required
                  />
                  <textarea
                    name="addressLine"
                    rows={3}
                    className={`${inputClass} resize-y`}
                    placeholder="Full address"
                    required
                  />
                  <textarea
                    name="deliveryNote"
                    rows={2}
                    className={`${inputClass} resize-y`}
                    placeholder="Delivery note (optional)"
                  />
                </div>
              </section>
            </div>

            {/* RIGHT: PAYMENT + SUMMARY */}
            <div className="space-y-6">
              {/* Payment */}
              <section className={sectionCardClass}>
                <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                      Payment method
                    </strong>
                  </div>
                </div>
                <div className="space-y-2.5 p-5">
                  {[
                    { value: "cod", label: "Cash on Delivery" },
                    { value: "bkash", label: "bKash (Demo)" },
                    { value: "nagad", label: "Nagad (Demo)" },
                    { value: "rocket", label: "Rocket (Demo)" },
                    { value: "card", label: "Visa / Mastercard (Demo)" },
                  ].map((method) => (
                    <label
                      key={method.value}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200/90 bg-zinc-50/50 px-3.5 py-3 text-sm font-medium transition-colors hover:border-zinc-400 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50/60 dark:border-zinc-700 dark:bg-zinc-950/50 dark:hover:border-zinc-500 dark:has-[:checked]:border-amber-400 dark:has-[:checked]:bg-amber-950/30"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        defaultChecked={method.value === "cod"}
                        className="h-4 w-4 accent-amber-600"
                      />
                      <span className="text-zinc-800 dark:text-zinc-200">
                        {method.label}
                      </span>
                    </label>
                  ))}

                  <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-3 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <svg
                      className="mt-0.5 h-4 w-4 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>
                      Demo mode: bKash, Nagad, Rocket and card payments are
                      simulated.
                    </span>
                  </div>
                </div>
              </section>

              {/* Coupon + Place order */}
              <section className={sectionCardClass}>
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
                      Calculated later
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

                  <input
                    name="couponCode"
                    className={inputClass}
                    placeholder="Coupon code (optional)"
                  />

                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-3 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                    >
                      <svg
                        className="h-4 w-4 shrink-0"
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

                  <label className="flex items-start gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      required
                      className="mt-0.5 h-4 w-4 accent-amber-600"
                    />
                    <span>
                      I agree to the terms and conditions.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="h-4 w-4 animate-spin"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        Placing order…
                      </>
                    ) : (
                      "Place order"
                    )}
                  </button>
                </div>
              </section>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
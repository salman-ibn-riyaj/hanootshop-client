"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Order = { id: string; orderNo: string; status: string; paymentStatus: string; total: string; createdAt: string };
const accountLinks = [
  ["Orders", "/account/orders"],
  ["Addresses", "/account/addresses"],
  ["Wishlist", "/account/wishlist"],
  ["My reviews", "/account/reviews"],
  ["Profile", "/account/profile"],
  ["Security", "/account/security"],
];

export function AccountOverview() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.resolve().then(async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) return setError("Account API is not configured.");
      const response = await fetch(`${baseUrl}/api/v1/account/orders`, { credentials: "include" });
      const result = await response.json() as { data?: Order[]; message?: string };
      if (!response.ok) throw new Error(result.message ?? "Unable to load your orders.");
      setOrders(result.data ?? []);
    }).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Unable to load your orders."));
  }, []);

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header>
        <h1 className="text-2xl font-semibold">My account</h1>
        <p className="mt-1 text-sm text-zinc-600">Manage your orders, profile, and saved details.</p>
      </header>
      <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Account navigation">
        {accountLinks.map(([label, href]) => <Link key={href} href={href} className="rounded border p-4 font-medium hover:bg-zinc-50">{label}</Link>)}
      </nav>
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent orders</h2>
          <Link href="/account/orders" className="text-sm underline">All orders</Link>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-4 space-y-3">
          {orders.slice(0, 5).map((order) => (
            <Link key={order.id} href={`/account/orders/${order.id}`} className="block rounded border p-4">
              <div className="flex flex-wrap justify-between gap-2"><strong>{order.orderNo}</strong><span>৳{Number(order.total).toLocaleString("en-BD")}</span></div>
              <p className="mt-2 text-sm text-zinc-600">{order.status} · {order.paymentStatus} · {new Date(order.createdAt).toLocaleDateString()}</p>
            </Link>
          ))}
          {!orders.length && !error && <p className="rounded border p-4 text-sm text-zinc-600">You have no orders yet.</p>}
        </div>
      </section>
    </main>
  );
}

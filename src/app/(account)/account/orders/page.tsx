"use client";

import { useEffect, useState } from "react";

type Order = { id: string; orderNo: string; status: string; paymentStatus: string; total: string; createdAt: string };

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    void fetch(`${baseUrl}/api/v1/account/orders`, { credentials: "include" }).then((response) => response.json()).then((result: { data: Order[] }) => setOrders(result.data ?? []));
  }, []);
  return <main className="mx-auto max-w-5xl px-4 py-10"><h1 className="text-2xl font-semibold">My orders</h1><div className="mt-6 space-y-3">{orders.map((order) => <a key={order.id} href={`/account/orders/${order.id}`} className="block rounded border p-4"><div className="flex justify-between"><strong>{order.orderNo}</strong><span>৳{Number(order.total).toLocaleString("en-BD")}</span></div><p className="mt-2 text-sm text-zinc-600">{order.status} · {order.paymentStatus}</p></a>)}</div></main>;
}

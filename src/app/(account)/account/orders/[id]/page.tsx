"use client";

import { useEffect, useState } from "react";

type OrderDetail = { id: string; orderNo: string; status: string; paymentStatus: string; total: string; items: Array<{ productName: string; quantity: number; price: string }>; history: Array<{ status: string; note: string | null; createdAt: string }> };

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  useEffect(() => { void params.then(({ id }) => setOrderId(id)); }, [params]);
  useEffect(() => {
    if (!orderId) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    void fetch(`${baseUrl}/api/v1/account/orders/${orderId}`, { credentials: "include" }).then((response) => response.json()).then((result: { data: OrderDetail }) => setOrder(result.data));
  }, [orderId]);

  async function cancel() {
    if (!order || !window.confirm("Cancel this pending order?")) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    await fetch(`${baseUrl}/api/v1/account/orders/${order.id}/cancel`, { method: "POST", credentials: "include" });
    window.location.reload();
  }

  if (!order) return <main className="p-10">Loading...</main>;
  return <main className="mx-auto max-w-4xl px-4 py-10"><h1 className="text-2xl font-semibold">{order.orderNo}</h1><p className="mt-2 text-zinc-600">{order.status} · {order.paymentStatus} · ৳{Number(order.total).toLocaleString("en-BD")}</p>{order.status === "pending" && <button onClick={() => void cancel()} className="mt-4 rounded border border-red-600 px-4 py-2 text-red-600">Cancel order</button>}<section className="mt-8"><h2 className="font-semibold">Items</h2><div className="mt-3 space-y-2">{order.items.map((item, index) => <div key={index} className="rounded border p-3"><strong>{item.productName}</strong> × {item.quantity} · ৳{Number(item.price).toLocaleString("en-BD")}</div>)}</div></section><section className="mt-8"><h2 className="font-semibold">Status timeline</h2><div className="mt-3 space-y-2">{order.history.map((entry, index) => <div key={index} className="rounded border p-3"><strong>{entry.status}</strong>{entry.note && <p className="text-sm text-zinc-600">{entry.note}</p>}</div>)}</div></section></main>;
}

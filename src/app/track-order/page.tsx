"use client";

import { useState } from "react";

export default function TrackOrderPage() {
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ status: string; paymentStatus: string } | null>(null);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/v1/orders/track?orderNo=${encodeURIComponent(orderNo)}&phone=${encodeURIComponent(phone)}`);
    const data = await response.json() as { success: boolean; data?: { status: string; paymentStatus: string }; message?: string };
    if (!data.success || !data.data) {
      setResult(null);
      setError(data.message ?? "Order not found");
      return;
    }
    setResult(data.data);
  }

  return <main className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl font-bold">Track order</h1><form onSubmit={submit} className="mt-6 space-y-3"><input className="w-full rounded border p-3" value={orderNo} onChange={(event) => setOrderNo(event.target.value)} placeholder="Order number" required /><input className="w-full rounded border p-3" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" required /><button className="w-full rounded bg-black px-4 py-3 text-white">Track</button></form>{error && <p className="mt-4 text-red-600">{error}</p>} {result && <div className="mt-6 rounded border p-4"><p>Status: <strong>{result.status}</strong></p><p>Payment: <strong>{result.paymentStatus}</strong></p></div>}</main>;
}

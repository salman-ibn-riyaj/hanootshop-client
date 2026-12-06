"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

export default function MockPaymentPage() {
  const params = useParams<{ orderNo: string }>();
  const [message, setMessage] = useState("");
  async function action(value: "success" | "fail" | "cancel") {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/v1/payments/mock/${encodeURIComponent(params.orderNo)}/${value}`, { method: "POST" });
    const result = await response.json() as { success: boolean; data?: { paymentStatus: string } };
    setMessage(result.success ? `Payment ${result.data?.paymentStatus}` : "Payment could not be updated");
  }
  return <main className="mx-auto max-w-md px-4 py-16 text-center"><p className="rounded bg-amber-50 p-3 text-sm">Demo mode</p><h1 className="mt-6 text-2xl font-bold">Complete demo payment</h1><p className="mt-2">Order {params.orderNo}</p><div className="mt-8 grid gap-3"><button onClick={() => void action("success")} className="rounded bg-green-600 px-4 py-3 text-white">Success</button><button onClick={() => void action("fail")} className="rounded bg-red-600 px-4 py-3 text-white">Fail</button><button onClick={() => void action("cancel")} className="rounded border px-4 py-3">Cancel</button></div>{message && <p className="mt-5 font-medium">{message}</p>}</main>;
}

"use client";

import { useState } from "react";

export function WishlistButton({ productId }: { productId: string }) {
  const [saved, setSaved] = useState(false);
  async function toggle() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const response = saved
      ? await fetch(`${baseUrl}/api/v1/wishlist/${productId}`, { method: "DELETE", credentials: "include" })
      : await fetch(`${baseUrl}/api/v1/wishlist`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) });
    if (response.ok) setSaved((value) => !value);
  }
  return <button onClick={() => void toggle()} className="mt-3 w-full rounded border px-6 py-3">{saved ? "Remove from wishlist" : "Save to wishlist"}</button>;
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function WishlistButton({ productId, className = "" }: { productId: string; className?: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  async function toggle() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    setMessage("");
    try {
      const response = saved
        ? await fetch(`${baseUrl}/api/v1/wishlist/${productId}`, { method: "DELETE", credentials: "include" })
        : await fetch(`${baseUrl}/api/v1/wishlist`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) });
      if (response.ok) setSaved((value) => !value);
      else if (response.status === 401) {
        setMessage("Sign in to save items.");
        router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      } else {
        const result = await response.json() as { message?: string };
        setMessage(result.message ?? "Wishlist could not be updated.");
      }
    } catch {
      setMessage("Wishlist could not be updated. Please try again.");
    }
  }
  return <div className="space-y-1">
    <button type="button" onClick={() => void toggle()} className={className || "w-full rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-accent"}>{saved ? "Remove from wishlist" : "Save to wishlist"}</button>
    {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
  </div>;
}

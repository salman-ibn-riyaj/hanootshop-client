"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const result = await authClient.signIn.email({ email, password, callbackURL: "/dashboard" });
    if (result.error) {
      setError(result.error.message ?? "Unable to sign in");
      return;
    }
    try {
      const stored = JSON.parse(localStorage.getItem("hanoot-guest-cart") ?? "{}") as { state?: { items?: Array<{ variantId: string; quantity: number }> } };
      const items = stored.state?.items ?? [];
      if (items.length > 0) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/cart/merge`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });
        localStorage.removeItem("hanoot-guest-cart");
      }
    } catch {
      setError("Signed in, but the guest cart could not be merged.");
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded border p-3" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <input className="w-full rounded border p-3" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded bg-black px-4 py-3 text-white" type="submit">Sign in</button>
      </form>
      <button className="mt-3 w-full rounded border px-4 py-3" type="button" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>
        Continue with Google
      </button>
      <p className="mt-4 text-sm"><Link className="underline" href="/register">Create account</Link> · <Link className="underline" href="/forgot-password">Forgot password</Link></p>
    </main>
  );
}

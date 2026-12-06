"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  user: "/",
  moderator: "/dashboard/moderator",
  agent: "/dashboard/agent",
  admin: "/dashboard/admin",
  superadmin: "/dashboard/superadmin",
};

function safeLocalPath(path: string | null) {
  if (!path) return "/";
  const resolved = new URL(path, window.location.origin);
  return resolved.origin === window.location.origin ? `${resolved.pathname}${resolved.search}${resolved.hash}` : "/";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Unable to sign in");
      return;
    }
    let cartMergeError = "";
    try {
      const stored = JSON.parse(localStorage.getItem("hanoot-guest-cart") ?? "{}") as { state?: { items?: Array<{ variantId: string; quantity: number }> } };
      const items = stored.state?.items ?? [];
      if (items.length > 0) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api/v1/cart/merge`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });
        if (!response.ok) {
          const mergeResult = await response.json() as { message?: string };
          throw new Error(mergeResult.message ?? "The server rejected the guest cart.");
        }
        localStorage.removeItem("hanoot-guest-cart");
      }
    } catch (mergeError) {
      cartMergeError = mergeError instanceof Error ? mergeError.message : "The guest cart could not be merged.";
    }
    const sessionResult = await authClient.getSession();
    const role = sessionResult.data?.user.role ?? "user";
    const params = new URLSearchParams(window.location.search);
    const destination = role === "user"
      ? safeLocalPath(params.get("callbackUrl") ?? params.get("next"))
      : roleRoutes[role] ?? "/";
    if (cartMergeError) window.alert(`Signed in, but the guest cart could not be merged: ${cartMergeError}`);
    router.replace(destination);
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md space-y-4 bg-background px-4 py-16 text-foreground">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded-md border border-input bg-background p-3 text-foreground" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <input className="w-full rounded-md border border-input bg-background p-3 text-foreground" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <button className="w-full rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground" type="submit">Sign in</button>
      </form>
      <button className="mt-3 w-full rounded-md border border-border px-4 py-3 hover:bg-accent" type="button" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>
        Continue with Google
      </button>
      <p className="mt-4 text-sm text-muted-foreground"><Link className="underline" href="/register">Create account</Link> · <Link className="underline" href="/forgot-password">Forgot password</Link></p>
    </main>
  );
}

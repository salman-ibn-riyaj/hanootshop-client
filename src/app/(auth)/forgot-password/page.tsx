"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setMessage(result.error?.message ?? "If the email exists, a reset link has been sent.");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded border p-3" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        {message && <p className="text-sm">{message}</p>}
        <button className="w-full rounded bg-black px-4 py-3 text-white" type="submit">Send reset link</button>
      </form>
    </main>
  );
}

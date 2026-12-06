"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await authClient.resetPassword({ newPassword: password, token });
    setMessage(result.error?.message ?? "Password updated.");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Reset password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded border p-3" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="New password" required minLength={8} />
        {message && <p className="text-sm">{message}</p>}
        <button className="w-full rounded bg-black px-4 py-3 text-white" type="submit">Update password</button>
      </form>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-md px-4 py-16">Loading reset form...</main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

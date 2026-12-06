"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const result = await authClient.signUp.email({ name, email, password });
    setMessage(result.error?.message ?? "Account created. Check your email to verify it.");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded border p-3" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required />
        <input className="w-full rounded border p-3" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <input className="w-full rounded border p-3" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required minLength={8} />
        {message && <p className="text-sm">{message}</p>}
        <button className="w-full rounded bg-black px-4 py-3 text-white" type="submit">Create account</button>
      </form>
    </main>
  );
}

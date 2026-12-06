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
    <main className="mx-auto max-w-md bg-background px-4 py-16 text-foreground">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input className="w-full rounded-md border border-input bg-background p-3 text-foreground" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required />
        <input className="w-full rounded-md border border-input bg-background p-3 text-foreground" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <input className="w-full rounded-md border border-input bg-background p-3 text-foreground" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required minLength={8} />
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
        <button className="w-full rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground" type="submit">Create account</button>
      </form>
    </main>
  );
}

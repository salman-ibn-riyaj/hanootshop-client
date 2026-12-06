"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/newsletter`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    setMessage(response.ok ? "Thanks for subscribing." : "Could not subscribe.");
  }
  return <form onSubmit={submit} className="flex max-w-md gap-2"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="flex-1 rounded border px-3 py-2" placeholder="Email address" /><button className="rounded bg-black px-4 py-2 text-white">Subscribe</button>{message && <p className="text-sm">{message}</p>}</form>;
}

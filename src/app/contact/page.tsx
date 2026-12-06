"use client";

import { useState } from "react";

export default function ContactPage() {
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), phone: form.get("phone"), subject: form.get("subject"), message: form.get("message") }) });
    setMessage(response.ok ? "Message sent." : "Could not send message.");
  }
  return <main className="mx-auto max-w-xl px-4 py-10"><h1 className="text-3xl font-bold">Contact us</h1><form onSubmit={submit} className="mt-6 space-y-3"><input name="name" required className="w-full rounded border p-3" placeholder="Name" /><input name="email" type="email" required className="w-full rounded border p-3" placeholder="Email" /><input name="phone" className="w-full rounded border p-3" placeholder="Phone" /><input name="subject" required className="w-full rounded border p-3" placeholder="Subject" /><textarea name="message" required minLength={10} className="w-full rounded border p-3" placeholder="Message" /><button className="rounded bg-black px-4 py-3 text-white">Send message</button></form>{message && <p className="mt-4">{message}</p>}</main>;
}

"use client";

import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    void fetch(`${baseUrl}/api/v1/account/profile`, { credentials: "include" })
      .then((response) => response.json())
      .then((result: { data?: { name?: string; phone?: string } }) => {
        setName(result.data?.name ?? "");
        setPhone(result.data?.phone ?? "");
      });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/v1/account/profile`, { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone: phone || undefined }) });
    setMessage(response.ok ? "Profile saved." : "Could not save profile.");
  }

  return <main className="mx-auto max-w-xl px-4 py-10"><h1 className="text-2xl font-semibold">Profile</h1><form onSubmit={submit} className="mt-6 space-y-3"><input className="w-full rounded border p-3" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" /><input className="w-full rounded border p-3" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01XXXXXXXXX" /><button className="rounded bg-black px-4 py-3 text-white">Save profile</button></form>{message && <p className="mt-3">{message}</p>}</main>;
}

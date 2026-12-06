"use client";

import { useEffect, useState } from "react";

type Address = { id: string; name: string; phone: string; division: string; district: string; upazila: string; addressLine: string; isDefault: boolean };

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", division: "", district: "", upazila: "", addressLine: "", isDefault: false });

  async function load() {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const response = await fetch(`${baseUrl}/api/v1/account/addresses`, { credentials: "include" });
    const result = await response.json() as { data: Address[] };
    setAddresses(result.data ?? []);
  }

  useEffect(() => { Promise.resolve().then(() => load()); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    await fetch(`${baseUrl}/api/v1/account/addresses`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this address?")) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    await fetch(`${baseUrl}/api/v1/account/addresses/${id}`, { method: "DELETE", credentials: "include" });
    await load();
  }

  return <main className="mx-auto max-w-4xl px-4 py-10"><h1 className="text-2xl font-semibold">Saved addresses</h1><form onSubmit={submit} className="mt-6 grid gap-3 sm:grid-cols-2"><input className="rounded border p-3" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Name" /><input className="rounded border p-3" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone" /><input className="rounded border p-3" required value={form.division} onChange={(event) => setForm({ ...form, division: event.target.value })} placeholder="Division" /><input className="rounded border p-3" required value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} placeholder="District" /><input className="rounded border p-3" required value={form.upazila} onChange={(event) => setForm({ ...form, upazila: event.target.value })} placeholder="Upazila" /><input className="rounded border p-3" required value={form.addressLine} onChange={(event) => setForm({ ...form, addressLine: event.target.value })} placeholder="Address" /><label className="sm:col-span-2"><input type="checkbox" checked={form.isDefault} onChange={(event) => setForm({ ...form, isDefault: event.target.checked })} /> Default address</label><button className="rounded bg-black px-4 py-3 text-white sm:col-span-2">Save address</button></form><div className="mt-8 space-y-3">{addresses.map((address) => <article key={address.id} className="flex justify-between rounded border p-4"><div><strong>{address.name}</strong><p>{address.addressLine}, {address.upazila}, {address.district}</p></div><button className="text-red-600" onClick={() => void remove(address.id)}>Delete</button></article>)}</div></main>;
}

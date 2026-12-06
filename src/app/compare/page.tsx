"use client";

import { useCompareStore } from "@/store/compare-store";

export default function ComparePage() {
  const items = useCompareStore((state) => state.items);
  const toggle = useCompareStore((state) => state.toggle);
  return <main className="mx-auto max-w-5xl px-4 py-10"><h1 className="text-3xl font-bold">Compare products</h1>{items.length === 0 ? <p className="mt-4 text-zinc-600">Select up to four products to compare.</p> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => <article key={item.id} className="rounded border p-4"><h2 className="font-semibold">{item.name}</h2><p className="mt-2 text-orange-600">৳{item.price.toLocaleString("en-BD")}</p><button className="mt-3 text-sm text-red-600" onClick={() => toggle(item)}>Remove</button></article>)}</div>}</main>;
}

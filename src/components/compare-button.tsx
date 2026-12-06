"use client";

import { useCompareStore } from "@/store/compare-store";

export function CompareButton({ product }: { product: { id: string; name: string; slug: string; basePrice: string; salePrice: string | null } }) {
  const toggle = useCompareStore((state) => state.toggle);
  const selected = useCompareStore((state) => state.items.some((item) => item.id === product.id));
  return <button onClick={() => toggle({ id: product.id, name: product.name, slug: product.slug, price: Number(product.salePrice ?? product.basePrice) })} className="mt-2 w-full rounded border px-6 py-3">{selected ? "Remove from compare" : "Compare"}</button>;
}

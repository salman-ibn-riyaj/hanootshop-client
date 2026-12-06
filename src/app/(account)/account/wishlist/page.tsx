"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Product = { id: string; name: string; slug: string; basePrice: string; salePrice: string | null; image?: { url: string; alt?: string | null } | null };
const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export default function AccountWishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${apiBase}/api/v1/account/wishlist`, { credentials: "include" });
      const result = await response.json() as { data?: Product[]; message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not load wishlist");
      setProducts(result.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load wishlist");
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function remove(productId: string) {
    try {
      const response = await fetch(`${apiBase}/api/v1/wishlist/${productId}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error("Could not remove item from wishlist");
      setProducts((current) => current.filter((product) => product.id !== productId));
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not update wishlist");
    }
  }

  return <main className="mx-auto max-w-5xl space-y-5 px-4 py-10">
    <h1 className="text-2xl font-semibold">My wishlist</h1>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => <article key={product.id} className="overflow-hidden rounded-xl border border-border bg-card">
        <Link href={`/product/${product.slug}`} className="block">
          <div className="relative aspect-square bg-muted">{product.image?.url && <Image src={product.image.url} alt={product.image.alt ?? product.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />}</div>
          <div className="p-3"><h2 className="font-medium">{product.name}</h2><p className="mt-1 text-sm">৳{Number(product.salePrice ?? product.basePrice).toLocaleString("en-BD")}</p></div>
        </Link>
        <button type="button" className="m-3 mt-0 rounded-md border border-border px-3 py-2 text-sm hover:bg-accent" onClick={() => void remove(product.id)}>Remove</button>
      </article>)}
      {!products.length && !error && <p className="text-sm text-muted-foreground">Your wishlist is empty.</p>}
    </div>
  </main>;
}

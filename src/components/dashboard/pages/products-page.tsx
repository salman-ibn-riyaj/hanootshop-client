"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  salePrice: string | null;
  sku: string | null;
  status: string;
  images?: Array<{ url: string; alt: string | null }>;
  variants?: Array<{ stock: number }>;
};

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export default function ProductsAdminPage() {
  const pathname = usePathname();
  const root = pathname.startsWith("/dashboard/superadmin") ? "/dashboard/superadmin/products" : "/dashboard/admin/products";
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/products${search ? `?search=${encodeURIComponent(search)}` : ""}`, { credentials: "include" });
      const result = await response.json() as { data?: Product[]; message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not load products");
      setProducts(result.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load products");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function remove(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? Products in past orders will be archived instead.`)) return;
    setDeletingId(product.id);
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/products/${product.id}`, { method: "DELETE", credentials: "include" });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not delete product");
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete product");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-foreground sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-muted-foreground">Catalog and inventory</p><h1 className="text-2xl font-bold">Products</h1></div>
        <Link href={`${root}/new`} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Add new product</Link>
      </header>
      <label className="block max-w-md text-sm">Search products
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or slug" className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" />
      </label>
      {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-border text-muted-foreground"><tr><th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td className="p-5 text-muted-foreground" colSpan={6}>Loading products…</td></tr> : products.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-0">
                <td className="p-3"><div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded bg-muted">{product.images?.[0]?.url && <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} fill sizes="48px" className="object-cover" />}</div>
                  <div><p className="font-medium">{product.name}</p><p className="text-xs text-muted-foreground">/{product.slug}</p></div>
                </div></td>
                <td className="p-3">{product.sku ?? "—"}</td>
                <td className="p-3">৳{Number(product.salePrice ?? product.basePrice).toLocaleString("en-BD")}</td>
                <td className="p-3">{product.variants?.reduce((total, variant) => total + variant.stock, 0) ?? 0}</td>
                <td className="p-3 capitalize">{product.status}</td>
                <td className="p-3"><div className="flex gap-3">
                  <Link className="text-primary underline" href={`${root}/${product.id}/edit`}>Edit</Link>
                  <button type="button" className="text-destructive underline disabled:opacity-50" disabled={deletingId === product.id} onClick={() => void remove(product)}>{deletingId === product.id ? "Deleting…" : "Delete"}</button>
                </div></td>
              </tr>
            ))}
            {!loading && products.length === 0 && <tr><td className="p-5 text-muted-foreground" colSpan={6}>No products found.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}

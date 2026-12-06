"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

type Product = { id: string; name: string; slug: string; basePrice: string; salePrice: string | null; status: string; stock?: number; variants?: Array<{ stock: number }>; images?: Array<{ url: string; alt: string | null }> };
type Collection = { id: string; name: string; slug: string; description: string | null; bannerImage: string | null; isFeatured: boolean; isActive: boolean; sortOrder: number; products: Product[] };
const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function read<T>(response: Response): Promise<T> {
  const result = await response.json() as { data?: T; message?: string };
  if (!response.ok || result.data === undefined) throw new Error(result.message ?? `Request failed (${response.status})`);
  return result.data;
}

export function CollectionDetailPage({ collectionId }: Readonly<{ collectionId: string }>) {
  const pathname = usePathname();
  const router = useRouter();
  const root = pathname.startsWith("/dashboard/superadmin") ? "/dashboard/superadmin" : "/dashboard/admin";
  const [collection, setCollection] = useState<Collection | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const availableProducts = useMemo(() => products.filter((product) =>
    !collection?.products.some((attached) => attached.id === product.id)
    && `${product.name} ${product.slug}`.toLowerCase().includes(search.toLowerCase()),
  ), [collection, products, search]);

  const load = useCallback(async () => {
    setError("");
    try {
      const [detail, allProducts] = await Promise.all([
        fetch(`${apiBase}/api/v1/admin/collections/${collectionId}`, { credentials: "include" }).then(read<Collection>),
        fetch(`${apiBase}/api/v1/admin/products`, { credentials: "include" }).then(read<Product[]>),
      ]);
      setCollection(detail);
      setProducts(allProducts);
      setName(detail.name);
      setSlug(detail.slug);
      setDescription(detail.description ?? "");
      setBannerImage(detail.bannerImage ?? "");
      setIsFeatured(detail.isFeatured);
      setIsActive(detail.isActive);
      setSortOrder(String(detail.sortOrder));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load collection");
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function saveCollection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/collections/${collectionId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description, bannerImage: bannerImage || undefined, isFeatured, isActive, sortOrder: Number(sortOrder) }),
      });
      await read(response);
      setNotice("Collection details saved.");
      await load();
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Collection could not be saved");
    } finally {
      setSaving(false);
    }
  }

  async function attachProducts() {
    if (!selected.length) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/collections/${collectionId}/products`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: selected }),
      });
      await read(response);
      setSelected([]);
      setPickerOpen(false);
      setNotice("Selected products added to this collection.");
      await load();
    } catch (attachError) {
      setError(attachError instanceof Error ? attachError.message : "Products could not be attached");
    }
  }

  async function detachProduct(product: Product) {
    if (!window.confirm(`Remove "${product.name}" from this collection? The product will not be deleted.`)) return;
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/collections/${collectionId}/products/${product.id}`, { method: "DELETE", credentials: "include" });
      await read(response);
      setNotice("Product removed from collection.");
      await load();
    } catch (detachError) {
      setError(detachError instanceof Error ? detachError.message : "Product could not be removed");
    }
  }

  if (loading) return <p className="p-8 text-muted-foreground">Loading collection…</p>;
  if (!collection) return <main className="p-6"><p role="alert" className="text-destructive">{error || "Collection not found"}</p></main>;

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-foreground sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-muted-foreground">Manage collection</p><h1 className="text-2xl font-bold">{collection.name}</h1></div>
        <Link href={`${root}/products/new?collection=${collectionId}`} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Add new product to this collection</Link>
      </header>
      {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}
      <form onSubmit={(event) => void saveCollection(event)} className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-2">
        <h2 className="text-lg font-semibold md:col-span-2">Collection information</h2>
        <label className="space-y-1 text-sm">Name<input required minLength={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="space-y-1 text-sm">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="w-full rounded-md border border-input bg-background px-3 py-2" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))} /></label>
        <label className="space-y-1 text-sm">Banner image URL<input type="url" className="w-full rounded-md border border-input bg-background px-3 py-2" value={bannerImage} onChange={(event) => setBannerImage(event.target.value)} /></label>
        <label className="space-y-1 text-sm">Sort order<input type="number" step="1" className="w-full rounded-md border border-input bg-background px-3 py-2" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} /></label>
        <label className="space-y-1 text-sm md:col-span-2">Description<textarea rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2" value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />Active on storefront</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isFeatured} onChange={(event) => setIsFeatured(event.target.checked)} />Featured collection</label>
        <div className="md:col-span-2"><button disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save collection"}</button></div>
      </form>

      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Products in this collection</h2><span className="text-sm text-muted-foreground">{collection.products.length} products</span></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground"><tr><th className="p-3">Product</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead>
            <tbody>{collection.products.map((product) => <tr key={product.id} className="border-b border-border last:border-0">
              <td className="p-3"><div className="flex items-center gap-3"><div className="relative h-12 w-12 overflow-hidden rounded bg-muted">{product.images?.[0]?.url && <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} fill sizes="48px" className="object-cover" />}</div><div><p className="font-medium">{product.name}</p><p className="text-xs text-muted-foreground">/{product.slug}</p></div></div></td>
              <td className="p-3">৳{Number(product.salePrice ?? product.basePrice).toLocaleString("en-BD")}</td>
              <td className="p-3">{product.stock ?? product.variants?.reduce((total, variant) => total + variant.stock, 0) ?? 0}</td>
              <td className="p-3 capitalize">{product.status}</td>
              <td className="p-3"><button type="button" className="text-destructive underline" onClick={() => void detachProduct(product)}>Remove link</button></td>
            </tr>)}
            {!collection.products.length && <tr><td className="p-4 text-muted-foreground" colSpan={5}>No products are linked to this collection yet.</td></tr>}</tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Add existing products</h2>
        <button type="button" onClick={() => setPickerOpen(true)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-accent">Search and select products</button>
        {!!selected.length && <p className="text-sm text-muted-foreground">{selected.length} product(s) selected</p>}
        {pickerOpen && <div role="dialog" aria-modal="true" aria-labelledby="product-picker-title" className="fixed inset-0 z-50 grid place-items-center bg-foreground/50 p-4">
          <div className="w-full max-w-2xl space-y-4 rounded-xl border border-border bg-background p-5 text-foreground shadow-xl">
            <div className="flex items-center justify-between gap-3"><h3 id="product-picker-title" className="text-lg font-semibold">Choose existing products</h3><button type="button" onClick={() => setPickerOpen(false)} className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent">Close</button></div>
            <label className="block text-sm">Search products<input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" placeholder="Product name or slug" /></label>
            <div className="grid max-h-64 gap-2 overflow-auto rounded-md border border-border p-3 sm:grid-cols-2">
              {availableProducts.map((product) => <label key={product.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={selected.includes(product.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, product.id] : current.filter((id) => id !== product.id))} />
                {product.name} <span className="text-muted-foreground">({product.slug})</span>
              </label>)}
              {!availableProducts.length && <p className="text-sm text-muted-foreground">No unattached products match.</p>}
            </div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setPickerOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent">Cancel</button><button type="button" disabled={!selected.length} onClick={() => void attachProducts()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">Add selected ({selected.length})</button></div>
          </div>
        </div>}
      </section>
    </main>
  );
}

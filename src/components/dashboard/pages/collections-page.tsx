"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Collection = { id: string; name: string; slug: string; isActive: boolean };
const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export default function CollectionsAdminPage() {
  const pathname = usePathname();
  const dashboardRoot = pathname.startsWith("/dashboard/superadmin") ? "/dashboard/superadmin" : "/dashboard/admin";
  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/collections`, { credentials: "include" });
      const result = await response.json() as { data?: Collection[]; message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not load collections");
      setCollections(result.data ?? []);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load collections");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const response = await fetch(`${apiBase}/api/v1/admin/collections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, slug, isActive: true, isFeatured: false }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not create collection");
      setName("");
      await load();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create collection");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(collection: Collection) {
    if (!window.confirm(`Delete collection "${collection.name}"?`)) return;
    setDeletingId(collection.id);
    setError("");
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/collections/${collection.id}`, { method: "DELETE", credentials: "include" });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message ?? "Could not delete collection");
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete collection");
    } finally {
      setDeletingId("");
    }
  }

  const previewSlug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Merchandising and curation</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Collections</h1></div>
          {!loading && <span className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold">{collections.length} collections</span>}
        </header>
        {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-base font-bold">Create new collection</h2>
          <p className="mt-1 text-sm text-muted-foreground">Group curated items for seasonal edits and storefront pages.</p>
          <form onSubmit={(event) => void create(event)} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="collection-name">Collection name</label>
            <input id="collection-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Collection name" required minLength={2} className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm" />
            <button type="submit" disabled={submitting} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{submitting ? "Creating…" : "Create collection"}</button>
          </form>
          {previewSlug && <p className="mt-3 text-xs text-muted-foreground">Generated slug: <code>/collection/{previewSlug}</code></p>}
        </section>

        <section aria-label="Collections" className="space-y-3">
          <h2 className="text-base font-bold">All collections</h2>
          {loading ? <p className="text-sm text-muted-foreground">Loading collections…</p> : collections.map((collection) => <article key={collection.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="min-w-0"><h3 className="truncate font-semibold">{collection.name}</h3><p className="truncate text-xs text-muted-foreground">/collection/{collection.slug} · {collection.isActive ? "Active" : "Inactive"}</p></div>
            <div className="flex items-center gap-2">
              <Link href={`${dashboardRoot}/collections/${collection.id}`} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent">Manage</Link>
              <button type="button" disabled={deletingId === collection.id} onClick={() => void remove(collection)} className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50">{deletingId === collection.id ? "Deleting…" : "Delete"}</button>
            </div>
          </article>)}
          {!loading && collections.length === 0 && <p className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">No collections created yet.</p>}
        </section>
      </div>
    </main>
  );
}

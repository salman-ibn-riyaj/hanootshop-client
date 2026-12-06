"use client";

import { useEffect, useState } from "react";

type Collection = { id: string; name: string; slug: string; isActive: boolean };

export default function CollectionsAdminPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/collections`
      );
      const result = (await response.json()) as { data: Collection[] };
      setCollections(result.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/collections`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name,
            slug,
            isActive: true,
            isFeatured: false,
          }),
        }
      );
      setName("");
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this collection?")) return;
    setDeletingId(id);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/collections/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      await load();
    } finally {
      setDeletingId(null);
    }
  }

  const previewSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Merchandising &amp; Curation
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Collections
            </h1>
          </div>

          {!loading && (
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {collections.length.toLocaleString("en-BD")}{" "}
              {collections.length === 1 ? "Collection" : "Collections"}
            </span>
          )}
        </header>

        {/* CREATE COLLECTION CARD */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mb-4">
            <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Create New Collection
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Group curated items together for seasonal edits and promotional landing pages
            </p>
          </div>

          <form onSubmit={create} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Collection name (e.g., Summer Essentials)"
                required
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Creating...
                </>
              ) : (
                <>
                  Create Collection
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>

          {previewSlug && (
            <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Generated slug:</span>
              <code className="rounded-md border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 font-mono text-[11px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-amber-300">
                /collection/{previewSlug}
              </code>
            </p>
          )}
        </section>

        {/* COLLECTIONS LIST */}
        <section aria-label="Active collections">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Active Collections
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="space-y-2">
                    <div className="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-28 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
                  </div>
                  <div className="h-8 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : collections.length > 0 ? (
            <div className="space-y-3">
              {collections.map((collection) => {
                const isDeleting = deletingId === collection.id;
                return (
                  <article
                    key={collection.id}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-sm font-bold text-zinc-800 transition-colors duration-200 group-hover:bg-zinc-950 group-hover:text-amber-400 dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-amber-400 dark:group-hover:text-zinc-950">
                        {collection.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {collection.name}
                        </h3>
                        <p className="truncate font-mono text-xs text-zinc-400 dark:text-zinc-500">
                          /collection/{collection.slug}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void remove(collection.id)}
                      disabled={isDeleting}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/20 disabled:opacity-60 dark:border-red-400/20 dark:bg-red-500/15 dark:text-red-300"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No collections created yet.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Use the form above to build your first collection.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
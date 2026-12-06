"use client";

import { useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  status: string;
};

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("100");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const response = await fetch(`${baseUrl}/api/v1/products?limit=48`);
      const result = (await response.json()) as { data: Product[] };
      setProducts(result.data ?? []);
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

      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      await fetch(`${baseUrl}/api/v1/admin/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          slug,
          basePrice: Number(price) || 0,
          status: "active",
          isFeatured: false,
          isNew: true,
          tags: [],
        }),
      });
      setName("");
      setPrice("100");
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete or archive this product?")) return;
    setDeletingId(id);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      await fetch(`${baseUrl}/api/v1/admin/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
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
      <div className="mx-auto max-w-6xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Catalog &amp; Inventory
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Products Management
            </h1>
          </div>

          {!loading && (
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-700 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {products.length.toLocaleString("en-BD")}{" "}
              {products.length === 1 ? "Product" : "Products"} listed
            </span>
          )}
        </header>

        {/* CREATE PRODUCT FORM CARD */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mb-5">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Add New Product
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Publish flagship items directly to your live storefront catalog
            </p>
          </div>

          <form onSubmit={create} className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label
                htmlFor="product-name"
                className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Product Name
              </label>
              <input
                id="product-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g., Minimalist Leather Watch"
                required
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              />
            </div>

            <div className="w-full sm:w-36">
              <label
                htmlFor="product-price"
                className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                Base Price (৳)
              </label>
              <input
                id="product-price"
                type="number"
                min="1"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm font-semibold tabular-nums text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              />
            </div>

            <div className="flex items-end pt-5 sm:pt-0">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Product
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
            </div>
          </form>

          {previewSlug && (
            <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Generated slug:</span>
              <code className="rounded-md border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 font-mono text-[11px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-amber-300">
                /product/{previewSlug}
              </code>
            </p>
          )}
        </section>

        {/* PRODUCTS LIST */}
        <section aria-label="Store products catalog">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Catalog Items
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="space-y-2">
                    <div className="h-4 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
                  </div>
                  <div className="h-8 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="space-y-3">
              {products.map((product) => {
                const isDeleting = deletingId === product.id;
                return (
                  <article
                    key={product.id}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4.5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/60"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-sm font-bold text-zinc-800 transition-colors duration-200 group-hover:bg-zinc-950 group-hover:text-amber-400 dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-amber-400 dark:group-hover:text-zinc-950">
                        {product.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {product.name}
                          </h3>
                          <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                            {product.status}
                          </span>
                        </div>
                        <p className="truncate font-mono text-xs text-zinc-400 dark:text-zinc-500">
                          /product/{product.slug} · Base Price: ৳{product.basePrice}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void remove(product.id)}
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
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No products found in the catalog.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Use the form above to add your first product.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
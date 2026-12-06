import { apiGet } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import Link from "next/link";

type Category = { id: string; name: string; slug: string };
type Collection = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  salePrice: string | null;
};

export default async function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const [categoriesRes, collectionsRes, productsRes] = await Promise.all([
    apiGet<Category[]>("/api/v1/categories"),
    apiGet<Collection[]>("/api/v1/collections"),
    apiGet<Product[]>("/api/v1/products?limit=12"),
  ]);

  const categories = categoriesRes?.data ?? [];
  const collections = collectionsRes?.data ?? [];
  const products = productsRes?.data ?? [];

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 selection:bg-amber-500/20 selection:text-amber-900 dark:selection:text-amber-300">
      {notice === "staff-dashboard" && (
        <div role="status" className="mx-auto mt-4 max-w-7xl rounded-xl border border-border bg-card p-4 text-sm text-card-foreground">
          This area is for store staff. You’re signed in as a customer; visit <Link href="/account" className="font-semibold underline">My Account</Link> instead.
        </div>
      )}
      {/* HERO SECTION: Deep Obsidian & Warm Amber Luxury Palette */}
      <section className="relative overflow-hidden bg-zinc-950 text-white border-b border-zinc-800/60">
        {/* Subtle Ambient Glow & Architectural Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/4 h-[350px] w-[350px] rounded-full bg-orange-600/10 blur-[100px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            {/* Eyebrow Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-amber-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              NATIONWIDE EXPRESS DELIVERY ACROSS BANGLADESH
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:leading-[1.1]">
              Curated luxury.{" "}
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
                Delivered to your doorstep.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Explore an elevated selection of contemporary fashion, precision
              timepieces, flagship electronics, and everyday essentials—sourced
              for authenticity and built to last.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="#featured-products"
                className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-white/5 transition-all duration-200 hover:bg-amber-400 hover:text-zinc-950 active:scale-[0.98]"
              >
                Shop New Arrivals
                <svg
                  className="ml-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </Link>

              <Link
                href="#collections"
                className="inline-flex items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/60 px-7 py-3.5 text-sm font-medium text-zinc-200 backdrop-blur-sm transition-all duration-200 hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
              >
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITION BAR */}
      <section className="border-b border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-zinc-100 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-8 dark:divide-zinc-800">
          {[
            {
              title: "100% Authentic",
              desc: "Verified quality & genuine brands",
            },
            {
              title: "Nationwide Delivery",
              desc: "Fast shipping across all 64 districts",
            },
            {
              title: "Cash on Delivery",
              desc: "Inspect & pay securely at your door",
            },
            {
              title: "7-Day Easy Returns",
              desc: "Hassle-free exchange guarantee",
            },
          ].map((perk) => (
            <div key={perk.title} className="px-4 py-5 lg:px-6">
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                {perk.title}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {perk.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                Departments
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Shop by Category
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group relative flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-zinc-900 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-amber-400 dark:hover:bg-zinc-900"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-sm font-bold text-zinc-700 transition-colors duration-300 group-hover:bg-zinc-950 group-hover:text-amber-400 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-amber-400 dark:group-hover:text-zinc-950">
                  {category.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-zinc-800 transition-colors group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CURATED COLLECTIONS SECTION */}
      {collections.length > 0 && (
        <section
          id="collections"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                Editor&apos;s Picks
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                Curated Collections
              </h2>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection, index) => {
              const isFeatured = index === 0;
              return (
                <Link
                  key={collection.id}
                  href={`/collection/${collection.slug}`}
                  className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    isFeatured
                      ? "border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 text-white dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-950"
                      : "border-zinc-200/90 bg-white text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-white dark:hover:border-zinc-700"
                  }`}
                >
                  {/* Decorative corner accent */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full transition-transform duration-500 group-hover:scale-125 ${
                      isFeatured ? "bg-amber-500/15 blur-xl" : "bg-zinc-100 dark:bg-zinc-800/40"
                    }`}
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold uppercase tracking-widest ${
                        isFeatured ? "text-amber-400" : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    >
                      Collection 0{index + 1}
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                        isFeatured
                          ? "border-white/15 bg-white/5 text-white group-hover:bg-amber-400 group-hover:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 group-hover:border-zinc-900 group-hover:bg-zinc-900 group-hover:text-white dark:group-hover:border-amber-400 dark:group-hover:bg-amber-400 dark:group-hover:text-zinc-950"
                      }`}
                    >
                      <svg
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </span>
                  </div>

                  <div className="relative z-10 mt-8">
                    <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {collection.name}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm font-medium ${
                        isFeatured
                          ? "text-zinc-300 group-hover:text-amber-300"
                          : "text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
                      }`}
                    >
                      Discover the edit &rarr;
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* FEATURED PRODUCTS SECTION */}
      <section
        id="featured-products"
        className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Trending Now
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
              Featured Products
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center text-sm font-semibold text-zinc-900 transition-colors hover:text-amber-700 dark:text-zinc-100 dark:hover:text-amber-400"
          >
            View All Products
            <svg
              className="ml-1.5 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              New arrivals are being curated. Check back shortly.
            </p>
          </div>
        )}
      </section>
      
    </main>
  );
}
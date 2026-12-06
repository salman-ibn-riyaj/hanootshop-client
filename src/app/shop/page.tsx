import { apiGet } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
type Product = { id: string; name: string; slug: string; basePrice: string; salePrice: string | null };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["category", "brand", "search", "sort", "page"] as const) {
    const value = params[key];
    if (typeof value === "string") query.set(key, value);
  }
  const products = await apiGet<Product[]>(`/api/v1/products?${query.toString()}`);
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold">Shop</h1>
      <form className="mt-6 grid gap-3 sm:grid-cols-4">
        <input name="search" defaultValue={typeof params.search === "string" ? params.search : ""} className="rounded border p-3" placeholder="Search products" />
        <select name="sort" defaultValue={typeof params.sort === "string" ? params.sort : "newest"} className="rounded border p-3">
          <option value="newest">Newest</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option><option value="popular">Popular</option>
        </select>
        <button className="rounded bg-black px-4 py-3 text-white">Apply</button>
      </form>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.data.map((product) => <ProductCard key={product.id} {...product} />)}
      </div>
    </main>
  );
}

import { apiGet } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
type Product = { id: string; name: string; slug: string; basePrice: string; salePrice: string | null };
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = await apiGet<Product[]>(`/api/v1/products?category=${encodeURIComponent(slug)}&limit=48`);
  return <main className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-3xl font-bold capitalize">{slug.replaceAll("-", " ")}</h1><div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{products.data.map((product) => <ProductCard key={product.id} {...product} />)}</div></main>;
}

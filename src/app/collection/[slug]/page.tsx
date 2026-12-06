import { apiGet } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
type Product = { id: string; name: string; slug: string; basePrice: string; salePrice: string | null };
type Collection = { name: string; description: string | null; products: Product[] };
export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await apiGet<Collection>(`/api/v1/collections/${encodeURIComponent(slug)}`);
  return <main className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-3xl font-bold">{result.data.name}</h1>{result.data.description && <p className="mt-3 text-zinc-600">{result.data.description}</p>}<div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{result.data.products.map((product) => <ProductCard key={product.id} {...product} />)}</div></main>;
}

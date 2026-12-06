import Image from "next/image";
import Link from "next/link";

type ProductCardProps = {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  salePrice: string | null;
};

export function ProductCard({ name, slug, basePrice, salePrice }: ProductCardProps) {
  const price = salePrice ?? basePrice;
  return (
    <article className="overflow-hidden rounded-lg border bg-white">
      <Link href={`/product/${slug}`}>
        <div className="relative aspect-square bg-zinc-100">
          <Image src={`https://placehold.co/600x600/f4f4f5/18181b?text=${encodeURIComponent(name)}`} alt={name} fill sizes="(max-width: 640px) 50vw, 25vw" />
        </div>
        <div className="p-3">
          <h3 className="line-clamp-2 min-h-10 font-medium">{name}</h3>
          <p className="mt-2 font-semibold text-orange-600">৳{Number(price).toLocaleString("en-BD")}</p>
        </div>
      </Link>
    </article>
  );
}

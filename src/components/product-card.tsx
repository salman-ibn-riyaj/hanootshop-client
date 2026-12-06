import Image from "next/image";
import Link from "next/link";
import { ProductCardActions } from "@/components/product-card-actions";

type ProductCardProps = {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  salePrice: string | null;
  image?: { url: string; alt?: string | null } | null;
  images?: Array<{ url: string; alt?: string | null }>;
  variants?: Array<{ id: string; sku: string; size: string | null; color: string | null; storage?: string | null; stock: number; priceOverride: string | null; isDefault?: boolean }>;
  allowBackorder?: boolean;
};

export function ProductCard({ id, name, slug, basePrice, salePrice, image, images, variants, allowBackorder }: ProductCardProps) {
  const price = salePrice ?? basePrice;
  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
      <Link href={`/product/${slug}`}>
        <div className="relative aspect-square bg-muted">
          <Image src={image?.url ?? images?.[0]?.url ?? `https://placehold.co/600x600/f4f4f5/18181b?text=${encodeURIComponent(name)}`} alt={image?.alt ?? images?.[0]?.alt ?? name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
        </div>
        <div className="p-3">
          <h3 className="line-clamp-2 min-h-10 font-medium">{name}</h3>
          <p className="mt-2 font-semibold">৳{Number(price).toLocaleString("en-BD")}</p>
        </div>
      </Link>
      <ProductCardActions productId={id} name={name} price={price} variants={variants} allowBackorder={allowBackorder} />
    </article>
  );
}

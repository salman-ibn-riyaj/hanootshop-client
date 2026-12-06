import Image from "next/image";
import { apiGet } from "@/lib/api";
import { ProductCardActions } from "@/components/product-card-actions";
import { CompareButton } from "@/components/compare-button";
import { RecentlyViewed } from "@/components/recently-viewed";
import { ReviewForm } from "@/components/review-form";
import { ProductReviews } from "@/components/product-reviews";

type Variant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  stock: number;
  priceOverride: string | null;
  storage?: string | null;
  isDefault?: boolean;
};

type ImageRecord = {
  id: string;
  url: string;
  alt: string | null;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  basePrice: string;
  salePrice: string | null;
  images: ImageRecord[];
  variants: Variant[];
  allowBackorder: boolean;
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await apiGet<Product>(
    `/api/v1/products/${encodeURIComponent(slug)}`
  );
  const product = result.data;
  const price = product.salePrice ?? product.basePrice;
  const hasSale =
    product.salePrice != null &&
    Number(product.salePrice) < Number(product.basePrice);
  const primaryImage = product.images[0];

  return (
    <main className="min-h-screen bg-background p-4 text-foreground transition-colors duration-300 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <RecentlyViewed slug={product.slug} />

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description: product.description,
              offers: {
                "@type": "Offer",
                priceCurrency: "BDT",
                price: String(price),
                availability: product.allowBackorder || product.variants.some((variant) => variant.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              },
            }),
          }}
        />

        {/* PRODUCT GRID */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
            <Image
              src={
                primaryImage?.url ??
                `https://placehold.co/800x800/f4f4f5/18181b?text=${encodeURIComponent(product.name)}`
              }
              alt={primaryImage?.alt ?? product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {hasSale && (
              <span className="absolute left-4 top-4 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                Sale
              </span>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Product
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <p className="text-2xl font-bold tabular-nums text-foreground">
                ৳{Number(price).toLocaleString("en-BD")}
              </p>
              {hasSale && (
                <p className="text-base tabular-nums text-zinc-400 line-through dark:text-zinc-500">
                  ৳{Number(product.basePrice).toLocaleString("en-BD")}
                </p>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Available variants
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <span
                      key={variant.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-card-foreground shadow-sm"
                    >
                      <span>
                        {variant.color ?? variant.size ?? variant.storage ?? variant.sku}
                      </span>
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                        {variant.stock} left
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 space-y-3">
              <ProductCardActions
                productId={product.id}
                name={product.name}
                price={price}
                variants={product.variants}
                allowBackorder={product.allowBackorder}
              />
              <div className="flex flex-wrap gap-2">
                <CompareButton
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    basePrice: product.basePrice,
                    salePrice: product.salePrice,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <section className="space-y-6 border-t border-border pt-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Customer Feedback
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">
              Reviews
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="border-b border-border bg-muted px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <strong className="text-sm font-bold tracking-tight text-foreground">
                    Write a review
                  </strong>
                </div>
              </div>
              <div className="p-5">
                <ReviewForm productId={product.id} />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="border-b border-border bg-muted px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <strong className="text-sm font-bold tracking-tight text-foreground">
                    Customer reviews
                  </strong>
                </div>
              </div>
              <div className="p-5">
                <ProductReviews productId={product.id} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
import Image from "next/image";
import { apiGet } from "@/lib/api";
import { AddToCart } from "@/components/add-to-cart";
import { WishlistButton } from "@/components/wishlist-button";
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
  const primaryVariant = product.variants[0];
  const primaryImage = product.images[0];

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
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
                availability: "https://schema.org/InStock",
              },
            }),
          }}
        />

        {/* PRODUCT GRID */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900">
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
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <p className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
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
              <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {product.description}
              </p>
            )}

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  Available variants
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <span
                      key={variant.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      <span>
                        {variant.color ?? variant.size ?? variant.sku}
                      </span>
                      <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        {variant.stock} left
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 space-y-3">
              {primaryVariant && (
                <AddToCart
                  variantId={primaryVariant.id}
                  productId={product.id}
                  name={product.name}
                  price={Number(
                    primaryVariant.priceOverride ??
                      product.salePrice ??
                      product.basePrice
                  )}
                />
              )}

              <div className="flex flex-wrap gap-2">
                <WishlistButton productId={product.id} />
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
        <section className="space-y-6 border-t border-zinc-200/80 pt-10 dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Customer Feedback
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Reviews
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
                    Write a review
                  </strong>
                </div>
              </div>
              <div className="p-5">
                <ReviewForm productId={product.id} />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <strong className="text-sm font-bold tracking-tight text-zinc-900 dark:text-amber-300">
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
"use client";

import { useState } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { WishlistButton } from "@/components/wishlist-button";

type Variant = { id: string; sku: string; size: string | null; color: string | null; storage?: string | null; stock: number; priceOverride: string | null; isDefault?: boolean };

export function ProductCardActions({ productId, name, price, variants, allowBackorder = false }: Readonly<{
  productId: string;
  name: string;
  price: string;
  variants?: Variant[];
  allowBackorder?: boolean;
}>) {
  const availableVariants = variants ?? [];
  const [variantId, setVariantId] = useState(availableVariants.find((variant) => variant.isDefault)?.id ?? availableVariants[0]?.id ?? "");
  const selected = availableVariants.find((variant) => variant.id === variantId);
  const label = (variant: Variant) => [variant.size, variant.color, variant.storage].filter(Boolean).join(" / ") || variant.sku;

  return <div className="space-y-2 px-3 pb-3">
    {availableVariants.length > 1 && <label className="block text-xs text-muted-foreground">
      Choose option
      <select value={variantId} onChange={(event) => setVariantId(event.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground">
        {availableVariants.map((variant) => <option key={variant.id} value={variant.id}>{label(variant)}{variant.stock < 1 && !allowBackorder ? " — out of stock" : ""}</option>)}
      </select>
    </label>}
    {selected
      ? <AddToCart key={selected.id} variantId={selected.id} productId={productId} name={name} price={Number(selected.priceOverride ?? price)} stock={selected.stock} allowBackorder={allowBackorder} />
      : <button disabled className="w-full rounded-lg bg-muted px-4 py-2.5 text-sm font-semibold text-muted-foreground">Out of stock</button>}
    <WishlistButton productId={productId} className="w-full rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-accent" />
  </div>;
}

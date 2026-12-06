"use client";

import { useCartStore } from "@/store/cart-store";

type Props = {
  variantId: string;
  productId: string;
  name: string;
  price: number;
};

export function AddToCart({ variantId, productId, name, price }: Props) {
  const add = useCartStore((state) => state.add);
  return (
    <button
      className="mt-8 w-full rounded bg-orange-600 px-6 py-4 font-semibold text-white"
      onClick={() => {
        add({ variantId, productId, name, price, quantity: 1 });
        void fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/cart/items`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId, quantity: 1 }) }).catch(() => undefined);
      }}
    >
      Add to cart
    </button>
  );
}

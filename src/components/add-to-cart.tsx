"use client";

import { useCartStore } from "@/store/cart-store";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type Props = {
  variantId: string;
  productId: string;
  name: string;
  price: number;
  stock?: number;
  allowBackorder?: boolean;
};

export function AddToCart({ variantId, productId, name, price, stock = 0, allowBackorder = false }: Props) {
  const add = useCartStore((state) => state.add);
  const { data: session } = authClient.useSession();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const available = allowBackorder ? 99 : Math.min(stock, 99);
  return (
    <div className="space-y-2">
      {(stock > 0 || allowBackorder) && <label className="flex items-center gap-2 text-sm text-foreground">
        Quantity
        <input aria-label="Quantity" type="number" min={1} max={Math.max(1, available)} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(available || 1, Number(event.target.value) || 1)))} className="w-20 rounded-md border border-input bg-background px-2 py-1.5" />
      </label>}
      <button
        disabled={!allowBackorder && stock < 1}
        className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => {
          setMessage("");
          if (!allowBackorder && stock < 1) return;
          const requestedQuantity = allowBackorder ? quantity : Math.min(quantity, stock);
          add({ variantId, productId, name, price, quantity: requestedQuantity });
          if (session) {
            void fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api/v1/cart/items`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ variantId, quantity: requestedQuantity }),
            }).then(async (response) => {
              if (!response.ok) {
                const result = await response.json() as { message?: string };
                setMessage(result.message ?? "The cart could not be updated on the server.");
              }
            }).catch(() => setMessage("The item is saved locally, but the server cart could not be updated."));
          }
        }}
      >
        {!allowBackorder && stock < 1 ? "Out of stock" : "Add to cart"}
      </button>
      {message && <p role="status" className="text-xs text-destructive">{message}</p>}
    </div>
  );
}

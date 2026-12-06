"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart-store";

export function CartBadge() {
  const count = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  return <Link href="/cart">Cart ({count})</Link>;
}

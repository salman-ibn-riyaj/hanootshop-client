import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) => set((state) => {
        const existing = state.items.find((row) => row.variantId === item.variantId);
        return {
          items: existing
            ? state.items.map((row) => row.variantId === item.variantId ? { ...row, quantity: row.quantity + item.quantity } : row)
            : [...state.items, item],
        };
      }),
      setQuantity: (variantId, quantity) => set((state) => ({
        items: quantity <= 0
          ? state.items.filter((row) => row.variantId !== variantId)
          : state.items.map((row) => row.variantId === variantId ? { ...row, quantity } : row),
      })),
      remove: (variantId) => set((state) => ({ items: state.items.filter((row) => row.variantId !== variantId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "hanoot-guest-cart" },
  ),
);

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CompareItem = { id: string; name: string; slug: string; price: number };

export const useCompareStore = create<{ items: CompareItem[]; toggle: (item: CompareItem) => void }>()(
  persist(
    (set) => ({
      items: [],
      toggle: (item) => set((state) => state.items.some((row) => row.id === item.id)
        ? { items: state.items.filter((row) => row.id !== item.id) }
        : { items: state.items.length >= 4 ? state.items : [...state.items, item] }),
    }),
    { name: "hanoot-compare" },
  ),
);

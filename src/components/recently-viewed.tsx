"use client";

import { useEffect } from "react";

export function RecentlyViewed({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const key = "hanoot-recently-viewed";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as string[];
      const next = [slug, ...existing.filter((item) => item !== slug)].slice(0, 8);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Ignore unavailable localStorage.
    }
  }, [slug]);
  return null;
}

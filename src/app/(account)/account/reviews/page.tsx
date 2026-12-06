"use client";

import { useEffect, useState } from "react";

type Review = {
  id: string;
  productName: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  status: string;
  createdAt: string;
};

export default function AccountReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.resolve().then(async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) return setError("Account API is not configured.");
      const response = await fetch(`${baseUrl}/api/v1/account/reviews`, { credentials: "include" });
      const result = await response.json() as { data?: Review[]; message?: string };
      if (!response.ok) throw new Error(result.message ?? "Unable to load your reviews.");
      setReviews(result.data ?? []);
    }).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Unable to load your reviews."));
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-semibold">My reviews</h1>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 space-y-3">
        {reviews.map((review) => (
          <article key={review.id} className="rounded border p-4">
            <strong>{review.productName ?? "Product"} · {review.rating}/5</strong>
            {review.title && <p className="mt-1 font-medium">{review.title}</p>}
            {review.body && <p className="mt-1 text-sm">{review.body}</p>}
            <p className="mt-2 text-xs text-zinc-500">{review.status} · {new Date(review.createdAt).toLocaleDateString()}</p>
          </article>
        ))}
        {!reviews.length && !error && <p className="rounded border p-4 text-sm text-zinc-600">You have not submitted any reviews yet.</p>}
      </div>
    </main>
  );
}

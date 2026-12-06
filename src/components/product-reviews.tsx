"use client";

import { useEffect, useState } from "react";

type Review = { id: string; rating: number; title: string | null; body: string | null; createdAt: string };

export function ProductReviews({ productId }: Readonly<{ productId: string }>) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void Promise.resolve().then(async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) {
        setMessage("Review service is not configured.");
        return;
      }
      const response = await fetch(`${baseUrl}/api/v1/reviews?productId=${encodeURIComponent(productId)}`);
      const result = await response.json() as { data?: Review[] };
      if (response.ok) setReviews(result.data ?? []);
    }).catch(() => setMessage("Unable to load reviews."));
  }, [productId]);

  async function report(reviewId: string) {
    const reason = window.prompt("Why are you reporting this review?");
    if (!reason) return;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return setMessage("Review service is not configured.");
    const response = await fetch(`${baseUrl}/api/v1/reviews/${reviewId}/report`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const result = await response.json() as { message?: string };
    setMessage(response.ok ? "Report submitted for moderation." : result.message ?? "Unable to submit report.");
  }

  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">Customer reviews</h2>
      {message && <p role="status" className="mt-2 text-sm text-zinc-600">{message}</p>}
      <div className="mt-3 space-y-3">
        {reviews.map((review) => (
          <article key={review.id} className="rounded border p-4">
            <strong>{review.rating}/5 · {review.title ?? "Review"}</strong>
            {review.body && <p className="mt-2 text-sm">{review.body}</p>}
            <div className="mt-2 flex items-center justify-between gap-3 text-xs text-zinc-500">
              <span>{new Date(review.createdAt).toLocaleDateString()}</span>
              <button onClick={() => void report(review.id)} className="underline">Report</button>
            </div>
          </article>
        ))}
        {!reviews.length && <p className="text-sm text-zinc-600">No approved reviews yet.</p>}
      </div>
    </section>
  );
}

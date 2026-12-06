"use client";

import { useState } from "react";

export function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState("5");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, rating: Number(rating), title, body }) });
    setMessage(response.ok ? "Review submitted for approval." : "Please sign in and try again.");
  }
  return <form onSubmit={submit} className="mt-8 max-w-xl space-y-3"><h2 className="text-xl font-semibold">Write a review</h2><select value={rating} onChange={(event) => setRating(event.target.value)} className="rounded border p-3"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded border p-3" placeholder="Review title" /><textarea value={body} onChange={(event) => setBody(event.target.value)} className="w-full rounded border p-3" placeholder="Share your experience" /><button className="rounded bg-black px-4 py-3 text-white">Submit review</button>{message && <p className="text-sm">{message}</p>}</form>;
}

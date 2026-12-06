"use client";

import { useState } from "react";

type BannerPosition = "hero" | "promo" | "sidebar";

export default function BannersPage() {
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [position, setPosition] = useState<BannerPosition>("hero");
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(true);

  const [submitting, setSubmitting] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      setStatus({
        type: "error",
        message: "API endpoint is not configured.",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch(`${baseUrl}/api/v1/admin/banners`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          image: image.trim(),
          position,
          isActive,
          sortOrder: Number(sortOrder) || 1,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(result.message ?? "Unable to create banner.");
      }

      setTitle("");
      setImage("");
      setPosition("hero");
      setSortOrder(1);
      setIsActive(true);
      setImageError(false);
      setStatus({
        type: "success",
        message: "Campaign banner published successfully.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Unable to create banner.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Merchandising &amp; Campaigns
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Storefront Banners
            </h1>
          </div>

          <span className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-2xs sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Hero &amp; Promo Placements
          </span>
        </header>

        {/* FEEDBACK ALERT */}
        {status && (
          <div
            role="alert"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50/90 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50/90 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  status.type === "success" ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              <span>{status.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatus(null)}
              aria-label="Dismiss message"
              className="text-xs opacity-70 transition-opacity hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* STUDIO GRID: FORM + LIVE PREVIEW */}
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* CREATE BANNER FORM */}
          <form
            onSubmit={create}
            className="space-y-6 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            <div>
              <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                Create New Banner
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Configure creative assets, placement slot, and display priority
              </p>
            </div>

            <div className="space-y-5">
              {/* Banner Title */}
              <div>
                <label
                  htmlFor="banner-title"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                >
                  Banner Headline
                </label>
                <input
                  id="banner-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Eid Luxury Collection — Up to 30% Off"
                  required
                  className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                />
              </div>

              {/* Image URL */}
              <div>
                <label
                  htmlFor="banner-image"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                >
                  Artwork Image URL
                </label>
                <input
                  id="banner-image"
                  type="url"
                  value={image}
                  onChange={(e) => {
                    setImage(e.target.value);
                    setImageError(false);
                  }}
                  placeholder="https://cdn.example.com/banners/hero-campaign.jpg"
                  required
                  className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 font-mono text-xs text-zinc-900 placeholder:font-sans placeholder:text-sm placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                />
                <p className="mt-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                  Recommended resolution: 1920 × 720px (16:6 wide landscape)
                </p>
              </div>

              {/* Position & Sort Order */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="banner-position"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                  >
                    Placement Slot
                  </label>
                  <select
                    id="banner-position"
                    value={position}
                    onChange={(e) =>
                      setPosition(e.target.value as BannerPosition)
                    }
                    className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                  >
                    <option value="hero">Hero Carousel (Primary)</option>
                    <option value="promo">Mid-Page Promo Strip</option>
                    <option value="sidebar">Collection Sidebar</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="banner-sort"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                  >
                    Sort Order
                  </label>
                  <input
                    id="banner-sort"
                    type="number"
                    min={1}
                    max={99}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3 text-sm font-medium tabular-nums text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                  />
                </div>
              </div>

              {/* Active Visibility Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
                <div>
                  <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Publish Immediately
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Make this banner visible on the live storefront upon saving
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    isActive
                      ? "bg-zinc-950 dark:bg-amber-400"
                      : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 dark:bg-zinc-950 ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Publishing Banner...
                  </>
                ) : (
                  <>
                    Create Banner
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* LIVE STOREFRONT PREVIEW */}
          <aside className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                    Live Preview
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Real-time storefront appearance check
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? "bg-emerald-500" : "bg-zinc-400"
                    }`}
                  />
                  {isActive ? "Active" : "Draft"}
                </span>
              </div>

              {/* Mock Storefront Viewport */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-white shadow-inner">
                {image.trim() && !imageError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.trim()}
                    alt={title || "Banner preview"}
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover opacity-80 transition-opacity duration-300"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 p-6 text-center">
                    <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-amber-400">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.75}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <p className="text-xs font-medium text-zinc-400">
                      {imageError
                        ? "Unable to load image from URL"
                        : "Enter an image URL to preview artwork"}
                    </p>
                  </div>
                )}

                {/* Gradient Overlay & Headline */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-300 backdrop-blur-sm">
                    {position} · #{sortOrder || 1}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-lg font-bold tracking-tight text-white sm:text-xl">
                    {title.trim() || "Your Banner Headline Appears Here"}
                  </h3>
                </div>
              </div>
            </div>

            {/* Metadata Summary */}
            <div className="mt-6 grid grid-cols-3 divide-x divide-zinc-200/80 rounded-xl border border-zinc-200/80 bg-zinc-50/70 py-3 text-center dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="px-2">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Slot
                </span>
                <span className="mt-0.5 block text-xs font-bold capitalize text-zinc-900 dark:text-zinc-100">
                  {position}
                </span>
              </div>
              <div className="px-2">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Priority
                </span>
                <span className="mt-0.5 block text-xs font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                  #{sortOrder || 1}
                </span>
              </div>
              <div className="px-2">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  State
                </span>
                <span className="mt-0.5 block text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {isActive ? "Live" : "Hidden"}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
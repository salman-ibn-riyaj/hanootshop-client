import Link from "next/link";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center text-center">
        {/* Success icon */}
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-emerald-900/50 dark:bg-emerald-950/40">
          <svg
            className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* Label + Title */}
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
          Order Placed
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
          Order confirmed
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Thank you for your purchase. We’ve received your order and will
          process it shortly.
        </p>

        {/* Order number card */}
        <div className="mt-6 w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="border-b border-zinc-100 bg-zinc-50/70 px-5 py-3 dark:border-zinc-800/80 dark:bg-zinc-900">
            <div className="flex items-center justify-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Order number
              </span>
            </div>
          </div>
          <div className="px-5 py-4">
            <p className="font-mono text-lg font-semibold tracking-tight text-zinc-900 dark:text-amber-300">
              {orderNo}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
          >
            Continue shopping
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
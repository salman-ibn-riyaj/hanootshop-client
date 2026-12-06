export default function Loading() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* HEADER SKELETON */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div className="space-y-2">
            <div className="h-3 w-28 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-8 w-48 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800 sm:h-9 sm:w-56" />
          </div>
          <div className="h-8 w-24 animate-pulse self-start rounded-full bg-zinc-200 dark:bg-zinc-800 sm:self-auto" />
        </header>

        {/* CONTENT SKELETON */}
        <section className="space-y-4">
          {/* Card skeletons */}
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-2/5 max-w-[180px] animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-3/5 max-w-[240px] animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-950" />
                </div>
                <div className="hidden h-9 w-24 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-950 sm:block" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
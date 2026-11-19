export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-4 sm:px-6">
      <div className="flex gap-2 pb-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-8 w-20 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800"
          />
        ))}
      </div>
      <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-video animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </main>
  );
}

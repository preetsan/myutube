export default function Loading() {
  return (
    <main className="bg-[#0f0f0f]">
      <div className="h-48 animate-pulse bg-zinc-800" />
      <div className="px-6 pt-8">
        <div className="h-8 w-56 animate-pulse rounded bg-zinc-800" />
        <div className="mt-3 h-4 w-80 animate-pulse rounded bg-zinc-800" />
      </div>
    </main>
  );
}

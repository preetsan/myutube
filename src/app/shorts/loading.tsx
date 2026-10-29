export default function Loading() {
  return (
    <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-black">
      <div className="aspect-[9/16] h-full max-h-full w-full max-w-md animate-pulse bg-zinc-800" />
    </div>
  );
}

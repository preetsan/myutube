"use client";

import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        An unexpected error occurred. Try again, or come back later.
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 h-10 w-fit rounded-full bg-foreground px-5 text-sm font-medium text-background"
      >
        Try again
      </button>
    </main>
  );
}

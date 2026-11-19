import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { APP_NAME } from "@/lib/constants";
import { SITE_GATE_COOKIE, siteGateToken, sitePassword } from "@/lib/site-gate";

export const metadata: Metadata = {
  title: "Unlock",
};

async function unlockAction(formData: FormData) {
  "use server";
  const expected = sitePassword();
  if (!expected) {
    redirect("/");
  }
  const submitted = String(formData.get("password") ?? "");
  const nextRaw = String(formData.get("next") ?? "/");
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";
  if (submitted !== expected) {
    redirect(`/unlock?error=1&next=${encodeURIComponent(next)}`);
  }
  const store = await cookies();
  store.set(SITE_GATE_COOKIE, await siteGateToken(expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  redirect(next);
}

function UnlockFrame({
  next,
  error,
}: {
  next: string;
  error: boolean;
}) {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-16">
      <Link href="/" className="mb-8 text-xl font-bold tracking-tight text-[#ff2d87]">
        {APP_NAME}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Private demo</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Enter the interview password to open this hosted copy.
      </p>
      <form action={unlockAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#ff2d87] dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">That password is not right.</p>
        ) : null}
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-lg bg-[#ff2d87] px-4 text-sm font-semibold text-white hover:bg-[#e02678]"
        >
          Unlock
        </button>
      </form>
    </main>
  );
}

async function UnlockFromSearch({ searchParams }: PageProps<"/unlock">) {
  const password = sitePassword();
  if (!password) {
    redirect("/");
  }
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "/";
  const error = params.error === "1";
  return <UnlockFrame next={next} error={error} />;
}

export default function UnlockPage(props: PageProps<"/unlock">) {
  return (
    <Suspense fallback={<UnlockFrame next="/" error={false} />}>
      <UnlockFromSearch {...props} />
    </Suspense>
  );
}

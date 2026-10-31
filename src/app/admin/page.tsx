import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { getAdminCounts } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Admin",
  description: "Manage CatTube catalog data.",
};

const CARDS = [
  { key: "users", href: "/admin/users", label: "Users", hint: "People who own channels and comment" },
  { key: "channels", href: "/admin/channels", label: "Channels", hint: "Public channel profiles" },
  { key: "videos", href: "/admin/videos", label: "Videos", hint: "Long-form catalog videos" },
  {
    key: "videoCategories",
    href: "/admin/video-categories",
    label: "Categories",
    hint: "Tags on each video",
  },
  {
    key: "subscriptions",
    href: "/admin/subscriptions",
    label: "Subscriptions",
    hint: "User follows channel",
  },
  { key: "comments", href: "/admin/comments", label: "Comments", hint: "Watch-page comments" },
] as const;

async function DashboardFromDb() {
  const counts = await getAdminCounts();
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Open a table to view, add, or edit rows. This admin path is unauthenticated.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map((card) => (
          <li key={card.key}>
            <Link
              href={card.href}
              className="block rounded-2xl border border-zinc-200 p-5 transition hover:border-[#ff2d87] dark:border-zinc-800"
            >
              <p className="text-sm font-medium text-zinc-500">{card.label}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{counts[card.key]}</p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{card.hint}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Loading row counts…</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map((card) => (
          <li
            key={card.key}
            className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800"
          >
            <p className="text-sm font-medium text-zinc-500">{card.label}</p>
            <p className="mt-2 h-9 w-16 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{card.hint}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardFromDb />
    </Suspense>
  );
}

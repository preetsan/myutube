import type { Metadata } from "next";
import Link from "next/link";

import { ShortsFeed } from "@/components/shorts-feed";
import { SHORTS, findShort } from "@/lib/catalog";

export function generateStaticParams() {
  return SHORTS.map((short) => ({ id: short.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shorts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const short = findShort(id);
  if (!short) {
    return { title: "Short not found" };
  }
  return {
    title: short.title,
    description: short.thumbnailAlt,
  };
}

export default async function ShortsClipPage({
  params,
}: PageProps<"/shorts/[id]">) {
  const { id } = await params;
  const short = findShort(id);

  if (!short) {
    return (
      <main className="bg-background px-6 py-16 text-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">Short not found</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          That clip is not in the shorts feed. Pick another from the reel.
        </p>
        <Link
          href="/shorts"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-[#ff2d87] px-5 text-sm font-medium text-white"
        >
          Browse Shorts
        </Link>
      </main>
    );
  }

  return <ShortsFeed initialId={short.id} />;
}

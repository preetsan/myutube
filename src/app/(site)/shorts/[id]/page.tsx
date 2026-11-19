import type { Metadata } from "next";
import Link from "next/link";

import { ShortsFeed } from "@/components/shorts-feed";
import { getVideoById, listChannels, listShortIds, listShorts } from "@/lib/queries";

export async function generateStaticParams() {
  try {
    const ids = await listShortIds();
    return ids.map((id) => ({ id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/shorts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const short = await getVideoById(id);
  if (!short?.isShort) {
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
  const short = await getVideoById(id);
  const channels = await listChannels();
  const shorts = await listShorts();

  if (!short?.isShort) {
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

  return <ShortsFeed shorts={shorts} channels={channels} initialId={short.id} />;
}

import type { Metadata } from "next";
import Link from "next/link";

import { WatchPage } from "@/components/watch-page";
import {
  VIDEOS,
  SHORTS,
  findVideo,
  getChannel,
  relatedVideos,
} from "@/lib/catalog";

export function generateStaticParams() {
  return [...VIDEOS, ...SHORTS].map((video) => ({ id: video.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/watch/[id]">): Promise<Metadata> {
  const { id } = await params;
  const video = findVideo(id);
  if (!video) {
    return { title: "Video not found" };
  }
  return {
    title: video.title,
    description: video.thumbnailAlt,
  };
}

export default async function WatchRoute({
  params,
}: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const video = findVideo(id);

  if (!video) {
    return (
      <main className="bg-background px-6 py-16 text-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">Video not found</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          That clip is not on myutube. Head home to pick another cat video.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-[#ff2d87] px-5 text-sm font-medium text-white"
        >
          Back home
        </Link>
      </main>
    );
  }

  return (
    <WatchPage
      video={video}
      channel={getChannel(video.channelId)}
      related={relatedVideos(video.id)}
    />
  );
}

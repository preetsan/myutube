import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { WatchPage } from "@/components/watch-page";
import { SHORTS, findShort, getChannel } from "@/lib/catalog";
import {
  commentsForVideo,
  getChannelById,
  getVideoById,
  listVideos,
  relatedVideosById,
} from "@/lib/queries";

export async function generateStaticParams() {
  const dbVideos = await listVideos();
  return [...dbVideos, ...SHORTS].map((video) => ({ id: video.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/watch/[id]">): Promise<Metadata> {
  const { id } = await params;
  const video = (await getVideoById(id)) ?? findShort(id);
  if (!video) {
    return { title: "Video not found" };
  }
  return {
    title: video.title,
    description: video.thumbnailAlt,
  };
}

async function WatchFromDb({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const dbVideo = await getVideoById(id);
  const short = dbVideo ? undefined : findShort(id);
  const video = dbVideo ?? short;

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

  const channel = dbVideo
    ? await getChannelById(video.channelId)
    : getChannel(video.channelId);

  if (!channel) {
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

  const related = dbVideo
    ? (await relatedVideosById(video.id)).flatMap((item) =>
        item.channel ? [{ video: item.video, channel: item.channel }] : [],
      )
    : [];
  const videoComments = dbVideo ? await commentsForVideo(video.id) : [];

  return (
    <WatchPage
      video={video}
      channel={channel}
      related={related}
      comments={videoComments}
    />
  );
}

export default function WatchRoute(props: PageProps<"/watch/[id]">) {
  return (
    <Suspense>
      <WatchFromDb {...props} />
    </Suspense>
  );
}

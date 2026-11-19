import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  RelatedVideosList,
  RelatedVideosSkeleton,
  WatchPage,
} from "@/components/watch-page";

import {
  commentsForVideo,
  getChannelById,
  getVideoById,
  listVideoIds,
  relatedVideosById,
} from "@/lib/queries";

export async function generateStaticParams() {
  try {
    const ids = await listVideoIds();
    return ids.map((id) => ({ id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/watch/[id]">): Promise<Metadata> {
  const { id } = await params;
  const video = await getVideoById(id);
  if (!video || video.isShort) {
    return { title: "Video not found" };
  }
  return {
    title: video.title,
    description: video.thumbnailAlt,
  };
}

function WatchMissing() {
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

async function RelatedVideosFromDb({ videoId }: { videoId: string }) {
  const related = await relatedVideosById(videoId);
  return <RelatedVideosList related={related} />;
}

async function WatchFromDb({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const video = await getVideoById(id);

  if (!video) {
    return <WatchMissing />;
  }
  if (video.isShort) {
    redirect(`/shorts/${video.id}`);
  }

  const channel = await getChannelById(video.channelId);
  const comments = await commentsForVideo(video.id);

  if (!channel) {
    return <WatchMissing />;
  }

  return (
    <WatchPage
      video={video}
      channel={channel}
      comments={comments}
      related={
        <Suspense fallback={<RelatedVideosSkeleton />}>
          <RelatedVideosFromDb videoId={video.id} />
        </Suspense>
      }
    />
  );
}

export default function WatchRoute(props: PageProps<"/watch/[id]">) {
  return <WatchFromDb {...props} />;
}

import Image from "next/image";
import Link from "next/link";

import { PlayIcon, VerifiedIcon } from "@/components/icons";
import { AvatarImage } from "@/components/remote-image";
import { SubscribeButton } from "@/components/subscribe-button";
import type { Channel, Video } from "@/lib/catalog";
import type { VideoComment } from "@/lib/queries";

export function WatchPage({
  video,
  channel,
  related,
  comments = [],
}: {
  video: Video;
  channel: Channel;
  related: { video: Video; channel: Channel }[];
  comments?: VideoComment[];
}) {
  const isShort = video.categories.includes("Shorts");

  return (
    <main className="bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1600px] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div
            className={`relative overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800 ${
              isShort ? "mx-auto aspect-[9/16] max-h-[70vh] max-w-sm" : "aspect-video"
            }`}
          >
            {video.sourceUrl ? (
              <video
                className="absolute inset-0 h-full w-full object-cover"
                src={video.sourceUrl}
                poster={video.thumbnail}
                controls
                playsInline
                preload="metadata"
              />
            ) : (
              <>
                <Image
                  src={video.thumbnail}
                  alt={video.thumbnailAlt}
                  fill
                  sizes="(max-width: 1280px) 100vw, 70vw"
                  unoptimized
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 grid place-items-center bg-black/20">
                  <span className="grid size-16 place-items-center rounded-full bg-black/70 text-white">
                    <PlayIcon className="size-8 translate-x-0.5" />
                  </span>
                </div>
              </>
            )}
            {video.live ? (
              <span className="absolute bottom-3 left-3 rounded bg-[#cc0000] px-2 py-0.5 text-xs font-semibold uppercase text-white">
                Live
              </span>
            ) : (
              <span className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 text-xs font-medium text-white">
                {video.duration}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
            {video.title}
          </h1>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/channel/${channel.id}`}
              className="flex min-w-0 items-center gap-3"
            >
              <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                <AvatarImage src={channel.avatar} label={channel.name} sizes="44px" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 font-semibold">
                  {channel.name}
                  {channel.verified ? (
                    <VerifiedIcon className="size-4 text-zinc-400" />
                  ) : null}
                </span>
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  {channel.subscribers}
                </span>
              </span>
            </Link>
            {channel.owned ? null : (
              <SubscribeButton
                initialSubscribed={Boolean(channel.subscribed)}
                channelName={channel.name}
              />
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-zinc-100 px-4 py-3 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              {video.views} · {video.uploadedAgo}
            </p>
            <p className="mt-2 leading-6">{video.thumbnailAlt}</p>
          </div>

          {comments.length > 0 ? (
            <section className="mt-6" aria-label="Comments">
              <h2 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Comments
              </h2>
              <ul className="space-y-4">
                {comments.map((comment) => (
                  <li key={comment.id} className="flex gap-3">
                    <span className="relative mt-0.5 size-9 shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                      <AvatarImage
                        src={comment.authorAvatar}
                        label={comment.authorName}
                        sizes="36px"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {comment.authorName}{" "}
                        <span className="font-normal text-zinc-500">
                          {comment.postedAgo}
                        </span>
                      </span>
                      <span className="mt-1 block text-sm text-zinc-700 dark:text-zinc-300">
                        {comment.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </section>

        <aside aria-label="Related videos">
          <h2 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            More cat videos
          </h2>
          <ul className="space-y-3">
            {related.map(({ video: item, channel: itemChannel }) => (
                <li key={item.id}>
                  <Link href={`/watch/${item.id}`} className="flex gap-3">
                    <span className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
                      <Image
                        src={item.thumbnail}
                        alt={item.thumbnailAlt}
                        fill
                        sizes="160px"
                        unoptimized
                        className="object-cover"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-px text-[11px] text-white">
                        {item.duration}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-zinc-600 dark:text-zinc-400">
                        {itemChannel.name}
                      </span>
                      <span className="block text-xs text-zinc-500">
                        {item.views} · {item.uploadedAgo}
                      </span>
                    </span>
                  </Link>
                </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";

import { RelativeTime } from "@/components/relative-time";
import { AvatarImage, OptionalFillImage } from "@/components/remote-image";
import { SubscribeButton } from "@/components/subscribe-button";
import { VerifiedIcon } from "@/components/icons";
import type { Channel, Video } from "@/lib/catalog";
import { formatSubscriberLabel, formatVideoLabel } from "@/lib/format";

function VideoTile({ video }: { video: Video }) {
  return (
    <article>
      <Link href={`/watch/${video.id}`} className="block">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
          <Image
            src={video.thumbnail}
            alt={video.thumbnailAlt}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
            className="object-cover"
          />
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
            {video.duration}
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {video.title}
        </h3>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          {video.views} · <RelativeTime at={video.uploadedAt} fallback={video.uploadedAgo} />
        </p>
      </Link>
    </article>
  );
}

export function ChannelProfile({
  channel,
  videos,
  shorts,
}: {
  channel: Channel;
  videos: Video[];
  shorts: Video[];
}) {
  return (
    <main className="bg-background pb-10 text-foreground">
      <div className="relative h-36 w-full overflow-hidden bg-zinc-200 sm:h-48 lg:h-56 dark:bg-zinc-800">
        <OptionalFillImage
          src={channel.banner}
          sizes="100vw"
          className="object-cover"
          priority
        />
      </div>

      <div className="px-4 sm:px-6 lg:px-8">
        <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end">
          <div className="relative size-24 overflow-hidden rounded-full border-4 border-white bg-zinc-200 sm:size-32 dark:border-[#0f0f0f] dark:bg-zinc-700">
            <AvatarImage src={channel.avatar} label={channel.name} sizes="128px" />
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              {channel.name}
              {channel.verified ? (
                <VerifiedIcon className="size-5 text-zinc-400" />
              ) : null}
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {channel.handle} · {formatSubscriberLabel(channel.subscriberCount)} ·{" "}
              {formatVideoLabel(channel.videoCount)}
            </p>
            <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              {channel.tagline}
            </p>
          </div>
          {channel.owned ? (
            <Link
              href="/subscriptions"
              className="h-9 rounded-full bg-zinc-100 px-5 text-sm font-semibold leading-9 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              Manage channel
            </Link>
          ) : (
            <SubscribeButton
              initialSubscribed={Boolean(channel.subscribed)}
              channelName={channel.name}
            />
          )}
        </div>

        <nav className="mt-6 flex gap-6 border-b border-zinc-200 text-sm font-medium dark:border-zinc-800">
          <a
            href="#videos"
            className="border-b-2 border-zinc-900 pb-3 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
          >
            Videos
          </a>
          <a
            href="#shorts"
            className="pb-3 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Shorts
          </a>
          <a
            href="#about"
            className="pb-3 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            About
          </a>
        </nav>

        <section id="videos" className="scroll-mt-24 pt-6">
          <h2 className="sr-only">Videos</h2>
          {videos.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {videos.map((video) => (
                <li key={video.id}>
                  <VideoTile video={video} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-zinc-50 px-4 py-8 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              {channel.name} has not posted a long-form video yet. Check Shorts
              below, or browse other cat channels.
            </p>
          )}
        </section>

        <section id="shorts" className="scroll-mt-24 pt-10">
          <h2 className="mb-4 text-lg font-semibold">Shorts</h2>
          {shorts.length > 0 ? (
            <ul className="flex gap-3 overflow-x-auto pb-2">
              {shorts.map((short) => (
                <li key={short.id} className="w-[140px] shrink-0">
                  <Link href={`/shorts/${short.id}`} className="block">
                    <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
                      <Image
                        src={short.thumbnail}
                        alt={short.thumbnailAlt}
                        fill
                        sizes="140px"
                        unoptimized
                        className="object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 px-2 pb-2 pt-8 text-xs font-semibold text-white">
                        {short.title}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No shorts on this channel yet.
            </p>
          )}
        </section>

        <section id="about" className="scroll-mt-24 pt-10">
          <h2 className="mb-3 text-lg font-semibold">About</h2>
          <p className="max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {channel.tagline}. {channel.name} is a cat channel on myutube with{" "}
            {formatSubscriberLabel(channel.subscriberCount).toLowerCase()} and{" "}
            {formatVideoLabel(channel.videoCount)}.
          </p>
        </section>
      </div>
    </main>
  );
}

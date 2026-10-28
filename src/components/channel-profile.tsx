import Image from "next/image";
import Link from "next/link";

import { SubscribeButton } from "@/components/subscribe-button";
import { VerifiedIcon } from "@/components/icons";
import type { Channel, Video } from "@/lib/catalog";

function VideoTile({ video }: { video: Video }) {
  return (
    <article>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-800">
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
      <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-white">
        {video.title}
      </h3>
      <p className="mt-1 text-xs text-zinc-400">
        {video.views} · {video.uploadedAgo}
      </p>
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
    <main className="bg-[#0f0f0f] pb-10 text-zinc-100">
      <div className="relative h-36 w-full overflow-hidden bg-zinc-800 sm:h-48 lg:h-56">
        <Image
          src={channel.banner}
          alt=""
          fill
          sizes="100vw"
          unoptimized
          className="object-cover"
          priority
        />
      </div>

      <div className="px-4 sm:px-6 lg:px-8">
        <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end">
          <div className="relative size-24 overflow-hidden rounded-full border-4 border-[#0f0f0f] bg-zinc-800 sm:size-32">
            <Image
              src={channel.avatar}
              alt=""
              fill
              sizes="128px"
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              {channel.name}
              {channel.verified ? (
                <VerifiedIcon className="size-5 text-zinc-400" />
              ) : null}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {channel.handle} · {channel.subscribers} · {channel.videoCount}
            </p>
            <p className="mt-1 text-sm text-zinc-300">{channel.tagline}</p>
          </div>
          {channel.owned ? (
            <Link
              href="/subscriptions"
              className="h-9 rounded-full bg-[#2a2a2a] px-5 text-sm font-semibold leading-9 text-white hover:bg-[#333]"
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

        <nav className="mt-6 flex gap-6 border-b border-zinc-800 text-sm font-medium">
          <a href="#videos" className="border-b-2 border-white pb-3 text-white">
            Videos
          </a>
          <a href="#shorts" className="pb-3 text-zinc-400 hover:text-white">
            Shorts
          </a>
          <a href="#about" className="pb-3 text-zinc-400 hover:text-white">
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
            <p className="rounded-2xl bg-[#171717] px-4 py-8 text-sm text-zinc-400">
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
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-zinc-800">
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
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">No shorts on this channel yet.</p>
          )}
        </section>

        <section id="about" className="scroll-mt-24 pt-10">
          <h2 className="mb-3 text-lg font-semibold">About</h2>
          <p className="max-w-2xl text-sm leading-6 text-zinc-300">
            {channel.tagline}. {channel.name} is a cat channel on myutube with{" "}
            {channel.subscribers.toLowerCase()} and {channel.videoCount}.
          </p>
        </section>
      </div>
    </main>
  );
}

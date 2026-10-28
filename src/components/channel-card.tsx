import Image from "next/image";
import Link from "next/link";

import type { Channel } from "@/lib/catalog";

function statsLine(channel: Channel) {
  const parts = [channel.subscribers];
  if (channel.videos > 0) {
    parts.push(channel.videoCount);
  }
  return parts.join(" • ");
}

export function ChannelCard({
  channel,
  compact = false,
}: {
  channel: Channel;
  compact?: boolean;
}) {
  return (
    <article className="flex items-center gap-3 rounded-2xl bg-[#171717] px-3 py-3">
      <Link
        href={`/channel/${channel.id}`}
        className="relative size-12 shrink-0 overflow-hidden rounded-full bg-zinc-800 sm:size-14"
      >
        <Image
          src={channel.avatar}
          alt=""
          fill
          sizes="56px"
          unoptimized
          className="object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={`/channel/${channel.id}`}
          className="block truncate text-sm font-semibold text-white"
        >
          {channel.name}
        </Link>
        <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
          {channel.tagline}
          {compact ? null : (
            <>
              <br />
              {statsLine(channel)}
            </>
          )}
        </p>
        {compact ? (
          <p className="mt-0.5 text-xs text-zinc-500">{statsLine(channel)}</p>
        ) : null}
        <Link
          href={`/channel/${channel.id}`}
          className="mt-2 inline-flex h-7 items-center rounded-lg bg-[#6b3048] px-3 text-xs font-semibold text-white hover:bg-[#7d3a56]"
        >
          View Channel
        </Link>
      </div>
    </article>
  );
}

export function OwnedChannelCard({ channel }: { channel: Channel }) {
  return (
    <Link
      href={`/channel/${channel.id}`}
      className="inline-flex max-w-full items-center gap-3 rounded-2xl bg-[#171717] px-3 py-2.5"
    >
      <span className="relative size-11 overflow-hidden rounded-full bg-zinc-800">
        <Image
          src={channel.avatar}
          alt=""
          fill
          sizes="44px"
          unoptimized
          className="object-cover"
        />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-white">
          {channel.name}
        </span>
        <span className="text-xs text-zinc-400">
          {channel.subscriberCount} Subscribers
        </span>
      </span>
    </Link>
  );
}

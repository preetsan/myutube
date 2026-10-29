"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { PlayIcon, VerifiedIcon } from "@/components/icons";
import { SubscribeButton } from "@/components/subscribe-button";
import { SHORTS, getChannel } from "@/lib/catalog";

export function ShortsFeed({ initialId }: { initialId?: string }) {
  useEffect(() => {
    if (!initialId) {
      return;
    }
    const target = document.getElementById(`short-${initialId}`);
    target?.scrollIntoView({ block: "start" });
  }, [initialId]);

  return (
    <div className="h-[calc(100dvh-4rem)] snap-y snap-mandatory overflow-y-auto bg-black">
      {SHORTS.map((short) => {
        const channel = getChannel(short.channelId);
        return (
          <article
            key={short.id}
            id={`short-${short.id}`}
            className="relative flex h-[calc(100dvh-4rem)] shrink-0 snap-start snap-always items-center justify-center"
          >
            <div className="relative h-full max-h-full w-full max-w-md overflow-hidden bg-zinc-900 sm:rounded-none lg:max-h-[calc(100dvh-4rem)]">
              <Image
                src={short.thumbnail}
                alt={short.thumbnailAlt}
                fill
                sizes="(max-width: 768px) 100vw, 448px"
                unoptimized
                className="object-cover"
                priority={short.id === initialId || short.id === SHORTS[0].id}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
              <div className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full bg-black/55 text-white">
                  <PlayIcon className="size-8 translate-x-0.5" />
                </span>
              </div>
              <span className="absolute left-3 top-3 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
                {short.duration}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                <div className="min-w-0">
                  <p className="text-lg font-bold leading-tight">{short.title}</p>
                  <p className="mt-1 text-sm text-white/80">{short.views} views</p>
                  <Link
                    href={`/channel/${channel.id}`}
                    className="mt-3 flex min-w-0 items-center gap-2"
                  >
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-zinc-700">
                      <Image
                        src={channel.avatar}
                        alt=""
                        fill
                        sizes="36px"
                        unoptimized
                        className="object-cover"
                      />
                    </span>
                    <span className="flex min-w-0 items-center gap-1 truncate text-sm font-semibold">
                      {channel.name}
                      {channel.verified ? (
                        <VerifiedIcon className="size-3.5 shrink-0 text-white/70" />
                      ) : null}
                    </span>
                  </Link>
                </div>
                {channel.owned ? null : (
                  <SubscribeButton
                    initialSubscribed={Boolean(channel.subscribed)}
                    channelName={channel.name}
                  />
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

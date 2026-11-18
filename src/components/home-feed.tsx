"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  ChevronRightIcon,
  MoreIcon,
  PlayIcon,
  VerifiedIcon,
} from "@/components/icons";
import { RelativeTime } from "@/components/relative-time";
import { AvatarImage } from "@/components/remote-image";
import {
  CATEGORIES,
  filterVideos,
  type Category,
  type Channel,
  type Video,
} from "@/lib/catalog";

export function HomeFeed({
  videos: catalogVideos,
  shorts: catalogShorts = [],
  channels,
  query = "",
}: {
  videos: Video[];
  shorts?: Video[];
  channels: Channel[];
  query?: string;
}) {
  const [category, setCategory] = useState<Category>("All");
  const channelById = useMemo(
    () => new Map(channels.map((channel) => [channel.id, channel])),
    [channels],
  );

  const videos = useMemo(
    () => (query ? catalogVideos : filterVideos(catalogVideos, category)),
    [catalogVideos, category, query],
  );
  const shorts = useMemo(() => filterVideos(catalogShorts, category), [catalogShorts, category]);
  const showShorts =
    !query && (category === "All" || category === "Shorts" || shorts.length > 0);

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-4 sm:px-6">
      {query ? (
        <div className="mb-4">
          <h1 className="text-xl font-bold tracking-tight">Results for “{query}”</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Title text matches first, then CLIP similarity across title, description, and thumbnail.
          </p>
        </div>
      ) : null}
      {query ? null : (
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        <div className="flex min-w-max gap-2">
          {CATEGORIES.map((item) => {
            const selected = item === category;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(item)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  selected
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {videos.length > 0 ? (
        <section aria-label={query ? "Search results" : "Recommended videos"}>
          <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {videos.map((video) => {
              const channel = channelById.get(video.channelId);
              if (!channel) {
                return null;
              }
              const href = video.isShort ? `/shorts/${video.id}` : `/watch/${video.id}`;
              return (
                <li key={video.id}>
                  <article className="group">
                    <Link href={href} className="block">
                      <div className="relative aspect-video overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800">
                        <Image
                          src={video.thumbnail}
                          alt={video.thumbnailAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          unoptimized
                          className="object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                        {video.overlay ? (
                          <span className="absolute right-4 top-6 rotate-6 text-2xl font-black tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
                            {video.overlay}
                          </span>
                        ) : null}
                        {video.live ? (
                          <span className="absolute bottom-2 left-2 rounded bg-[#cc0000] px-1.5 py-0.5 text-[11px] font-semibold uppercase text-white">
                            Live
                          </span>
                        ) : (
                          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
                            {video.duration}
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="mt-3 flex gap-3">
                      <Link
                        href={`/channel/${channel.id}`}
                        className="relative mt-0.5 size-9 shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                      >
                        <AvatarImage src={channel.avatar} label={channel.name} sizes="36px" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <h2 className="line-clamp-2 text-[15px] font-semibold leading-5 text-zinc-900 dark:text-zinc-100">
                            <Link href={href}>{video.title}</Link>
                          </h2>
                          <button
                            type="button"
                            className="grid size-8 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            aria-label={`More actions for ${video.title}`}
                          >
                            <MoreIcon className="size-5" />
                          </button>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                          <Link
                            href={`/channel/${channel.id}`}
                            className="hover:text-zinc-900 dark:hover:text-zinc-100"
                          >
                            {channel.name}
                          </Link>
                          {channel.verified ? (
                            <VerifiedIcon className="size-3.5 text-zinc-400" />
                          ) : null}
                        </p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {video.views} ·{" "}
                          <RelativeTime at={video.uploadedAt} fallback={video.uploadedAgo} />
                        </p>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ) : query ? (
        <p className="rounded-2xl bg-zinc-50 px-4 py-10 text-center text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          No CLIP matches for “{query}”. Try a different description of the scene.
        </p>
      ) : category !== "Shorts" ? (
        <p className="rounded-2xl bg-zinc-50 px-4 py-10 text-center text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          No long-form videos in {category} yet. Try another vibe.
        </p>
      ) : null}

      {showShorts && shorts.length > 0 ? (
        <section
          id="cat-shorts"
          className="mt-10 scroll-mt-20"
          aria-labelledby="shorts-heading"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="shorts-heading"
              className="flex items-center gap-2 text-lg font-bold text-[#ff2d87]"
            >
              <PlayIcon className="size-5" />
              Cat Shorts
            </h2>
            <a
              href="/shorts"
              className="inline-flex items-center gap-0.5 text-sm font-medium text-sky-600 hover:text-sky-700"
            >
              See more
              <ChevronRightIcon className="size-4" />
            </a>
          </div>
          <ul className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
            {shorts.map((short) => (
              <li key={short.id} className="w-[150px] shrink-0 sm:w-[168px]">
                <Link href={`/shorts/${short.id}`} className="group block">
                  <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800">
                    <Image
                      src={short.thumbnail}
                      alt={short.thumbnailAlt}
                      fill
                      sizes="168px"
                      unoptimized
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
                      {short.duration}
                    </span>
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-2 pt-8 text-xs font-medium text-white">
                      <span className="mb-1 inline-flex items-center gap-1 opacity-90">
                        <PlayIcon className="size-3" />
                        {short.views}
                      </span>
                      <span className="block truncate text-sm font-semibold">
                        {short.title}
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}

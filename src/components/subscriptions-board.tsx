"use client";

import { useMemo, useState } from "react";

import { ChannelCard, OwnedChannelCard } from "@/components/channel-card";
import {
  ALL_SUBSCRIPTION_IDS,
  EXPLORE_CHANNEL_IDS,
  TRENDING_CHANNEL_IDS,
  channelsByIds,
  type Channel,
} from "@/lib/catalog";

const FILTERS = ["All", "New Videos", "Most Recent", "A-Z", "Manage"] as const;
type Filter = (typeof FILTERS)[number];

function sortChannels(channels: Channel[], filter: Filter) {
  const next = [...channels];
  if (filter === "A-Z") {
    next.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filter === "Most Recent" || filter === "New Videos") {
    next.sort((a, b) => a.lastUploadDays - b.lastUploadDays);
  }
  return next;
}

function matchesQuery(channel: Channel, query: string) {
  if (!query) {
    return true;
  }
  const haystack = `${channel.name} ${channel.tagline} ${channel.handle}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function SubscriptionsBoard({ query }: { query: string }) {
  const [filter, setFilter] = useState<Filter>("All");

  const owned = useMemo(
    () => channelsByIds(["purrfect-pal"]).filter((channel) => matchesQuery(channel, query)),
    [query],
  );

  const subscriptions = useMemo(
    () =>
      sortChannels(
        channelsByIds(ALL_SUBSCRIPTION_IDS).filter((channel) =>
          matchesQuery(channel, query),
        ),
        filter,
      ),
    [filter, query],
  );

  const explore = useMemo(
    () =>
      channelsByIds(EXPLORE_CHANNEL_IDS).filter((channel) =>
        matchesQuery(channel, query),
      ),
    [query],
  );

  const trending = useMemo(
    () =>
      channelsByIds(TRENDING_CHANNEL_IDS).filter((channel) =>
        matchesQuery(channel, query),
      ),
    [query],
  );

  return (
    <main className="bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Subscriptions</h1>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTERS.map((item) => {
            const selected = item === filter;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap ${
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

      {filter === "Manage" ? (
        <p className="mb-6 rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          Choose a channel card to open it. Unfollow is coming later — for now
          this is a browse view of your cat channels.
        </p>
      ) : null}

      <section className="mb-8" aria-labelledby="my-channels-heading">
        <h2 id="my-channels-heading" className="mb-3 text-lg font-semibold">
          My Channels
        </h2>
        {owned.length > 0 ? (
          <OwnedChannelCard channel={owned[0]} />
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No matching channels.
          </p>
        )}
      </section>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
        <section aria-labelledby="all-subs-heading">
          <h2 id="all-subs-heading" className="mb-3 text-lg font-semibold">
            All Subscriptions
          </h2>
          {subscriptions.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {subscriptions.map((channel) => (
                <li key={channel.id}>
                  <ChannelCard channel={channel} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No subscriptions match that search.
            </p>
          )}
        </section>

        <div className="space-y-8">
          <section aria-labelledby="explore-heading">
            <h2 id="explore-heading" className="mb-3 text-lg font-semibold">
              Explore New Channels
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {explore.map((channel) => (
                <li key={`explore-${channel.id}`}>
                  <ChannelCard channel={channel} compact />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="trending-heading">
            <h2 id="trending-heading" className="mb-3 text-lg font-semibold">
              Trending New Channels
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {trending.map((channel) => (
                <li key={`trending-${channel.id}`}>
                  <ChannelCard channel={channel} compact />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}

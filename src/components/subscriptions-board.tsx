"use client";

import { useMemo, useState } from "react";

import { ChannelCard, OwnedChannelCard } from "@/components/channel-card";
import type { Channel } from "@/lib/catalog";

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

export function SubscriptionsBoard({
  query,
  owned,
  subscriptions,
  explore,
  trending,
}: {
  query: string;
  owned: Channel[];
  subscriptions: Channel[];
  explore: Channel[];
  trending: Channel[];
}) {
  const [filter, setFilter] = useState<Filter>("All");

  const ownedMatches = useMemo(
    () => owned.filter((channel) => matchesQuery(channel, query)),
    [owned, query],
  );

  const subscriptionMatches = useMemo(
    () =>
      sortChannels(
        subscriptions.filter((channel) => matchesQuery(channel, query)),
        filter,
      ),
    [filter, query, subscriptions],
  );

  const exploreMatches = useMemo(
    () => explore.filter((channel) => matchesQuery(channel, query)),
    [explore, query],
  );

  const trendingMatches = useMemo(
    () => trending.filter((channel) => matchesQuery(channel, query)),
    [query, trending],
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
        {ownedMatches.length > 0 ? (
          <OwnedChannelCard channel={ownedMatches[0]} />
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
          {subscriptionMatches.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {subscriptionMatches.map((channel) => (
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
              {exploreMatches.map((channel) => (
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
              {trendingMatches.map((channel) => (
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

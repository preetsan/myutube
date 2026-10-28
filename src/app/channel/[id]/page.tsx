import type { Metadata } from "next";
import Link from "next/link";

import { ChannelProfile } from "@/components/channel-profile";
import {
  CHANNELS,
  findChannel,
  shortsForChannel,
  videosForChannel,
} from "@/lib/catalog";

export function generateStaticParams() {
  return CHANNELS.map((channel) => ({ id: channel.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/channel/[id]">): Promise<Metadata> {
  const { id } = await params;
  const channel = findChannel(id);
  if (!channel) {
    return { title: "Channel not found" };
  }
  return {
    title: channel.name,
    description: `${channel.tagline} · ${channel.subscribers} on myutube`,
  };
}

export default async function ChannelPage({
  params,
}: PageProps<"/channel/[id]">) {
  const { id } = await params;
  const channel = findChannel(id);

  if (!channel) {
    return (
      <main className="bg-background px-6 py-16 text-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">
          Channel not found
        </h1>
        <p className="mt-3 max-w-md text-zinc-600 dark:text-zinc-400">
          That cat channel is not on myutube. Browse subscriptions to find one
          that is.
        </p>
        <Link
          href="/subscriptions"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-[#ff2d87] px-5 text-sm font-medium text-white"
        >
          Browse channels
        </Link>
      </main>
    );
  }

  return (
    <ChannelProfile
      channel={channel}
      videos={videosForChannel(channel.id)}
      shorts={shortsForChannel(channel.id)}
    />
  );
}

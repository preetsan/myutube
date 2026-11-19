import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ChannelProfile } from "@/components/channel-profile";
import { formatSubscriberLabel } from "@/lib/format";
import {
  getChannelById,
  listChannelIds,
  shortsForChannelId,
  videosForChannelId,
} from "@/lib/queries";

export async function generateStaticParams() {
  try {
    const ids = await listChannelIds();
    return ids.map((id) => ({ id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/channel/[id]">): Promise<Metadata> {
  const { id } = await params;
  const channel = await getChannelById(id);
  if (!channel) {
    return { title: "Channel not found" };
  }
  return {
    title: channel.name,
    description: `${channel.tagline} · ${formatSubscriberLabel(channel.subscriberCount)} on myutube`,
  };
}

async function ChannelFromDb({ params }: PageProps<"/channel/[id]">) {
  const { id } = await params;
  const channel = await getChannelById(id);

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

  const videos = await videosForChannelId(channel.id);
  const shorts = await shortsForChannelId(channel.id);

  return <ChannelProfile channel={channel} videos={videos} shorts={shorts} />;
}

export default function ChannelPage(props: PageProps<"/channel/[id]">) {
  return (
    <Suspense>
      <ChannelFromDb {...props} />
    </Suspense>
  );
}

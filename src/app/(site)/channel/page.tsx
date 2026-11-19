import type { Metadata } from "next";
import { Suspense } from "react";

import { ChannelCard } from "@/components/channel-card";
import { listChannels } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Channels",
  description: "Browse cat channels on myutube.",
};

async function ChannelIndexFromDb() {
  const channels = await listChannels();
  return (
    <main className="bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">Channels</h1>
      <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
        Every cat channel on myutube. Open one, or use the logo to go home.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {channels.map((channel) => (
          <li key={channel.id}>
            <ChannelCard channel={channel} />
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function ChannelIndexPage() {
  return (
    <Suspense>
      <ChannelIndexFromDb />
    </Suspense>
  );
}

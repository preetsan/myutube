import type { Metadata } from "next";

import { ChannelCard } from "@/components/channel-card";
import { CHANNELS } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Channels",
  description: "Browse cat channels on myutube.",
};

export default function ChannelIndexPage() {
  return (
    <main className="bg-white px-4 py-6 text-zinc-900 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">Channels</h1>
      <p className="mt-2 max-w-xl text-sm text-zinc-600">
        Every cat channel on myutube. Open one, or use the logo to go home.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CHANNELS.map((channel) => (
          <li key={channel.id}>
            <ChannelCard channel={channel} />
          </li>
        ))}
      </ul>
    </main>
  );
}

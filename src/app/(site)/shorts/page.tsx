import type { Metadata } from "next";

import { ShortsFeed } from "@/components/shorts-feed";
import { listChannels, listShorts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Shorts",
  description: "Browse vertical cat shorts on myutube.",
};

export default async function ShortsPage() {
  const channels = await listChannels();
  const shorts = await listShorts();
  return <ShortsFeed shorts={shorts} channels={channels} />;
}

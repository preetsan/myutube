import type { Metadata } from "next";

import { ShortsFeed } from "@/components/shorts-feed";
import { listChannels, listShorts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Shorts",
  description: "Browse vertical cat shorts on myutube.",
};

export default async function ShortsPage() {
  const [shorts, channels] = await Promise.all([listShorts(), listChannels()]);
  return <ShortsFeed shorts={shorts} channels={channels} />;
}

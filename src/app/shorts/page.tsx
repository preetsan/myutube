import type { Metadata } from "next";

import { ShortsFeed } from "@/components/shorts-feed";

export const metadata: Metadata = {
  title: "Shorts",
  description: "Browse vertical cat shorts on myutube.",
};

export default function ShortsPage() {
  return <ShortsFeed />;
}

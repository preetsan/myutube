import { Suspense } from "react";

import { HomeFeed } from "@/components/home-feed";
import { listChannels, listVideos } from "@/lib/queries";

async function HomeFromDb() {
  const videos = await listVideos();
  const channels = await listChannels();
  return <HomeFeed videos={videos} channels={channels} />;
}

export default function HomePage() {
  return (
    <Suspense>
      <HomeFromDb />
    </Suspense>
  );
}

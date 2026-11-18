import { Suspense } from "react";

import { HomeFeed } from "@/components/home-feed";
import { listChannels, listShorts, listVideos, searchVideos } from "@/lib/queries";

async function HomeFromDb({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const [videos, shorts, channels] = await Promise.all([
    query ? searchVideos(query) : listVideos(),
    query ? Promise.resolve([]) : listShorts(),
    listChannels(),
  ]);
  return <HomeFeed videos={videos} shorts={shorts} channels={channels} query={query} />;
}

export default function HomePage(props: PageProps<"/">) {
  return (
    <Suspense fallback={null}>
      <HomeFromDb {...props} />
    </Suspense>
  );
}

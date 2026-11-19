import { client, db } from "./db.mts";
import { videoCategories, videos } from "../src/lib/schema.ts";

const rows = await db
  .select({
    id: videos.id,
    title: videos.title,
    sourceUrl: videos.sourceUrl,
    thumbnail: videos.thumbnail,
    duration: videos.duration,
  })
  .from(videos);

const cats = await db.select().from(videoCategories);
const byVideo = new Map<string, string[]>();
for (const row of cats) {
  const list = byVideo.get(row.videoId) ?? [];
  list.push(row.category);
  byVideo.set(row.videoId, list);
}

console.log(
  JSON.stringify(
    {
      count: rows.length,
      withClip: rows.filter((row) => row.sourceUrl.trim()).length,
      videos: rows.map((row) => ({
        ...row,
        categories: byVideo.get(row.id) ?? [],
      })),
    },
    null,
    2,
  ),
);

await client.end({ timeout: 5 });

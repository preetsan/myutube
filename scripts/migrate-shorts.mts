import { readFile } from "node:fs/promises";
import path from "node:path";

import { eq, sql } from "drizzle-orm";

import { parseUploadedAgo, parseViewCount } from "../src/lib/format.ts";
import { client, db } from "./db.mts";
import { videoCategories, videos } from "../src/lib/schema.ts";

type ShortRecord = {
  id: string;
  title: string;
  channelId: string;
  views: string;
  uploadedAgo: string;
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  description?: string;
  categories: string[];
};

const shorts = JSON.parse(
  await readFile(path.join(process.cwd(), "src", "data", "shorts.json"), "utf8"),
) as ShortRecord[];

await db.execute(sql`
  alter table videos
  add column if not exists is_short boolean not null default false
`);
await db.execute(sql`
  create index if not exists videos_is_short_idx
  on videos (is_short, uploaded_at)
`);

await db.execute(sql`
  update videos
  set is_short = true
  where id in (
    select video_id from video_categories where category = 'Shorts'
  )
`);

const existing = await db.select({ id: videos.id }).from(videos);
const ids = new Set(existing.map((row) => row.id));

for (const short of shorts) {
  const viewCount = parseViewCount(short.views);
  const uploadedAt = parseUploadedAgo(short.uploadedAgo);
  const description = short.description ?? short.thumbnailAlt;
  if (ids.has(short.id)) {
    await db
      .update(videos)
      .set({
        isShort: true,
        title: short.title,
        channelId: short.channelId,
        viewCount,
        uploadedAt,
        duration: short.duration,
        thumbnail: short.thumbnail,
        thumbnailAlt: short.thumbnailAlt,
        description,
      })
      .where(eq(videos.id, short.id));
  } else {
    await db.insert(videos).values({
      id: short.id,
      channelId: short.channelId,
      title: short.title,
      viewCount,
      uploadedAt,
      duration: short.duration,
      thumbnail: short.thumbnail,
      thumbnailAlt: short.thumbnailAlt,
      description,
      isShort: true,
    });
  }
  await db.delete(videoCategories).where(eq(videoCategories.videoId, short.id));
  await db.insert(videoCategories).values(
    short.categories.map((category) => ({ videoId: short.id, category })),
  );
}

const next = await db.execute<{ is_short: boolean; n: number }>(sql`
  select is_short, count(*)::int as n
  from videos
  group by is_short
  order by is_short
`);

console.log(JSON.stringify({ ok: true, shorts: shorts.length, counts: next }, null, 2));
await client.end({ timeout: 5 });

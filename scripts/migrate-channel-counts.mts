import { sql } from "drizzle-orm";

import { client, db } from "./db.mts";

const columns = await db.execute<{ column_name: string; data_type: string }>(sql`
  select column_name, data_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'channels'
    and column_name in ('video_count', 'videos', 'subscribers')
`);

const byName = new Map(columns.map((column) => [column.column_name, column.data_type]));
const videoCountType = byName.get("video_count");
const hasVideos = byName.has("videos");
const hasSubscribers = byName.has("subscribers");

if (videoCountType === "text" || videoCountType === "character varying") {
  await db.execute(sql`alter table channels add column if not exists video_count_int integer`);
  if (hasVideos) {
    await db.execute(sql`update channels set video_count_int = coalesce(videos, 0)`);
  } else {
    await db.execute(sql`
      update channels
      set video_count_int = coalesce(
        nullif(regexp_replace(video_count, '[^0-9]', '', 'g'), '')::integer,
        0
      )
    `);
  }
  await db.execute(sql`alter table channels drop column video_count`);
  await db.execute(sql`alter table channels rename column video_count_int to video_count`);
  await db.execute(sql`alter table channels alter column video_count set not null`);
}

if (hasVideos) {
  await db.execute(sql`alter table channels drop column if exists videos`);
}

if (hasSubscribers) {
  await db.execute(sql`alter table channels drop column if exists subscribers`);
}

const next = await db.execute<{ column_name: string; data_type: string }>(sql`
  select column_name, data_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'channels'
    and column_name in ('subscriber_count', 'video_count', 'videos', 'subscribers')
  order by column_name
`);

console.log(JSON.stringify({ ok: true, columns: next }, null, 2));
await client.end({ timeout: 5 });

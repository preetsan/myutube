import { sql } from "drizzle-orm";

import { parseUploadedAgo, parseViewCount } from "../src/lib/format.ts";
import { client, db } from "./db.mts";

const columns = await db.execute<{ column_name: string }>(sql`
  select column_name
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'videos'
    and column_name in ('views', 'uploaded_ago', 'view_count', 'uploaded_at')
`);
const names = new Set(columns.map((column) => column.column_name));

if (names.has("views") && !names.has("view_count")) {
  await db.execute(sql`alter table videos add column view_count integer`);
  const rows = await db.execute<{ id: string; views: string }>(sql`select id, views from videos`);
  for (const row of rows) {
    const count = parseViewCount(row.views);
    await db.execute(sql`update videos set view_count = ${count} where id = ${row.id}`);
  }
  await db.execute(sql`update videos set view_count = 0 where view_count is null`);
  await db.execute(sql`alter table videos alter column view_count set not null`);
  await db.execute(sql`alter table videos alter column view_count set default 0`);
  await db.execute(sql`alter table videos drop column views`);
}

if (names.has("uploaded_ago") && !names.has("uploaded_at")) {
  await db.execute(sql`alter table videos add column uploaded_at timestamptz`);
  const rows = await db.execute<{ id: string; uploaded_ago: string; created_at: Date }>(sql`
    select id, uploaded_ago, created_at from videos
  `);
  for (const row of rows) {
    const uploadedAt = parseUploadedAgo(row.uploaded_ago, new Date(row.created_at));
    await db.execute(sql`update videos set uploaded_at = ${uploadedAt.toISOString()}::timestamptz where id = ${row.id}`);
  }
  await db.execute(sql`update videos set uploaded_at = coalesce(created_at, now()) where uploaded_at is null`);
  await db.execute(sql`alter table videos alter column uploaded_at set not null`);
  await db.execute(sql`alter table videos alter column uploaded_at set default now()`);
  await db.execute(sql`alter table videos drop column uploaded_ago`);
}

const next = await db.execute<{ column_name: string; data_type: string }>(sql`
  select column_name, data_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'videos'
    and column_name in ('views', 'uploaded_ago', 'view_count', 'uploaded_at')
  order by column_name
`);

console.log(JSON.stringify({ ok: true, columns: next }, null, 2));
await client.end({ timeout: 5 });

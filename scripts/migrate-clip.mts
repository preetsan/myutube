import { sql } from "drizzle-orm";

import { CLIP_DIMENSIONS } from "../src/lib/schema.ts";
import { client, db } from "./db.mts";

await db.execute(sql`create extension if not exists vector with schema extensions`);
await db.execute(sql`create extension if not exists vector`);

await db.execute(sql`alter table videos add column if not exists description text not null default ''`);
await db.execute(sql`alter table videos add column if not exists thumbnail_embedding vector(512)`);
await db.execute(sql`alter table videos add column if not exists title_embedding vector(512)`);
await db.execute(sql`alter table videos add column if not exists description_embedding vector(512)`);

await db.execute(sql`
  update videos
  set description = thumbnail_alt
  where description = '' and thumbnail_alt <> ''
`);

await db.execute(sql`
  create index if not exists videos_thumbnail_embedding_hnsw
  on videos using hnsw (thumbnail_embedding vector_cosine_ops)
`);
await db.execute(sql`
  create index if not exists videos_title_embedding_hnsw
  on videos using hnsw (title_embedding vector_cosine_ops)
`);
await db.execute(sql`
  create index if not exists videos_description_embedding_hnsw
  on videos using hnsw (description_embedding vector_cosine_ops)
`);

const extensions = await db.execute(sql`select extname, nspname as schema
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where extname = 'vector'`);

console.log(
  JSON.stringify({
    extension: extensions,
    dimensions: CLIP_DIMENSIONS,
    columns: ["description", "thumbnail_embedding", "title_embedding", "description_embedding"],
  }),
);

await client.end({ timeout: 5 });

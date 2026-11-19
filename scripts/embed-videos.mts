import path from "node:path";
import { fileURLToPath } from "node:url";

import { isNull, or, sql } from "drizzle-orm";

import { videos } from "../src/lib/schema.ts";
import { embedVideoClip, vectorLiteral } from "./clip-embed.mts";
import { client, db } from "./db.mts";

export async function saveVideoEmbeddings(
  id: string,
  embeddings: {
    thumbnailEmbedding: number[];
    titleEmbedding: number[];
    descriptionEmbedding: number[];
  },
) {
  await db.execute(sql`
    update videos
    set
      thumbnail_embedding = ${sql.raw(vectorLiteral(embeddings.thumbnailEmbedding))},
      title_embedding = ${sql.raw(vectorLiteral(embeddings.titleEmbedding))},
      description_embedding = ${sql.raw(vectorLiteral(embeddings.descriptionEmbedding))}
    where id = ${id}
  `);
}

export async function embedAndStoreVideo(row: {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
}) {
  const embeddings = await embedVideoClip({
    title: row.title,
    description: row.description,
    thumbnail: row.thumbnail,
  });
  await saveVideoEmbeddings(row.id, embeddings);
  return embeddings;
}

async function main() {
  const force = process.argv.includes("--force");
  const rows = force
    ? await db
        .select({
          id: videos.id,
          title: videos.title,
          description: videos.description,
          thumbnail: videos.thumbnail,
        })
        .from(videos)
    : await db
        .select({
          id: videos.id,
          title: videos.title,
          description: videos.description,
          thumbnail: videos.thumbnail,
        })
        .from(videos)
        .where(
          or(
            isNull(videos.thumbnailEmbedding),
            isNull(videos.titleEmbedding),
            isNull(videos.descriptionEmbedding),
          ),
        );

  const updated = [];
  const failures = [];
  for (const row of rows) {
    try {
      await embedAndStoreVideo(row);
      updated.push(row.id);
    } catch (error) {
      failures.push({
        id: row.id,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  console.log(JSON.stringify({ model: "Xenova/clip-vit-base-patch32", updated, failures }, null, 2));
  await client.end({ timeout: 5 });
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] ?? "")) {
  await main();
}

import { and, eq, ne } from "drizzle-orm";

import { generateClip, SEEDANCE_MODEL } from "./seedance.mts";
import { client, db } from "./db.mts";
import { saveRemoteFile } from "./local-media.mts";
import { videos } from "../src/lib/schema.ts";

const argv = process.argv.slice(2);
const force = argv.includes("--force");
const idFlagIndex = argv.findIndex((arg) => arg === "--id");
const onlyId = idFlagIndex === -1 ? undefined : argv[idFlagIndex + 1];

const rows = onlyId
  ? await db.select().from(videos).where(eq(videos.id, onlyId))
  : force
    ? await db.select().from(videos).where(ne(videos.script, ""))
    : await db
        .select()
        .from(videos)
        .where(and(ne(videos.script, ""), eq(videos.sourceUrl, "")));

const queued = rows.filter((row) => row.script.trim() && row.thumbnail.startsWith("http"));
if (queued.length === 0) {
  console.log(JSON.stringify({ model: SEEDANCE_MODEL, rendered: [] }));
  await client.end({ timeout: 5 });
  process.exit(0);
}

console.log(
  JSON.stringify({
    model: SEEDANCE_MODEL,
    duration: "6",
    count: queued.length,
    ids: queued.map((row) => row.id),
  }),
);

const rendered = [];
for (const row of queued) {
  const remoteClip = await generateClip(row.script.trim(), row.thumbnail, row.id);
  const thumbnail = await saveRemoteFile(row.thumbnail, "thumbs", row.id, "jpg");
  const sourceUrl = await saveRemoteFile(remoteClip, "videos", row.id, "mp4");
  await db
    .update(videos)
    .set({ thumbnail, sourceUrl, duration: "0:06" })
    .where(eq(videos.id, row.id));
  rendered.push({ id: row.id, title: row.title, thumbnail, sourceUrl });
}

console.log(JSON.stringify({ model: SEEDANCE_MODEL, rendered }));
await client.end({ timeout: 5 });

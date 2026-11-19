import { readFile } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";

import { isRemoteUrl } from "../src/lib/media.ts";
import { channels, users, videos } from "../src/lib/schema.ts";
import { unsplash } from "./cat-media.mts";
import { client, db } from "./db.mts";
import { saveRemoteFile, type MediaKind } from "./local-media.mts";

const cache = new Map<string, string>();
const failures: { id: string; kind: string; url: string; error: string }[] = [];

async function localize(url: string, kind: MediaKind, id: string, fallbackExt: string) {
  const value = url.trim();
  if (!value) {
    return value;
  }
  if (!isRemoteUrl(value)) {
    return value;
  }
  const cached = cache.get(value);
  if (cached) {
    return cached;
  }
  try {
    const local = await saveRemoteFile(value, kind, id, fallbackExt);
    cache.set(value, local);
    return local;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push({ id, kind, url: value, error: message });
    return value;
  }
}

async function catalogPhotoIds() {
  const source = await readFile(path.join(process.cwd(), "src/lib/catalog.ts"), "utf8");
  return [...new Set([...source.matchAll(/photo\("([^"]+)"/g)].map((match) => match[1]))];
}

const catalogIds = await catalogPhotoIds();
const catalog = [];
for (const id of catalogIds) {
  const local = await localize(unsplash(id, "w=1600&h=900"), "catalog", id, "jpg");
  catalog.push({ id, local });
}

const userRows = await db.select({ id: users.id, avatar: users.avatar }).from(users);
const userUpdates = [];
for (const row of userRows) {
  const avatar = await localize(row.avatar, "avatars", row.id, "jpg");
  if (avatar !== row.avatar) {
    await db.update(users).set({ avatar }).where(eq(users.id, row.id));
    userUpdates.push({ id: row.id, avatar });
  }
}

const channelRows = await db
  .select({
    id: channels.id,
    avatar: channels.avatar,
    banner: channels.banner,
  })
  .from(channels);
const channelUpdates = [];
for (const row of channelRows) {
  const avatar = await localize(row.avatar, "avatars", row.id, "jpg");
  const banner = await localize(row.banner, "banners", row.id, "jpg");
  if (avatar !== row.avatar || banner !== row.banner) {
    await db.update(channels).set({ avatar, banner }).where(eq(channels.id, row.id));
    channelUpdates.push({ id: row.id, avatar, banner });
  }
}

const videoRows = await db
  .select({
    id: videos.id,
    thumbnail: videos.thumbnail,
    sourceUrl: videos.sourceUrl,
  })
  .from(videos);
const videoUpdates = [];
for (const row of videoRows) {
  const thumbnail = await localize(row.thumbnail, "thumbs", row.id, "jpg");
  const sourceUrl = await localize(row.sourceUrl, "videos", row.id, "mp4");
  if (thumbnail !== row.thumbnail || sourceUrl !== row.sourceUrl) {
    await db.update(videos).set({ thumbnail, sourceUrl }).where(eq(videos.id, row.id));
    videoUpdates.push({ id: row.id, thumbnail, sourceUrl });
  }
}

console.log(
  JSON.stringify(
    {
      catalog: catalog.length,
      users: userUpdates.length,
      channels: channelUpdates.length,
      videos: videoUpdates.length,
      files: cache.size,
      failures,
    },
    null,
    2,
  ),
);

await client.end({ timeout: 5 });

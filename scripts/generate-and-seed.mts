import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { sql } from "drizzle-orm";

import { CATEGORIES } from "../src/lib/catalog.ts";
import { catalogEmail, CURRENT_USER_ID } from "../src/lib/constants.ts";
import { parseUploadedAgo, parseViewCount } from "../src/lib/format.ts";
import { CAT_PHOTOS, formatCount, slugify, unsplash } from "./cat-media.mts";
import { client, db } from "./db.mts";
import {
  channels,
  comments,
  subscriptions,
  users,
  videoCategories,
  videos,
} from "../src/lib/schema.ts";

const FAL_URL = "https://fal.run/fal-ai/any-llm";
const FAL_MODEL = "google/gemini-2.5-flash";
const SHORTS_CHANNEL_IDS = [
  "happycatstv",
  "kitty-corner",
  "meow-planet",
  "cat-life-daily",
  "whisker-world",
] as const;
const VIDEO_CATEGORY_OPTIONS = CATEGORIES.filter((item) => item !== "All" && item !== "Shorts");

type FalUser = { id?: string; name: string; handle: string };
type FalChannel = {
  id?: string;
  ownerId?: string;
  name: string;
  handle: string;
  tagline: string;
  subscriberCount: string;
  verified?: boolean;
  live?: boolean;
  lastUploadDays?: number;
};
type FalVideo = {
  id?: string;
  channelId: string;
  title: string;
  views?: string;
  uploadedAgo: string;
  duration: string;
  thumbnailAlt: string;
  categories?: string[];
  live?: boolean;
  overlay?: string | null;
};
type FalComment = {
  videoId: string;
  authorId: string;
  body: string;
  postedAgo: string;
};
type FalCatalog = {
  users?: FalUser[];
  channels?: FalChannel[];
  videos?: FalVideo[];
  comments?: FalComment[];
  subscriptions?: { userId: string; channelId: string }[];
};

function falKey() {
  const key = (process.env.FAL_KEY ?? process.env.FAL_API_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!key) {
    throw new Error("FAL_KEY is not set in the environment file");
  }
  return key;
}

function parseJsonObject(text: string): FalCatalog {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : trimmed;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("fal.ai response did not include a JSON object");
  }
  return JSON.parse(raw.slice(start, end + 1)) as FalCatalog;
}

async function falGenerate(prompt: string, maxTokens: number, attempt = 1): Promise<FalCatalog> {
  const response = await fetch(FAL_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: FAL_MODEL,
      prompt,
      system_prompt:
        "You generate synthetic cat-themed YouTube catalog data. Reply with a single compact JSON object only. No markdown, no trailing commentary.",
      temperature: 0.8,
      max_tokens: maxTokens,
      reasoning: false,
      priority: "throughput",
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`fal.ai request failed (${response.status}): ${detail}`);
  }
  const payload = (await response.json()) as { output?: string; error?: string };
  if (payload.error) {
    throw new Error("fal.ai returned an error");
  }
  if (!payload.output) {
    throw new Error("fal.ai returned an empty output");
  }
  try {
    return parseJsonObject(payload.output);
  } catch (error) {
    if (attempt >= 2) {
      throw error;
    }
    return falGenerate(
      `The previous JSON was invalid. Return the same data as valid compact JSON only.\nRequest:\n${prompt}`,
      maxTokens,
      attempt + 1,
    );
  }
}

async function generateCatalog(): Promise<FalCatalog> {
  const people = await falGenerate(
    `Create JSON for a cat video site called myutube.
Include:
- users: 16 people. One MUST be {"id":"${CURRENT_USER_ID}","name":"Riley","handle":"@riley"}. Others are channel owners or commenters with unique kebab-case ids, human names, and @handles.
- channels: 12 cat channels. Five MUST use ids ${SHORTS_CHANNEL_IDS.join(", ")}. Riley (id ${CURRENT_USER_ID}) owns exactly one channel. Other channels are owned by matching user ids. Each channel has name, handle, tagline (short), subscriberCount (integer 50 to 28000000), verified (bool), live (bool), lastUploadDays (1-40).
- subscriptions: 10 rows where userId is "${CURRENT_USER_ID}" and channelId is a generated channel Riley does not own.
Return {"users":[],"channels":[],"subscriptions":[]}.`,
    4096,
  );

  const channelIds = (people.channels ?? [])
    .map((channel) => slugify(channel.id || channel.name))
    .filter(Boolean)
    .join(", ");
  const userIds = (people.users ?? [])
    .map((user) => slugify(user.id || user.handle || user.name))
    .filter(Boolean)
    .join(", ");

  const videoPrompt = (part: 1 | 2) =>
    `Create JSON for 16 unique long-form cat videos and 2 comments each (32 comments) for myutube. This is part ${part} of 2. Use new kebab-case video ids not used before.
Use only these channel ids: ${channelIds}.
Use only these user ids as comment authors: ${userIds}.
Each video: title, channelId, views like "12M views", uploadedAgo, duration mm:ss (3:00-18:00), thumbnailAlt, categories (1-3 from ${VIDEO_CATEGORY_OPTIONS.join(", ")}), live rarely true, overlay optional or null.
Each comment: videoId, authorId, body, postedAgo.
Return {"videos":[],"comments":[]}.`;

  const mediaA = await falGenerate(videoPrompt(1), 4096);
  const mediaB = await falGenerate(videoPrompt(2), 4096);

  return {
    users: people.users ?? [],
    channels: people.channels ?? [],
    subscriptions: people.subscriptions ?? [],
    videos: [...(mediaA.videos ?? []), ...(mediaB.videos ?? [])],
    comments: [...(mediaA.comments ?? []), ...(mediaB.comments ?? [])],
  };
}

function uniqueId(base: string, used: Set<string>) {
  let id = slugify(base) || "item";
  let n = 2;
  while (used.has(id)) {
    id = `${slugify(base)}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function normalize(catalog: FalCatalog) {
  const userIds = new Set<string>();
  const userRows = [
    {
      id: CURRENT_USER_ID,
      name: "Riley",
      email: catalogEmail(CURRENT_USER_ID),
      handle: "@riley",
      avatar: unsplash(CAT_PHOTOS[0], "w=256&h=256"),
      admin: true,
    },
  ];
  userIds.add(CURRENT_USER_ID);

  for (const user of catalog.users ?? []) {
    const id = uniqueId(user.id || user.handle || user.name, userIds);
    if (id === CURRENT_USER_ID) {
      continue;
    }
    userRows.push({
      id,
      name: user.name.trim() || "Cat Fan",
      email: catalogEmail(id),
      handle: user.handle.startsWith("@") ? user.handle : `@${slugify(user.handle || user.name)}`,
      avatar: unsplash(CAT_PHOTOS[userRows.length % CAT_PHOTOS.length], "w=256&h=256"),
    });
  }

  const channelIds = new Set<string>();
  const channelRows = (catalog.channels ?? []).slice(0, 12).map((channel, index) => {
    const preferred = SHORTS_CHANNEL_IDS[index];
    const id =
      preferred && !channelIds.has(preferred)
        ? (channelIds.add(preferred), preferred)
        : uniqueId(channel.id || channel.name, channelIds);
    const requestedOwner = channel.ownerId ? slugify(channel.ownerId) : "";
    const ownerId = userIds.has(requestedOwner)
      ? requestedOwner
      : (userRows[Math.min(index + 1, userRows.length - 1)]?.id ?? CURRENT_USER_ID);
    const subscriberCount = Math.max(50, Number(channel.subscriberCount) || 12_000);
    const videoEstimate = 0;
    return {
      id,
      ownerId,
      name: channel.name.trim() || `Cat Channel ${index + 1}`,
      handle: channel.handle.startsWith("@") ? channel.handle : `@${slugify(channel.handle || channel.name)}`,
      avatar: unsplash(CAT_PHOTOS[index % CAT_PHOTOS.length], "w=256&h=256"),
      banner: unsplash(CAT_PHOTOS[index % CAT_PHOTOS.length], "w=1600&h=400"),
      tagline: channel.tagline.trim() || "Daily cats",
      subscriberCount,
      videoCount: videoEstimate,
      lastUploadDays: Math.max(1, Number(channel.lastUploadDays) || 4),
      verified: Boolean(channel.verified),
      live: Boolean(channel.live),
    };
  });

  if (channelRows.length === 0) {
    throw new Error("fal.ai did not return any channels");
  }

  for (const channel of channelRows) {
    if (!userIds.has(channel.ownerId)) {
      channel.ownerId = CURRENT_USER_ID;
    }
  }
  const hasRileyChannel = channelRows.some((channel) => channel.ownerId === CURRENT_USER_ID);
  if (!hasRileyChannel) {
    channelRows[Math.min(5, channelRows.length - 1)].ownerId = CURRENT_USER_ID;
  }

  const channelIdList = channelRows.map((channel) => channel.id);
  const videoIds = new Set<string>();
  const videoRows = (catalog.videos ?? []).slice(0, 32).map((video, index) => {
    const channelId = channelIdList.includes(video.channelId)
      ? video.channelId
      : channelIdList[index % channelIdList.length];
    const categories = (video.categories ?? [])
      .map(String)
      .filter((item) => VIDEO_CATEGORY_OPTIONS.includes(item as (typeof VIDEO_CATEGORY_OPTIONS)[number]));
    return {
      id: uniqueId(video.id || video.title, videoIds),
      channelId,
      title: video.title.trim() || `Cat clip ${index + 1}`,
      viewCount: parseViewCount(video.views?.trim() || `${formatCount(12000 + index * 17000)} views`),
      uploadedAt: parseUploadedAgo(video.uploadedAgo.trim() || `${(index % 11) + 1} weeks ago`),
      duration: video.duration.trim() || `${4 + (index % 9)}:${String((index * 7) % 60).padStart(2, "0")}`,
      thumbnail: unsplash(CAT_PHOTOS[index % CAT_PHOTOS.length], "w=1280&h=720"),
      thumbnailAlt: video.thumbnailAlt.trim() || "A cat looking at the camera",
      description: video.thumbnailAlt.trim() || "A cat looking at the camera",
      live: Boolean(video.live),
      overlay: video.overlay ? String(video.overlay) : null,
      categories: categories.length > 0 ? categories : [VIDEO_CATEGORY_OPTIONS[index % VIDEO_CATEGORY_OPTIONS.length]],
    };
  });

  if (videoRows.length === 0) {
    throw new Error("fal.ai did not return any videos");
  }
  while (videoRows.length < 32) {
    const source = videoRows[videoRows.length % videoRows.length];
    const extra = videoRows.length + 1;
    videoRows.push({
      ...source,
      id: uniqueId(`${source.id}-take-${extra}`, videoIds),
      title: `${source.title} (cut ${extra})`,
      overlay: null,
      live: false,
    });
  }

  const videosByChannel = new Map<string, number>();
  for (const video of videoRows) {
    videosByChannel.set(video.channelId, (videosByChannel.get(video.channelId) ?? 0) + 1);
  }
  for (const channel of channelRows) {
    const count = videosByChannel.get(channel.id) ?? 0;
    channel.videoCount = count;
  }

  const commentRows = (catalog.comments ?? [])
    .filter((item) => videoIds.has(item.videoId) && userIds.has(slugify(item.authorId)))
    .map((item) => ({
      videoId: item.videoId,
      authorId: slugify(item.authorId),
      body: item.body.trim() || "So cute!",
      postedAgo: item.postedAgo.trim() || "1 week ago",
    }));

  const videoIdList = [...videoIds];
  if (commentRows.length < videoRows.length * 2) {
    for (const video of videoRows) {
      const have = commentRows.filter((item) => item.videoId === video.id).length;
      for (let i = have; i < 2; i += 1) {
        commentRows.push({
          videoId: video.id,
          authorId: userRows[(videoIdList.indexOf(video.id) + i) % userRows.length].id,
          body: i === 0 ? `Need more ${video.title.toLowerCase()}.` : "The comments section is purring.",
          postedAgo: i === 0 ? "4 days ago" : "2 weeks ago",
        });
      }
    }
  }

  const rileyOwned = new Set(channelRows.filter((channel) => channel.ownerId === CURRENT_USER_ID).map((channel) => channel.id));
  const subscriptionRows = (catalog.subscriptions ?? [])
    .filter((item) => item.userId === CURRENT_USER_ID && channelIds.has(item.channelId) && !rileyOwned.has(item.channelId))
    .map((item) => ({ userId: CURRENT_USER_ID, channelId: item.channelId }));
  const seen = new Set(subscriptionRows.map((item) => item.channelId));
  for (const channel of channelRows) {
    if (subscriptionRows.length >= 10) {
      break;
    }
    if (rileyOwned.has(channel.id) || seen.has(channel.id)) {
      continue;
    }
    seen.add(channel.id);
    subscriptionRows.push({ userId: CURRENT_USER_ID, channelId: channel.id });
  }

  return { userRows, channelRows, videoRows, commentRows, subscriptionRows };
}

async function replaceCatalog(data: ReturnType<typeof normalize>) {
  await db.delete(comments);
  await db.delete(videoCategories);
  await db.delete(subscriptions);
  await db.delete(videos);
  await db.delete(channels);
  await db.delete(users);

  await db.insert(users).values(data.userRows);
  await db.insert(channels).values(data.channelRows);
  await db.insert(videos).values(
    data.videoRows.map(({ categories: _categories, ...video }) => video),
  );
  await db.insert(videoCategories).values(
    data.videoRows.flatMap((video) =>
      video.categories.map((category) => ({ videoId: video.id, category })),
    ),
  );
  if (data.subscriptionRows.length > 0) {
    await db.insert(subscriptions).values(data.subscriptionRows);
  }
  await db.insert(comments).values(data.commentRows);
}

const catalog = await generateCatalog();
const normalized = normalize(catalog);
await mkdir(path.join(process.cwd(), "data"), { recursive: true });
await writeFile(
  path.join(process.cwd(), "data", "generated-catalog.json"),
  JSON.stringify(
    {
      users: normalized.userRows.length,
      channels: normalized.channelRows.length,
      videos: normalized.videoRows.length,
      comments: normalized.commentRows.length,
      subscriptions: normalized.subscriptionRows.length,
      sampleTitles: normalized.videoRows.slice(0, 5).map((video) => video.title),
    },
    null,
    2,
  ),
);
await replaceCatalog(normalized);

const totals = await db.execute(sql`
  select
    (select count(*)::int from users) as users,
    (select count(*)::int from channels) as channels,
    (select count(*)::int from videos) as videos,
    (select count(*)::int from video_categories) as video_categories,
    (select count(*)::int from subscriptions) as subscriptions,
    (select count(*)::int from comments) as comments
`);

console.log(
  JSON.stringify({
    model: FAL_MODEL,
    inserted: {
      users: normalized.userRows.length,
      channels: normalized.channelRows.length,
      videos: normalized.videoRows.length,
      comments: normalized.commentRows.length,
      subscriptions: normalized.subscriptionRows.length,
    },
    totals: Array.isArray(totals) ? totals[0] : totals,
  }),
);

await client.end({ timeout: 5 });

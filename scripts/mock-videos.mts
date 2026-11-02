import { eq } from "drizzle-orm";
import { z } from "zod";

import { CATEGORIES } from "../src/lib/catalog.ts";
import { CURRENT_USER_ID } from "../src/lib/constants.ts";
import { formatCount, slugify } from "./cat-media.mts";
import { client, db } from "./db.mts";
import { generateClip, SEEDANCE_MODEL } from "./seedance.mts";
import { channels, videoCategories, videos } from "../src/lib/schema.ts";

const FAL_URL = "https://fal.run/openrouter/router";
const FAL_MODEL = "google/gemini-3.5-flash";
const SEEDREAM_URL = "https://fal.run/bytedance/seedream/v5/lite/text-to-image";
const VIDEO_DURATION = "0:06";
const VIDEO_CATEGORY_OPTIONS = CATEGORIES.filter((item) => item !== "All" && item !== "Shorts");

function asText(value: unknown) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === "object") {
          return Object.values(item)
            .map((part) => String(part ?? "").trim())
            .filter(Boolean)
            .join(" — ");
        }
        return String(item ?? "").trim();
      })
      .filter(Boolean)
      .join("\n");
  }
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, part]) => `${key}: ${String(part ?? "").trim()}`)
      .join("\n");
  }
  return String(value ?? "").trim();
}

function asStringList(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? "").trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

const mockVideoSchema = z
  .object({
    id: z.unknown().optional(),
    title: z.unknown().optional(),
    name: z.unknown().optional(),
    script: z.unknown().optional(),
    style: z.unknown().optional(),
    story: z.unknown().optional(),
    storyType: z.unknown().optional(),
    story_type: z.unknown().optional(),
    thumbnailPrompt: z.unknown().optional(),
    thumbnail_prompt: z.unknown().optional(),
    thumbnailAlt: z.unknown().optional(),
    thumbnail_alt: z.unknown().optional(),
    categories: z.unknown().optional(),
  })
  .transform((video) => ({
    id: asText(video.id) || asText(video.title) || asText(video.name),
    title: asText(video.title) || asText(video.name),
    script: asText(video.script),
    style: asText(video.style),
    story: asText(video.story) || asText(video.storyType) || asText(video.story_type),
    thumbnailPrompt: asText(video.thumbnailPrompt) || asText(video.thumbnail_prompt),
    thumbnailAlt: asText(video.thumbnailAlt) || asText(video.thumbnail_alt),
    categories: asStringList(video.categories),
  }))
  .pipe(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      script: z.string().min(1),
      style: z.string().min(1),
      story: z.string().min(1),
      thumbnailPrompt: z.string().min(1),
      thumbnailAlt: z.string().min(1),
      categories: z.array(z.string()),
    }),
  );

const mockVideoCatalogSchema = z.object({
  videos: z.array(mockVideoSchema).min(1),
});

function falKey() {
  const key = (process.env.FAL_KEY ?? process.env.FAL_API_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!key) {
    throw new Error("FAL_KEY is not set in the environment file");
  }
  return key;
}

function parseCount(argv: string[]) {
  const raw = argv.find((arg) => /^\d+$/.test(arg));
  const n = raw ? Number.parseInt(raw, 10) : 1;
  if (!Number.isFinite(n) || n < 1) {
    throw new Error("Count must be a positive integer");
  }
  return n;
}

function parseChannelFlag(argv: string[]) {
  const index = argv.findIndex((arg) => arg === "--channel");
  if (index === -1) {
    return undefined;
  }
  return argv[index + 1];
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : trimmed;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("fal.ai response did not include a JSON object");
  }
  return JSON.parse(raw.slice(start, end + 1)) as unknown;
}

async function falGenerate(count: number) {
  const response = await fetch(FAL_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: FAL_MODEL,
      reasoning: true,
      temperature: 1,
      max_tokens: 2048,
      system_prompt:
        "You write synthetic funny cat short-video catalog data. Reply with a single JSON object only. No markdown and no image URLs.",
      prompt: `Create JSON for ${count} original 5-second funny cat video(s) for myutube.
Each video must include: kebab-case id, title (YouTube-style name), script, style, story, thumbnailPrompt, thumbnailAlt, categories.
script is a timed 5-second shoot script (beats at 0s, 2s, 4s, and a punchline at 5s). Funny, visual, no dialogue walls.
Vary style across the batch from photorealism to anime (also cinematic, clay, watercolor, pixel art, 3D, comic as needed). Do not repeat the same style if count > 1.
Vary story across slice of life to medieval fantasy (also sci-fi, heist, sports, cooking, office, noir as needed). Do not repeat the same story type if count > 1.
thumbnailPrompt is a detailed 16:9 still of the funniest frame: match style, include the cat, no text, no logos, no watermark, no letterboxing.
thumbnailAlt is a short accessibility sentence.
categories: 1-2 values from ${VIDEO_CATEGORY_OPTIONS.join(", ")}. Prefer Funny Cats.
Do not include thumbnail URLs.
Return {"videos":[]}.`,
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
  const parsed = extractJsonObject(payload.output);
  const result = mockVideoCatalogSchema.safeParse(parsed);
  if (!result.success) {
    const record = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    const firstVideo =
      Array.isArray(record.videos) && record.videos[0] && typeof record.videos[0] === "object"
        ? Object.keys(record.videos[0] as object).join(",")
        : "";
    throw new Error(
      `Invalid video JSON (${result.error.issues[0]?.message ?? "zod"}). keys=${Object.keys(record).join(",")} video0=${firstVideo}`,
    );
  }
  return result.data;
}

async function generateThumbnail(prompt: string) {
  const response = await fetch(SEEDREAM_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: "landscape_16_9",
      num_images: 1,
      max_images: 1,
      sequential_image_generation: "disabled",
      output_format: "jpeg",
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Seedream request failed (${response.status}): ${detail}`);
  }
  const payload = (await response.json()) as { images?: { url?: string }[] };
  const url = payload.images?.[0]?.url;
  if (!url) {
    throw new Error("Seedream returned no image URL");
  }
  return url;
}

function uniqueId(base: string, used: Set<string>) {
  let id = slugify(base) || "cat-short";
  let n = 2;
  while (used.has(id)) {
    id = `${slugify(base)}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function pickCategories(raw: string[], index: number) {
  const allowed = new Set<string>(VIDEO_CATEGORY_OPTIONS);
  const selected = raw.map((item) => item.trim()).filter((item) => allowed.has(item));
  if (selected.length > 0) {
    return [...new Set(selected)].slice(0, 2);
  }
  return ["Funny Cats", VIDEO_CATEGORY_OPTIONS[index % VIDEO_CATEGORY_OPTIONS.length]].slice(
    0,
    index % 2 === 0 ? 1 : 2,
  );
}

async function resolveChannel(channelFlag?: string) {
  if (channelFlag) {
    const [row] = await db.select().from(channels).where(eq(channels.id, channelFlag)).limit(1);
    if (!row) {
      throw new Error(`Channel ${channelFlag} was not found`);
    }
    return row;
  }
  const owned = await db.select().from(channels).where(eq(channels.ownerId, CURRENT_USER_ID)).limit(1);
  if (owned[0]) {
    return owned[0];
  }
  throw new Error(`No channel owned by ${CURRENT_USER_ID}. Pass --channel <id>.`);
}

const argv = process.argv.slice(2);
const count = parseCount(argv);
const channel = await resolveChannel(parseChannelFlag(argv));
const catalog = await falGenerate(count);

const existing = await db.select({ id: videos.id }).from(videos);
const usedIds = new Set(existing.map((row) => row.id));
const videoRows = [];

for (const [index, video] of catalog.videos.slice(0, count).entries()) {
  const thumbnail = await generateThumbnail(video.thumbnailPrompt.trim());
  const views = 800 + index * 1700 + Math.floor(Math.random() * 4000);
  videoRows.push({
    id: uniqueId(video.id || video.title, usedIds),
    channelId: channel.id,
    title: video.title.trim(),
    views: `${formatCount(views)} views`,
    uploadedAgo: "1 day ago",
    duration: VIDEO_DURATION,
    thumbnail,
    thumbnailAlt: video.thumbnailAlt.trim(),
    script: `Style: ${video.style.trim()}\nStory: ${video.story.trim()}\n\n${video.script.trim()}`,
    sourceUrl: "",
    live: false,
    overlay: null,
    categories: pickCategories(video.categories, index),
    style: video.style.trim(),
    story: video.story.trim(),
  });
}

if (videoRows.length === 0) {
  throw new Error("No videos were generated");
}

await db.insert(videos).values(
  videoRows.map(({ categories: _categories, style: _style, story: _story, ...row }) => row),
);
await db.insert(videoCategories).values(
  videoRows.flatMap((video) =>
    video.categories.map((category) => ({ videoId: video.id, category })),
  ),
);

for (const video of videoRows) {
  const sourceUrl = await generateClip(video.script, video.thumbnail);
  video.sourceUrl = sourceUrl;
  await db.update(videos).set({ sourceUrl, duration: VIDEO_DURATION }).where(eq(videos.id, video.id));
}

const nextCount = channel.videos + videoRows.length;
await db
  .update(channels)
  .set({
    videos: nextCount,
    videoCount: `${nextCount} videos`,
    lastUploadDays: 1,
  })
  .where(eq(channels.id, channel.id));

console.log(
  JSON.stringify({
    model: FAL_MODEL,
    imageModel: "bytedance/seedream/v5/lite/text-to-image",
    videoModel: SEEDANCE_MODEL,
    channelId: channel.id,
    requested: count,
    inserted: videoRows.map((video) => ({
      id: video.id,
      title: video.title,
      style: video.style,
      story: video.story,
      thumbnail: video.thumbnail,
      sourceUrl: video.sourceUrl,
    })),
  }),
);

await client.end({ timeout: 5 });

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { eq, inArray } from "drizzle-orm";

import { CATEGORIES } from "../src/lib/catalog.ts";
import { CURRENT_USER_ID } from "../src/lib/constants.ts";
import { parseUploadedAgo, parseViewCount } from "../src/lib/format.ts";
import { slugify } from "./cat-media.mts";
import { client, db } from "./db.mts";
import { embedAndStoreVideo } from "./embed-videos.mts";
import { falKey, generateThumbnail, SEEDREAM_MODEL } from "./fal-images.mts";
import { saveRemoteFile } from "./local-media.mts";
import { generateClip, SEEDANCE_MODEL } from "./seedance.mts";
import { channels, videoCategories, videos } from "../src/lib/schema.ts";

const VIDEO_DURATION = "0:06";
const SEEDANCE_USD_PER_SEC = 0.2419;
const SEEDREAM_USD_PER_IMAGE = 0.03;
const CLIP_SECONDS = 6;
const SHOWCASE_CATEGORIES = CATEGORIES.filter((item) => item !== "All" && item !== "Shorts");
const SHORTS_PATH = path.join(process.cwd(), "src", "data", "shorts.json");

const argv = process.argv.slice(2);
const dryRun = argv.includes("--dry-run");
const force = argv.includes("--force");
const trim = argv.includes("--trim");
const skipShorts = argv.includes("--skip-shorts");
const shortsOnly = argv.includes("--shorts-only");

type ShortRecord = {
  id: string;
  title: string;
  channelId: string;
  views: string;
  uploadedAgo: string;
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  categories: string[];
};

const SHORT_SPECS: Omit<ShortRecord, "thumbnail">[] = [
  {
    id: "little-jumper",
    title: "Little Jumper!",
    channelId: "kitty-corner",
    views: "3.2M",
    uploadedAgo: "2 weeks ago",
    duration: "0:15",
    thumbnailAlt: "Kitten reaching up toward a toy",
    categories: ["Shorts", "Playtime", "Kittens"],
  },
  {
    id: "pure-happiness",
    title: "Pure Happiness",
    channelId: "happycatstv",
    views: "5.1M",
    uploadedAgo: "1 month ago",
    duration: "0:18",
    thumbnailAlt: "Happy orange cat looking up",
    categories: ["Shorts", "Adorable", "Funny Cats"],
  },
  {
    id: "peek-a-boo",
    title: "Peek-a-boo!",
    channelId: "cat-life-daily",
    views: "2.8M",
    uploadedAgo: "3 weeks ago",
    duration: "0:14",
    thumbnailAlt: "Cat peeking out of a cardboard box",
    categories: ["Shorts", "Funny Cats", "Playtime"],
  },
  {
    id: "flying-kitty",
    title: "Flying Kitty!",
    channelId: "whisker-world",
    views: "4.6M",
    uploadedAgo: "1 month ago",
    duration: "0:17",
    thumbnailAlt: "Cat leaping through the air",
    categories: ["Shorts", "Playtime"],
  },
  {
    id: "duck-cat",
    title: "Duck Cat!",
    channelId: "meow-planet",
    views: "3.9M",
    uploadedAgo: "2 months ago",
    duration: "0:16",
    thumbnailAlt: "Cat wearing a yellow hood",
    categories: ["Shorts", "Funny Cats", "Compilation"],
  },
];

const VIDEO_SPECS: Record<
  string,
  {
    id: string;
    title: string;
    description: string;
    script: string;
    style: string;
    story: string;
    thumbnailPrompt: string;
    thumbnailAlt: string;
  }
> = {
  Live: {
    id: "live-windowsill-siesta",
    title: "LIVE: Windowsill Siesta with Street Sounds",
    description: "A fluffy cat dozes on a sunny windowsill while the city murmurs below. Soft blinks, slow tail flicks, no jump-scares.",
    script: "0s: cat curled in a sunbeam, ears twitch to a distant bus. 2s: slow blink at the camera. 4s: a leaf taps the glass. 6s: cat yawns like a lion and resettles.",
    style: "cinematic",
    story: "slice of life",
    thumbnailPrompt: "Cinematic 16:9 still of an orange tabby napping on a sunlit windowsill, city bokeh outside, photoreal, no text, no logos, no watermark.",
    thumbnailAlt: "Orange tabby sleeping on a sunny windowsill",
  },
  Kittens: {
    id: "kitten-first-cardboard-fort",
    title: "Kitten Discovers the Cardboard Fort",
    description: "A tiny kitten meets a cardboard box like it is a castle. Wobbly steps, big eyes, one victorious pounce.",
    script: "0s: kitten peeks around a cardboard flap. 2s: pounces in and vanishes. 4s: pops out the other side. 6s: sits proud with a paper scrap on its head.",
    style: "photorealism",
    story: "coming of age",
    thumbnailPrompt: "Photoreal 16:9 still of a gray kitten peeking from a cardboard box, wide eyes, indoor daylight, no text, no logos, no watermark.",
    thumbnailAlt: "Gray kitten peeking out of a cardboard box",
  },
  Relaxing: {
    id: "rainy-afternoon-purr-loop",
    title: "Rainy Afternoon Purr Loop",
    description: "A cream cat loafs beside a rainy window. Thunder is distant. The whole clip is one long exhale.",
    script: "0s: rain streaks on glass, cat loafing. 2s: slow blink. 4s: chest rises with a visible purr. 6s: one paw kneads a blanket and stills.",
    style: "watercolor",
    story: "cozy",
    thumbnailPrompt: "Watercolor 16:9 still of a cream cat loafing by a rainy window, soft blanket, calm light, no text, no logos, no watermark.",
    thumbnailAlt: "Cream cat loafing beside a rainy window",
  },
  "Cat Care": {
    id: "gentle-brush-sunday",
    title: "Sunday Brush: She Chooses the Brush",
    description: "A longhair cat leans into a soft brush, then steals it. Grooming as comedy, still gentle.",
    script: "0s: brush approaches a longhair cat. 2s: cat leans in blissfully. 4s: cat grabs the brush. 6s: cat grooms the human's sleeve instead.",
    style: "3D",
    story: "care",
    thumbnailPrompt: "3D 16:9 still of a fluffy longhair cat leaning into a wooden brush, warm indoor light, no text, no logos, no watermark.",
    thumbnailAlt: "Fluffy cat leaning into a grooming brush",
  },
  Playtime: {
    id: "ribbon-heist-in-six-seconds",
    title: "Ribbon Heist in Six Seconds",
    description: "Two cats argue over a ribbon, then cooperate for one chaotic leap. Playtime with a tiny heist beat.",
    script: "0s: ribbon on the floor, two cats freeze. 2s: both sprint. 4s: midair tangle. 6s: they land sharing the ribbon like treasure.",
    style: "comic",
    story: "heist",
    thumbnailPrompt: "Comic-style 16:9 still of two cats mid-pounce on a red ribbon, dynamic motion, no text, no logos, no watermark.",
    thumbnailAlt: "Two cats pouncing on a red ribbon",
  },
  Adorable: {
    id: "toe-bean-close-up",
    title: "Official Inspection of the Toe Beans",
    description: "A camera-level close-up of a kitten presenting one perfect paw, then a tiny lick of approval.",
    script: "0s: kitten sits, lifts one paw. 2s: beans fill the frame. 4s: kitten sniffs the paw. 6s: tiny lick and a head tilt.",
    style: "photorealism",
    story: "portrait",
    thumbnailPrompt: "Photoreal 16:9 close-up of a kitten showing pink toe beans, soft studio light, no text, no logos, no watermark.",
    thumbnailAlt: "Kitten holding up a paw with pink toe beans",
  },
  Compilation: {
    id: "four-beat-cat-variety",
    title: "Four Beats: Box, Zoomies, Loaf, Collapse",
    description: "A mini compilation: box dive, hallway zoomies, perfect loaf, dramatic flop. Four jokes, six seconds.",
    script: "0s: cat dives into a box. 2s: hallway zoomies blur. 4s: instant loaf on a laptop. 6s: dramatic side flop and blink.",
    style: "pixel art",
    story: "compilation",
    thumbnailPrompt: "Pixel-art 16:9 still of four mini cat poses in one frame: box, sprint, loaf, flop, no text, no logos, no watermark.",
    thumbnailAlt: "Four small pixel-art cats in different poses",
  },
};

function draftForCategory(category: string) {
  const draft = VIDEO_SPECS[category];
  if (!draft) {
    throw new Error(`No showcase spec for category ${category}`);
  }
  return draft;
}

function uniqueId(base: string, used: Set<string>) {
  let id = slugify(base) || "cat-clip";
  let n = 2;
  while (used.has(id)) {
    id = `${slugify(base)}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function estimateUsd(clipCount: number, imageCount: number) {
  const clips = clipCount * CLIP_SECONDS * SEEDANCE_USD_PER_SEC;
  const images = imageCount * SEEDREAM_USD_PER_IMAGE;
  return {
    clips: Number(clips.toFixed(2)),
    images: Number(images.toFixed(2)),
    total: Number((clips + images).toFixed(2)),
  };
}

async function recountChannelVideos() {
  const allChannels = await db.select({ id: channels.id }).from(channels);
  for (const channel of allChannels) {
    const owned = await db.select({ id: videos.id }).from(videos).where(eq(videos.channelId, channel.id));
    await db.update(channels).set({ videoCount: owned.length }).where(eq(channels.id, channel.id));
  }
}

const existingVideos = await db.select().from(videos);
const existingCats = await db.select().from(videoCategories);
const catsByVideo = new Map<string, string[]>();
for (const row of existingCats) {
  const list = catsByVideo.get(row.videoId) ?? [];
  list.push(row.category);
  catsByVideo.set(row.videoId, list);
}

const usedIds = new Set(existingVideos.map((row) => row.id));
const keepIds = new Set<string>();
const toGenerate: string[] = [];
const reused: { category: string; id: string }[] = [];

for (const category of SHOWCASE_CATEGORIES) {
  const match = existingVideos.find((row) => {
    const cats = catsByVideo.get(row.id) ?? [];
    return cats.includes(category) && row.sourceUrl.trim() !== "" && !keepIds.has(row.id);
  });
  if (match && !force) {
    keepIds.add(match.id);
    reused.push({ category, id: match.id });
  } else {
    toGenerate.push(category);
  }
}

const categoriesToGenerate = shortsOnly ? [] : toGenerate;
const imageCount = categoriesToGenerate.length + (skipShorts ? 0 : SHORT_SPECS.length);
const cost = estimateUsd(categoriesToGenerate.length, imageCount);

console.log(
  JSON.stringify(
    {
      dryRun,
      force,
      trim,
      seedanceModel: SEEDANCE_MODEL,
      seedreamModel: SEEDREAM_MODEL,
      keep: reused,
      shortsOnly,
      generateCategories: categoriesToGenerate,
      generateShortThumbs: skipShorts ? [] : SHORT_SPECS.map((item) => item.id),
      estimatedUsd: cost,
    },
    null,
    2,
  ),
);

if (dryRun) {
  await client.end({ timeout: 5 });
  process.exit(0);
}

const channelRows = await db.select().from(channels);
if (channelRows.length === 0) {
  throw new Error("No channels in the database. Run npm run db:mock first.");
}
const owned = channelRows.find((row) => row.ownerId === CURRENT_USER_ID) ?? channelRows[0];

const inserted: { id: string; category: string; title: string; sourceUrl: string }[] = [];

falKey();

for (const [index, category] of categoriesToGenerate.entries()) {
  const draft = draftForCategory(category);
  const existing = existingVideos.find((row) => row.id === draft.id);
  const id = existing?.id ?? uniqueId(draft.id || draft.title, usedIds);
  const channel = channelRows[index % channelRows.length] ?? owned;
  const description = draft.description || draft.thumbnailAlt;
  const script = `Style: ${draft.style}\nStory: ${draft.story}\n\n${draft.script}`;
  let remoteThumb = existing?.thumbnail.startsWith("http") ? existing.thumbnail : "";
  if (!remoteThumb) {
    console.log(JSON.stringify({ step: "seedream", category, id }));
    remoteThumb = await generateThumbnail(draft.thumbnailPrompt);
  }
  if (!existing) {
    const views = 1200 + index * 900 + Math.floor(Math.random() * 4000);
    await db.insert(videos).values({
      id,
      channelId: channel.id,
      title: draft.title,
      viewCount: views,
      uploadedAt: new Date(),
      duration: VIDEO_DURATION,
      thumbnail: remoteThumb,
      thumbnailAlt: draft.thumbnailAlt,
      description,
      script,
      sourceUrl: "",
      live: category === "Live",
      overlay: null,
    });
    await db.insert(videoCategories).values({ videoId: id, category });
  }
  console.log(JSON.stringify({ step: "seedance", category, id }));
  const remoteClip = await generateClip(script, remoteThumb, id);
  const thumbnail = await saveRemoteFile(remoteThumb, "thumbs", id, "jpg");
  const sourceUrl = await saveRemoteFile(remoteClip, "videos", id, "mp4");
  await db.update(videos).set({ thumbnail, sourceUrl, duration: VIDEO_DURATION }).where(eq(videos.id, id));
  await embedAndStoreVideo({ id, title: draft.title, description, thumbnail });
  keepIds.add(id);
  inserted.push({ id, category, title: draft.title, sourceUrl });
  console.log(JSON.stringify({ step: "saved", category, id, sourceUrl }));
}

if (trim && keepIds.size > 0) {
  const extras = existingVideos.filter((row) => !keepIds.has(row.id)).map((row) => row.id);
  if (extras.length > 0) {
    await db.delete(videos).where(inArray(videos.id, extras));
  }
}

if (!skipShorts) {
  const shorts: ShortRecord[] = [];
  for (const spec of SHORT_SPECS) {
    const prompt = `Vertical 9:16 still photograph of a cat, ${spec.thumbnailAlt}. Photoreal, no text, no logos, no watermark, no letterboxing.`;
    const remote = await generateThumbnail(prompt, { width: 720, height: 1280 });
    const thumbnail = await saveRemoteFile(remote, "catalog", spec.id, "jpg");
    shorts.push({ ...spec, thumbnail });
  }
  await mkdir(path.dirname(SHORTS_PATH), { recursive: true });
  await writeFile(SHORTS_PATH, `${JSON.stringify(shorts, null, 2)}\n`);
  for (const short of shorts) {
    const payload = {
      channelId: short.channelId,
      title: short.title,
      viewCount: parseViewCount(short.views),
      uploadedAt: parseUploadedAgo(short.uploadedAgo),
      duration: short.duration,
      thumbnail: short.thumbnail,
      thumbnailAlt: short.thumbnailAlt,
      description: short.thumbnailAlt,
      isShort: true,
    };
    const [existing] = await db.select({ id: videos.id }).from(videos).where(eq(videos.id, short.id)).limit(1);
    if (existing) {
      await db.update(videos).set(payload).where(eq(videos.id, short.id));
    } else {
      await db.insert(videos).values({ id: short.id, ...payload });
    }
    await db.delete(videoCategories).where(eq(videoCategories.videoId, short.id));
    await db.insert(videoCategories).values(
      short.categories.map((category) => ({ videoId: short.id, category })),
    );
  }
}

await recountChannelVideos();

console.log(
  JSON.stringify(
    {
      inserted,
      kept: reused,
      shorts: skipShorts ? "skipped" : SHORT_SPECS.map((item) => item.id),
      estimatedUsd: cost,
    },
    null,
    2,
  ),
);

await client.end({ timeout: 5 });

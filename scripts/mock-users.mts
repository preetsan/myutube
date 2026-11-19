import { eq } from "drizzle-orm";
import { z } from "zod";

import { slugify } from "./cat-media.mts";
import { catalogEmail, CURRENT_USER_ID } from "../src/lib/constants.ts";
import { client, db } from "./db.mts";
import { saveRemoteFile } from "./local-media.mts";
import { channels, users } from "../src/lib/schema.ts";

const FAL_URL = "https://fal.run/openrouter/router";
const FAL_MODEL = "google/gemini-3.5-flash";
const SEEDREAM_URL = "https://fal.run/bytedance/seedream/v5/lite/text-to-image";

const mockUserSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().optional(),
    displayName: z.string().optional(),
    handle: z.string().optional(),
    username: z.string().optional(),
    avatarPrompt: z.string().optional(),
    avatar_prompt: z.string().optional(),
  })
  .transform((user) => ({
    id: user.id || user.handle || user.username || user.name || user.displayName || "",
    name: user.name || user.displayName || "",
    handle: user.handle || user.username || "",
    avatarPrompt: user.avatarPrompt || user.avatar_prompt || "",
  }))
  .pipe(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      handle: z.string().min(1),
      avatarPrompt: z.string().min(1),
    }),
  );

const mockChannelSchema = z
  .object({
    id: z.string().optional(),
    ownerId: z.string().optional(),
    owner_id: z.string().optional(),
    name: z.string().optional(),
    handle: z.string().optional(),
    tagline: z.string().optional(),
    description: z.string().optional(),
    subscriberCount: z.coerce.number().optional(),
    subscriber_count: z.coerce.number().optional(),
    verified: z.boolean().optional(),
    live: z.boolean().optional(),
  })
  .transform((channel) => ({
    id: channel.id || channel.name || channel.handle || "",
    ownerId: channel.ownerId || channel.owner_id || "",
    name: channel.name || "",
    handle: channel.handle || "",
    tagline: channel.tagline || channel.description || "Daily cats",
    subscriberCount: channel.subscriberCount || channel.subscriber_count || 1200,
    verified: Boolean(channel.verified),
    live: Boolean(channel.live),
  }))
  .pipe(
    z.object({
      id: z.string().min(1),
      ownerId: z.string().min(1),
      name: z.string().min(1),
      handle: z.string().min(1),
      tagline: z.string().min(1),
      subscriberCount: z.number().int().positive(),
      verified: z.boolean(),
      live: z.boolean(),
    }),
  );

const mockCatalogSchema = z.object({
  users: z.array(mockUserSchema).min(1),
  channels: z.array(mockChannelSchema).min(1),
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
  if (!raw) {
    return 0;
  }
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) {
    throw new Error("Count must be a positive integer");
  }
  return n;
}

async function updateCurrentUserAvatar() {
  const [user] = await db.select().from(users).where(eq(users.id, CURRENT_USER_ID)).limit(1);
  if (!user) {
    throw new Error(`Logged-in user ${CURRENT_USER_ID} is not in the database`);
  }
  const avatar = await saveRemoteFile(
    await generateAvatar(
      `Square 1:1 profile photo of ${user.name} (${user.handle}), a cat-channel creator, face or upper body centered, simple background, photorealistic, no text, no logos, no watermark.`,
    ),
    "avatars",
    CURRENT_USER_ID,
    "jpg",
  );
  await db.update(users).set({ avatar }).where(eq(users.id, CURRENT_USER_ID));
  const owned = await db
    .update(channels)
    .set({ avatar })
    .where(eq(channels.ownerId, CURRENT_USER_ID))
    .returning({ id: channels.id });
  return { userId: CURRENT_USER_ID, name: user.name, avatar, channels: owned.map((row) => row.id) };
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
      temperature: 0.8,
      max_tokens: 2048,
      system_prompt:
        "You generate synthetic cat-themed YouTube catalog data. Reply with a single JSON object only. No markdown and no image URLs.",
      prompt: `Create JSON for ${count} fake user(s) on myutube, each with exactly one associated cat channel.
Each user: kebab-case id, display name, @handle, and avatarPrompt.
avatarPrompt is a detailed text-to-image prompt for a square 1:1 profile photo of that person as a cat-channel creator (face or upper body, centered, simple background, no text, no logos, no watermark).
Each channel: kebab-case id, ownerId matching that user id, name, @handle, short tagline, subscriberCount integer 50-5000000, verified bool, live bool.
Do not include avatar URLs.
Return {"users":[],"channels":[]}.`,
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
  const result = mockCatalogSchema.safeParse(parsed);
  if (!result.success) {
    const record = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    const firstUser =
      Array.isArray(record.users) && record.users[0] && typeof record.users[0] === "object"
        ? Object.keys(record.users[0] as object).join(",")
        : "";
    throw new Error(
      `Invalid catalog JSON (${result.error.issues[0]?.message ?? "zod"}). keys=${Object.keys(record).join(",")} user0=${firstUser}`,
    );
  }
  return result.data;
}

async function generateAvatar(prompt: string) {
  const response = await fetch(SEEDREAM_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: "square_hd",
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
  let id = slugify(base) || "item";
  let n = 2;
  while (used.has(id)) {
    id = `${slugify(base)}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

const argv = process.argv.slice(2);
const updateCurrent = argv.includes("--current");
const count = parseCount(argv) || (updateCurrent ? 0 : 1);

const current =
  updateCurrent ? await updateCurrentUserAvatar() : undefined;

if (count < 1) {
  console.log(
    JSON.stringify({
      imageModel: "bytedance/seedream/v5/lite/text-to-image",
      current,
    }),
  );
  await client.end({ timeout: 5 });
  process.exit(0);
}

const catalog = await falGenerate(count);

const userIds = new Set<string>();
const userRows = [];
for (const user of catalog.users.slice(0, count)) {
  const id = uniqueId(user.id, userIds);
  const avatar = await saveRemoteFile(
    await generateAvatar(user.avatarPrompt.trim()),
    "avatars",
    id,
    "jpg",
  );
  userRows.push({
    id,
    name: user.name.trim(),
    email: catalogEmail(id),
    handle: user.handle.startsWith("@") ? user.handle.trim() : `@${slugify(user.handle)}`,
    avatar,
  });
}

const channelIds = new Set<string>();
const channelRows = catalog.channels
  .slice(0, userRows.length)
  .map((channel, index) => {
    const ownerId = userIds.has(slugify(channel.ownerId))
      ? slugify(channel.ownerId)
      : userRows[index]?.id;
    if (!ownerId) {
      throw new Error("Channel is missing an owner");
    }
    const subscriberCount = channel.subscriberCount;
    return {
      id: uniqueId(channel.id, channelIds),
      ownerId,
      name: channel.name.trim(),
      handle: channel.handle.startsWith("@") ? channel.handle.trim() : `@${slugify(channel.handle)}`,
      avatar: userRows.find((user) => user.id === ownerId)?.avatar ?? "",
      banner: "",
      tagline: channel.tagline.trim(),
      subscriberCount,
      videoCount: 0,
      lastUploadDays: 1,
      verified: Boolean(channel.verified),
      live: Boolean(channel.live),
    };
  });

if (userRows.length !== channelRows.length) {
  throw new Error("Each user must have one associated channel");
}

const insertedUsers = await db
  .insert(users)
  .values(userRows)
  .onConflictDoNothing()
  .returning({ id: users.id });
const insertedChannels = await db
  .insert(channels)
  .values(channelRows)
  .onConflictDoNothing()
  .returning({ id: channels.id });

console.log(
  JSON.stringify({
    model: FAL_MODEL,
    imageModel: "bytedance/seedream/v5/lite/text-to-image",
    requested: count,
    current,
    inserted: {
      users: insertedUsers.map((row) => row.id),
      channels: insertedChannels.map((row) => row.id),
    },
  }),
);

await client.end({ timeout: 5 });

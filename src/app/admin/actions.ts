"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { CATEGORIES } from "@/lib/catalog";
import { parseViewCount } from "@/lib/format";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import {
  channels,
  comments,
  subscriptions,
  users,
  videoCategories,
  videos,
} from "@/lib/schema";

export type ActionState = { error: string } | null;

function revalidateAdmin() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/watch/[id]", "page");
  revalidatePath("/shorts/[id]", "page");
  revalidatePath("/shorts");
  revalidatePath("/channel/[id]", "page");
  revalidatePath("/subscriptions");
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function required(formData: FormData, key: string, label = key) {
  const value = readString(formData, key);
  if (!value) {
    throw new Error(`${label} is required`);
  }
  return value;
}

function viewCountField(formData: FormData) {
  return parseViewCount(required(formData, "viewCount", "Views"));
}

function uploadedAtField(formData: FormData) {
  const raw = readString(formData, "uploadedAt");
  if (!raw) {
    return new Date();
  }
  const value = new Date(raw);
  if (Number.isNaN(value.getTime())) {
    throw new Error("Uploaded date is invalid");
  }
  return value;
}

function optionalText(formData: FormData, key: string) {
  const value = readString(formData, key);
  return value.length > 0 ? value : null;
}

function boolField(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function intField(formData: FormData, key: string, label = key) {
  const raw = readString(formData, key);
  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a whole number`);
  }
  return value;
}

function pgError(error: unknown) {
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code: string }).code);
    if (code === "23505") {
      return "A row with that key already exists.";
    }
    if (code === "23503") {
      return "Related rows still reference this record, or a linked id is missing.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Could not save that record.";
}

function fail(error: unknown): ActionState {
  return { error: pgError(error) };
}

const VIDEO_CATEGORY_OPTIONS = CATEGORIES.filter((item) => item !== "All");

function selectedCategories(formData: FormData) {
  const picked = formData
    .getAll("category")
    .map((value) => String(value))
    .filter((value) => VIDEO_CATEGORY_OPTIONS.includes(value as (typeof VIDEO_CATEGORY_OPTIONS)[number]));
  return [...new Set(picked)];
}

async function replaceVideoCategories(videoId: string, categories: string[]) {
  await db.delete(videoCategories).where(eq(videoCategories.videoId, videoId));
  if (categories.length === 0) {
    return;
  }
  await db.insert(videoCategories).values(categories.map((category) => ({ videoId, category })));
}

export async function createUser(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const name = required(formData, "name", "Name");
    const handle = required(formData, "handle", "Handle");
    const avatar = required(formData, "avatar", "Avatar URL");
    const email = required(formData, "email", "Email").toLowerCase();
    const id = slugify(readString(formData, "id") || handle || name);
    if (!id) {
      throw new Error("Id is required");
    }
    await db.insert(users).values({
      id,
      name,
      handle,
      avatar,
      email,
      emailVerified: false,
      admin: boolField(formData, "admin"),
    });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/users");
}

export async function updateUser(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const id = required(formData, "id", "Id");
    await db
      .update(users)
      .set({
        name: required(formData, "name", "Name"),
        handle: required(formData, "handle", "Handle"),
        avatar: required(formData, "avatar", "Avatar URL"),
        email: required(formData, "email", "Email").toLowerCase(),
        admin: boolField(formData, "admin"),
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/users");
}

export async function deleteUser(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.delete(users).where(eq(users.id, required(formData, "id", "Id")));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/users");
}

export async function createChannel(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const name = required(formData, "name", "Name");
    const handle = required(formData, "handle", "Handle");
    const id = slugify(readString(formData, "id") || handle || name);
    if (!id) {
      throw new Error("Id is required");
    }
    await db.insert(channels).values({
      id,
      ownerId: required(formData, "ownerId", "Owner"),
      name,
      handle,
      avatar: required(formData, "avatar", "Avatar URL"),
      banner: required(formData, "banner", "Banner URL"),
      tagline: required(formData, "tagline", "Tagline"),
      subscriberCount: intField(formData, "subscriberCount", "Subscriber count"),
      videoCount: intField(formData, "videoCount", "Video count"),
      lastUploadDays: intField(formData, "lastUploadDays", "Last upload days"),
      verified: boolField(formData, "verified"),
      live: boolField(formData, "live"),
    });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/channels");
}

export async function updateChannel(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const id = required(formData, "id", "Id");
    await db
      .update(channels)
      .set({
        ownerId: required(formData, "ownerId", "Owner"),
        name: required(formData, "name", "Name"),
        handle: required(formData, "handle", "Handle"),
        avatar: required(formData, "avatar", "Avatar URL"),
        banner: required(formData, "banner", "Banner URL"),
        tagline: required(formData, "tagline", "Tagline"),
        subscriberCount: intField(formData, "subscriberCount", "Subscriber count"),
        videoCount: intField(formData, "videoCount", "Video count"),
        lastUploadDays: intField(formData, "lastUploadDays", "Last upload days"),
        verified: boolField(formData, "verified"),
        live: boolField(formData, "live"),
      })
      .where(eq(channels.id, id));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/channels");
}

export async function deleteChannel(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.delete(channels).where(eq(channels.id, required(formData, "id", "Id")));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/channels");
}

export async function createVideo(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const title = required(formData, "title", "Title");
    const id = slugify(readString(formData, "id") || title);
    if (!id) {
      throw new Error("Id is required");
    }
    const isShort = boolField(formData, "isShort");
    const categories = selectedCategories(formData);
    if (isShort && !categories.includes("Shorts")) {
      categories.push("Shorts");
    }
    await db.insert(videos).values({
      id,
      channelId: required(formData, "channelId", "Channel"),
      title,
      viewCount: viewCountField(formData),
      uploadedAt: uploadedAtField(formData),
      duration: required(formData, "duration", "Duration"),
      thumbnail: required(formData, "thumbnail", "Thumbnail URL"),
      thumbnailAlt: required(formData, "thumbnailAlt", "Thumbnail alt"),
      description: optionalText(formData, "description") ?? "",
      script: optionalText(formData, "script") ?? "",
      sourceUrl: optionalText(formData, "sourceUrl") ?? "",
      live: boolField(formData, "live"),
      isShort,
      overlay: optionalText(formData, "overlay"),
    });
    await replaceVideoCategories(id, categories);
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/videos");
}

export async function updateVideo(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const id = required(formData, "id", "Id");
    const isShort = boolField(formData, "isShort");
    const categories = selectedCategories(formData);
    if (isShort && !categories.includes("Shorts")) {
      categories.push("Shorts");
    }
    await db
      .update(videos)
      .set({
        channelId: required(formData, "channelId", "Channel"),
        title: required(formData, "title", "Title"),
        viewCount: viewCountField(formData),
        uploadedAt: uploadedAtField(formData),
        duration: required(formData, "duration", "Duration"),
        thumbnail: required(formData, "thumbnail", "Thumbnail URL"),
        thumbnailAlt: required(formData, "thumbnailAlt", "Thumbnail alt"),
        description: optionalText(formData, "description") ?? "",
        script: optionalText(formData, "script") ?? "",
        sourceUrl: optionalText(formData, "sourceUrl") ?? "",
        live: boolField(formData, "live"),
        isShort,
        overlay: optionalText(formData, "overlay"),
      })
      .where(eq(videos.id, id));
    await replaceVideoCategories(id, categories);
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/videos");
}

export async function deleteVideo(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.delete(videos).where(eq(videos.id, required(formData, "id", "Id")));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/videos");
}

export async function createVideoCategory(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.insert(videoCategories).values({
      videoId: required(formData, "videoId", "Video"),
      category: required(formData, "category", "Category"),
    });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/video-categories");
}

export async function updateVideoCategory(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    const originalVideoId = required(formData, "originalVideoId", "Video");
    const originalCategory = required(formData, "originalCategory", "Category");
    const videoId = required(formData, "videoId", "Video");
    const category = required(formData, "category", "Category");
    await db
      .delete(videoCategories)
      .where(
        and(
          eq(videoCategories.videoId, originalVideoId),
          eq(videoCategories.category, originalCategory),
        ),
      );
    await db.insert(videoCategories).values({ videoId, category });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/video-categories");
}

export async function deleteVideoCategory(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    await db
      .delete(videoCategories)
      .where(
        and(
          eq(videoCategories.videoId, required(formData, "videoId", "Video")),
          eq(videoCategories.category, required(formData, "category", "Category")),
        ),
      );
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/video-categories");
}

export async function createSubscription(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.insert(subscriptions).values({
      userId: required(formData, "userId", "User"),
      channelId: required(formData, "channelId", "Channel"),
    });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/subscriptions");
}

export async function updateSubscription(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    const originalUserId = required(formData, "originalUserId", "User");
    const originalChannelId = required(formData, "originalChannelId", "Channel");
    const userId = required(formData, "userId", "User");
    const channelId = required(formData, "channelId", "Channel");
    await db
      .delete(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, originalUserId),
          eq(subscriptions.channelId, originalChannelId),
        ),
      );
    await db.insert(subscriptions).values({ userId, channelId });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/subscriptions");
}

export async function deleteSubscription(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  try {
    await db
      .delete(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, required(formData, "userId", "User")),
          eq(subscriptions.channelId, required(formData, "channelId", "Channel")),
        ),
      );
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/subscriptions");
}

export async function createComment(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.insert(comments).values({
      videoId: required(formData, "videoId", "Video"),
      authorId: required(formData, "authorId", "Author"),
      body: required(formData, "body", "Comment"),
      postedAgo: required(formData, "postedAgo", "Posted"),
    });
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/comments");
}

export async function updateComment(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const id = intField(formData, "id", "Id");
    await db
      .update(comments)
      .set({
        videoId: required(formData, "videoId", "Video"),
        authorId: required(formData, "authorId", "Author"),
        body: required(formData, "body", "Comment"),
        postedAgo: required(formData, "postedAgo", "Posted"),
      })
      .where(eq(comments.id, id));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/comments");
}

export async function deleteComment(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.delete(comments).where(eq(comments.id, intField(formData, "id", "Id")));
  } catch (error) {
    return fail(error);
  }
  revalidateAdmin();
  redirect("/admin/comments");
}

import { asc, desc, eq, inArray, ne } from "drizzle-orm";

import type { Category, Channel, Video } from "@/lib/catalog";
import { getAuthSession } from "@/lib/auth-guard";
import { CURRENT_USER_ID, FALLBACK_CURRENT_USER, type CurrentUser } from "@/lib/constants";
import { db } from "@/lib/db";
import { channels, comments, subscriptions, users, videoCategories, videos } from "@/lib/schema";

export type VideoComment = {
  id: number;
  body: string;
  postedAgo: string;
  authorName: string;
  authorAvatar: string;
};

function toChannel(
  row: typeof channels.$inferSelect,
  options: { subscribed: boolean; owned: boolean },
): Channel {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    avatar: row.avatar,
    banner: row.banner,
    tagline: row.tagline,
    subscribers: row.subscribers,
    subscriberCount: row.subscriberCount,
    videoCount: row.videoCount,
    videos: row.videos,
    lastUploadDays: row.lastUploadDays,
    verified: row.verified || undefined,
    live: row.live || undefined,
    owned: options.owned || undefined,
    subscribed: options.subscribed || undefined,
  };
}

function toVideo(
  row: typeof videos.$inferSelect,
  categories: Category[],
): Video {
  return {
    id: row.id,
    title: row.title,
    channelId: row.channelId,
    views: row.views,
    uploadedAgo: row.uploadedAgo,
    duration: row.duration,
    thumbnail: row.thumbnail,
    thumbnailAlt: row.thumbnailAlt,
    categories,
    script: row.script || undefined,
    sourceUrl: row.sourceUrl || undefined,
    live: row.live || undefined,
    overlay: row.overlay ?? undefined,
  };
}

async function subscribedIdsFor(userId: string) {
  const rows = await db
    .select({ channelId: subscriptions.channelId })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  return new Set(rows.map((row) => row.channelId));
}

async function categoriesByVideo(videoIds: string[]) {
  const map = new Map<string, Category[]>();
  if (videoIds.length === 0) {
    return map;
  }
  const rows = await db
    .select()
    .from(videoCategories)
    .where(inArray(videoCategories.videoId, videoIds));
  for (const row of rows) {
    const list = map.get(row.videoId) ?? [];
    list.push(row.category as Category);
    map.set(row.videoId, list);
  }
  return map;
}

export async function getViewerId() {
  const session = await getAuthSession();
  return session?.user.id ?? CURRENT_USER_ID;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const session = await getAuthSession();
  const id = session?.user.id ?? CURRENT_USER_ID;
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      handle: users.handle,
      avatar: users.avatar,
      admin: users.admin,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  const user = row ?? FALLBACK_CURRENT_USER;
  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
    avatar: user.avatar,
    signedIn: Boolean(session),
    admin: Boolean(session) && Boolean(row?.admin),
  };
}

export async function getSidebarChannels() {
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  const rows = await db
    .select()
    .from(channels)
    .orderBy(desc(channels.subscriberCount))
    .limit(16);
  const followed = rows.filter((row) => subscribed.has(row.id));
  const rest = rows.filter((row) => !subscribed.has(row.id));
  return [...followed, ...rest].slice(0, 7).map((row) =>
    toChannel(row, {
      subscribed: subscribed.has(row.id),
      owned: row.ownerId === viewerId,
    }),
  );
}

export async function listChannels() {
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  const rows = await db.select().from(channels).orderBy(asc(channels.name));
  return rows.map((row) =>
    toChannel(row, {
      subscribed: subscribed.has(row.id),
      owned: row.ownerId === viewerId,
    }),
  );
}

export async function getChannelById(id: string) {
  const [row] = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
  if (!row) {
    return undefined;
  }
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  return toChannel(row, {
    subscribed: subscribed.has(row.id),
    owned: row.ownerId === viewerId,
  });
}

export async function listVideos(): Promise<Video[]> {
  const rows = await db.select().from(videos);
  const cats = await categoriesByVideo(rows.map((row) => row.id));
  return rows.map((row) => toVideo(row, cats.get(row.id) ?? []));
}

export async function getVideoById(id: string) {
  const [row] = await db.select().from(videos).where(eq(videos.id, id)).limit(1);
  if (!row) {
    return undefined;
  }
  const cats = await categoriesByVideo([row.id]);
  return toVideo(row, cats.get(row.id) ?? []);
}

export async function videosForChannelId(channelId: string) {
  const rows = await db.select().from(videos).where(eq(videos.channelId, channelId));
  const cats = await categoriesByVideo(rows.map((row) => row.id));
  return rows.map((row) => toVideo(row, cats.get(row.id) ?? []));
}

export async function relatedVideosById(videoId: string) {
  const rows = await db.select().from(videos).where(ne(videos.id, videoId));
  const cats = await categoriesByVideo(rows.map((row) => row.id));
  const channelRows = await db.select().from(channels);
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  const channelMap = new Map(
    channelRows.map((row) => [
      row.id,
      toChannel(row, {
        subscribed: subscribed.has(row.id),
        owned: row.ownerId === viewerId,
      }),
    ]),
  );
  return rows.map((row) => ({
    video: toVideo(row, cats.get(row.id) ?? []),
    channel: channelMap.get(row.channelId),
  }));
}

export async function commentsForVideo(videoId: string): Promise<VideoComment[]> {
  const rows = await db
    .select({
      id: comments.id,
      body: comments.body,
      postedAgo: comments.postedAgo,
      authorName: users.name,
      authorAvatar: users.avatar,
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.videoId, videoId))
    .orderBy(asc(comments.id));
  return rows;
}

export async function getSubscriptionsBoardData() {
  const all = await listChannels();
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  const owned = all.filter((channel) => channel.owned);
  const subscriptions = all.filter((channel) => subscribed.has(channel.id));
  const others = all.filter((channel) => !channel.owned && !subscribed.has(channel.id));
  return {
    owned,
    subscriptions,
    all,
    explore: others.slice(0, 4),
    trending: [...all].sort((a, b) => b.subscriberCount - a.subscriberCount).slice(0, 4),
  };
}


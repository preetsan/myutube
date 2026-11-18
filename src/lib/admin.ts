import { and, asc, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  channels,
  comments,
  subscriptions,
  users,
  videoCategories,
  videoContentColumns,
  videos,
} from "@/lib/schema";

export const ADMIN_PAGE_SIZE = 20;

export type AdminPage<T> = {
  rows: T[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
};

export function parsePage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

function paginateMeta(total: number, page: number): Omit<AdminPage<never>, "rows"> {
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const safePage = Math.min(page, pages);
  return { total, page: safePage, pages, pageSize: ADMIN_PAGE_SIZE };
}

export async function getAdminCounts() {
  // One round-trip: parallel COUNT queries stall on Supabase's transaction pooler.
  const rows = await db.execute<{
    users: string | number;
    channels: string | number;
    videos: string | number;
    video_categories: string | number;
    subscriptions: string | number;
    comments: string | number;
  }>(sql`
    select
      (select count(*)::int from users) as users,
      (select count(*)::int from channels) as channels,
      (select count(*)::int from videos) as videos,
      (select count(*)::int from video_categories) as video_categories,
      (select count(*)::int from subscriptions) as subscriptions,
      (select count(*)::int from comments) as comments
  `);
  const row = rows[0];
  return {
    users: Number(row?.users ?? 0),
    channels: Number(row?.channels ?? 0),
    videos: Number(row?.videos ?? 0),
    videoCategories: Number(row?.video_categories ?? 0),
    subscriptions: Number(row?.subscriptions ?? 0),
    comments: Number(row?.comments ?? 0),
  };
}

export async function listUserOptions() {
  return db
    .select({ id: users.id, name: users.name, handle: users.handle })
    .from(users)
    .orderBy(asc(users.name));
}

export async function listChannelOptions() {
  return db
    .select({ id: channels.id, name: channels.name })
    .from(channels)
    .orderBy(asc(channels.name));
}

export async function listVideoOptions() {
  return db
    .select({ id: videos.id, title: videos.title })
    .from(videos)
    .orderBy(asc(videos.title));
}

export async function listUsersPage(page: number): Promise<AdminPage<typeof users.$inferSelect>> {
  const [{ value: total }] = await db.select({ value: count() }).from(users);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select()
    .from(users)
    .orderBy(asc(users.name))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getUserRecord(id: string) {
  const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return row;
}

export async function listChannelsPage(
  page: number,
): Promise<AdminPage<typeof channels.$inferSelect>> {
  const [{ value: total }] = await db.select({ value: count() }).from(channels);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select()
    .from(channels)
    .orderBy(asc(channels.name))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getChannelRecord(id: string) {
  const [row] = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
  return row;
}

export async function listVideosPage(page: number) {
  const [{ value: total }] = await db.select({ value: count() }).from(videos);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      channelId: videos.channelId,
      channelName: channels.name,
      viewCount: videos.viewCount,
      uploadedAt: videos.uploadedAt,
      duration: videos.duration,
      live: videos.live,
      isShort: videos.isShort,
    })
    .from(videos)
    .innerJoin(channels, eq(videos.channelId, channels.id))
    .orderBy(asc(videos.title))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getVideoRecord(id: string) {
  const [row] = await db.select(videoContentColumns()).from(videos).where(eq(videos.id, id)).limit(1);
  if (!row) {
    return undefined;
  }
  const cats = await db
    .select({ category: videoCategories.category })
    .from(videoCategories)
    .where(eq(videoCategories.videoId, id));
  return { ...row, categories: cats.map((item) => item.category) };
}

export async function listVideoCategoriesPage(page: number) {
  const [{ value: total }] = await db.select({ value: count() }).from(videoCategories);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select({
      videoId: videoCategories.videoId,
      category: videoCategories.category,
      videoTitle: videos.title,
    })
    .from(videoCategories)
    .innerJoin(videos, eq(videoCategories.videoId, videos.id))
    .orderBy(asc(videos.title), asc(videoCategories.category))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getVideoCategoryRecord(videoId: string, category: string) {
  const [row] = await db
    .select()
    .from(videoCategories)
    .where(and(eq(videoCategories.videoId, videoId), eq(videoCategories.category, category)))
    .limit(1);
  return row;
}

export async function listSubscriptionsPage(page: number) {
  const [{ value: total }] = await db.select({ value: count() }).from(subscriptions);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select({
      userId: subscriptions.userId,
      channelId: subscriptions.channelId,
      userName: users.name,
      channelName: channels.name,
    })
    .from(subscriptions)
    .innerJoin(users, eq(subscriptions.userId, users.id))
    .innerJoin(channels, eq(subscriptions.channelId, channels.id))
    .orderBy(asc(users.name), asc(channels.name))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getSubscriptionRecord(userId: string, channelId: string) {
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.channelId, channelId)))
    .limit(1);
  return row;
}

export async function listCommentsPage(page: number) {
  const [{ value: total }] = await db.select({ value: count() }).from(comments);
  const meta = paginateMeta(Number(total), page);
  const rows = await db
    .select({
      id: comments.id,
      videoId: comments.videoId,
      videoTitle: videos.title,
      authorId: comments.authorId,
      authorName: users.name,
      body: comments.body,
      postedAgo: comments.postedAgo,
      createdAt: comments.createdAt,
    })
    .from(comments)
    .innerJoin(videos, eq(comments.videoId, videos.id))
    .innerJoin(users, eq(comments.authorId, users.id))
    .orderBy(desc(comments.id))
    .limit(ADMIN_PAGE_SIZE)
    .offset((meta.page - 1) * ADMIN_PAGE_SIZE);
  return { ...meta, rows };
}

export async function getCommentRecord(id: number) {
  const [row] = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
  return row;
}

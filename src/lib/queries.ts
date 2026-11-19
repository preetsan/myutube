import { and, asc, desc, eq, getTableColumns, inArray, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cache } from "react";

import type { Category, Channel, Video } from "@/lib/catalog";
import { getAuthSession } from "@/lib/auth-guard";
import { CURRENT_USER_ID, FALLBACK_CURRENT_USER, type CurrentUser } from "@/lib/constants";
import { formatViewLabel } from "@/lib/format";
import { clipQueryEnabled } from "@/lib/clip-query";
import { embedClipText, vectorLiteral } from "@/lib/clip-text";
import { db } from "@/lib/db";
import { channels, comments, subscriptions, users, videoCategories, videoContentColumns, videos } from "@/lib/schema";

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
    subscriberCount: row.subscriberCount,
    videoCount: row.videoCount,
    lastUploadDays: row.lastUploadDays,
    verified: row.verified || undefined,
    live: row.live || undefined,
    owned: options.owned || undefined,
    subscribed: options.subscribed || undefined,
  };
}

function toVideo(
  row: Omit<
    typeof videos.$inferSelect,
    "thumbnailEmbedding" | "titleEmbedding" | "descriptionEmbedding"
  >,
  categories: Category[],
): Video {
  return {
    id: row.id,
    title: row.title,
    channelId: row.channelId,
    views: formatViewLabel(row.viewCount),
    uploadedAgo: "",
    uploadedAt:
      row.uploadedAt instanceof Date ? row.uploadedAt.toISOString() : String(row.uploadedAt),
    duration: row.duration,
    thumbnail: row.thumbnail,
    thumbnailAlt: row.thumbnailAlt,
    description: row.description || undefined,
    categories,
    script: row.script || undefined,
    sourceUrl: row.sourceUrl || undefined,
    live: row.live || undefined,
    isShort: row.isShort || undefined,
    overlay: row.overlay ?? undefined,
  };
}

const subscribedIdsFor = cache(async (userId: string) => {
  const rows = await db
    .select({ channelId: subscriptions.channelId })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  return new Set(rows.map((row) => row.channelId));
});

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

export const getViewerId = cache(async () => {
  const session = await getAuthSession();
  return session?.user.id ?? CURRENT_USER_ID;
});

export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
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
});

export const getSidebarChannels = cache(async () => {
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
});

export async function listChannelIds() {
  const rows = await db.select({ id: channels.id }).from(channels);
  return rows.map((row) => row.id);
}

export async function listVideoIds() {
  const rows = await db
    .select({ id: videos.id })
    .from(videos)
    .where(eq(videos.isShort, false));
  return rows.map((row) => row.id);
}

export async function listShortIds() {
  const rows = await db
    .select({ id: videos.id })
    .from(videos)
    .where(eq(videos.isShort, true));
  return rows.map((row) => row.id);
}

export const listChannels = cache(async () => {
  const viewerId = await getViewerId();
  const subscribed = await subscribedIdsFor(viewerId);
  const rows = await db.select().from(channels).orderBy(asc(channels.name));
  return rows.map((row) =>
    toChannel(row, {
      subscribed: subscribed.has(row.id),
      owned: row.ownerId === viewerId,
    }),
  );
});

export const getChannelById = cache(async (id: string) => {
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
});

async function mapVideos(
  rows: Omit<
    typeof videos.$inferSelect,
    "thumbnailEmbedding" | "titleEmbedding" | "descriptionEmbedding"
  >[],
) {
  const cats = await categoriesByVideo(rows.map((row) => row.id));
  return rows.map((row) => toVideo(row, cats.get(row.id) ?? []));
}

export const listVideos = cache(async (): Promise<Video[]> => {
  const rows = await db
    .select(videoContentColumns())
    .from(videos)
    .where(eq(videos.isShort, false));
  return mapVideos(rows);
});

export const listShorts = cache(async (): Promise<Video[]> => {
  const rows = await db
    .select(videoContentColumns())
    .from(videos)
    .where(eq(videos.isShort, true))
    .orderBy(desc(videos.uploadedAt));
  return mapVideos(rows);
});

function likeContains(value: string) {
  return `%${value.replace(/[\\%_]/g, "\\$&")}%`;
}

function titlePhraseRank(query: string) {
  return sql<number>`(case when ${videos.title} ilike ${likeContains(query)} escape '\\' then 0 else 1 end)`;
}

function titleTokenRank(query: string) {
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 1);
  if (tokens.length === 0) {
    return sql<number>`1`;
  }
  const matches = tokens.map(
    (token) => sql`${videos.title} ilike ${likeContains(token)} escape '\\'`,
  );
  return sql<number>`(case when ${sql.join(matches, sql` and `)} then 0 else 1 end)`;
}

function descriptionPhraseRank(query: string) {
  return sql<number>`(case when ${videos.description} ilike ${likeContains(query)} escape '\\' then 0 else 1 end)`;
}

async function searchVideosLexical(query: string): Promise<Video[]> {
  const rows = await db
    .select(videoContentColumns())
    .from(videos)
    .orderBy(titlePhraseRank(query), titleTokenRank(query), descriptionPhraseRank(query))
    .limit(24);
  const cats = await categoriesByVideo(rows.map((row) => row.id));
  return rows.map((row) => toVideo(row, cats.get(row.id) ?? []));
}

export async function searchVideos(query: string): Promise<Video[]> {
  if (!clipQueryEnabled()) {
    return searchVideosLexical(query);
  }
  try {
    const embedding = await embedClipText(query);
    const vec = sql.raw(vectorLiteral(embedding));
    const titleDistance = sql<number>`${videos.titleEmbedding} <=> ${vec}`;
    const clipDistance = sql<number>`least(
      ${videos.titleEmbedding} <=> ${vec},
      ${videos.descriptionEmbedding} <=> ${vec},
      ${videos.thumbnailEmbedding} <=> ${vec}
    )`;
    const rows = await db
      .select({
        ...videoContentColumns(),
        clipDistance,
      })
      .from(videos)
      .where(sql`${clipDistance} is not null`)
      .orderBy(
        titlePhraseRank(query),
        titleTokenRank(query),
        descriptionPhraseRank(query),
        titleDistance,
        clipDistance,
      )
      .limit(24);
    const cats = await categoriesByVideo(rows.map((row) => row.id));
    return rows.map((row) => toVideo(row, cats.get(row.id) ?? []));
  } catch {
    return searchVideosLexical(query);
  }
}

export const getVideoById = cache(async (id: string) => {
  const [row] = await db.select(videoContentColumns()).from(videos).where(eq(videos.id, id)).limit(1);
  if (!row) {
    return undefined;
  }
  const cats = await categoriesByVideo([row.id]);
  return toVideo(row, cats.get(row.id) ?? []);
});

export async function videosForChannelId(channelId: string) {
  const rows = await db
    .select(videoContentColumns())
    .from(videos)
    .where(and(eq(videos.channelId, channelId), eq(videos.isShort, false)));
  return mapVideos(rows);
}

export async function shortsForChannelId(channelId: string) {
  const rows = await db
    .select(videoContentColumns())
    .from(videos)
    .where(and(eq(videos.channelId, channelId), eq(videos.isShort, true)))
    .orderBy(desc(videos.uploadedAt));
  return mapVideos(rows);
}

function clipFacetDistance(
  left: {
    titleEmbedding: unknown;
    descriptionEmbedding: unknown;
    thumbnailEmbedding: unknown;
  },
  right: {
    titleEmbedding: unknown;
    descriptionEmbedding: unknown;
    thumbnailEmbedding: unknown;
  },
) {
  return sql<number>`least(
    ${left.titleEmbedding} <=> ${right.titleEmbedding},
    ${left.titleEmbedding} <=> ${right.descriptionEmbedding},
    ${left.titleEmbedding} <=> ${right.thumbnailEmbedding},
    ${left.descriptionEmbedding} <=> ${right.titleEmbedding},
    ${left.descriptionEmbedding} <=> ${right.descriptionEmbedding},
    ${left.descriptionEmbedding} <=> ${right.thumbnailEmbedding},
    ${left.thumbnailEmbedding} <=> ${right.titleEmbedding},
    ${left.thumbnailEmbedding} <=> ${right.descriptionEmbedding},
    ${left.thumbnailEmbedding} <=> ${right.thumbnailEmbedding}
  )`;
}

export async function relatedVideosById(videoId: string) {
  const current = alias(videos, "current_video");
  const related = alias(videos, "related_video");
  const {
    thumbnailEmbedding: _thumbnailEmbedding,
    titleEmbedding: _titleEmbedding,
    descriptionEmbedding: _descriptionEmbedding,
    ...relatedColumns
  } = getTableColumns(related);
  const distance = clipFacetDistance(related, current);
  const rows = await db
    .select({
      ...relatedColumns,
      distance,
      relatedChannel: channels,
    })
    .from(related)
    .innerJoin(current, eq(current.id, videoId))
    .innerJoin(channels, eq(related.channelId, channels.id))
    .where(and(ne(related.id, videoId), eq(related.isShort, false), sql`${distance} is not null`))
    .orderBy(distance)
    .limit(20);
  return rows.map((row) => ({
    video: toVideo(row, []),
    channel: toChannel(row.relatedChannel, { subscribed: false, owned: false }),
  }));
}

export async function incrementVideoView(videoId: string) {
  const [row] = await db
    .update(videos)
    .set({ viewCount: sql`${videos.viewCount} + 1` })
    .where(eq(videos.id, videoId))
    .returning({ viewCount: videos.viewCount });
  return row?.viewCount;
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


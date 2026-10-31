import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  avatar: text("avatar").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const channels = pgTable(
  "channels",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    handle: text("handle").notNull(),
    avatar: text("avatar").notNull(),
    banner: text("banner").notNull(),
    tagline: text("tagline").notNull(),
    subscribers: text("subscribers").notNull(),
    subscriberCount: integer("subscriber_count").notNull(),
    videoCount: text("video_count").notNull(),
    videos: integer("videos").notNull(),
    lastUploadDays: integer("last_upload_days").notNull(),
    verified: boolean("verified").notNull().default(false),
    live: boolean("live").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("channels_owner_id_idx").on(table.ownerId)],
);

export const videos = pgTable(
  "videos",
  {
    id: text("id").primaryKey(),
    channelId: text("channel_id")
      .notNull()
      .references(() => channels.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    views: text("views").notNull(),
    uploadedAgo: text("uploaded_ago").notNull(),
    duration: text("duration").notNull(),
    thumbnail: text("thumbnail").notNull(),
    thumbnailAlt: text("thumbnail_alt").notNull(),
    script: text("script").notNull().default(""),
    live: boolean("live").notNull().default(false),
    overlay: text("overlay"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("videos_channel_id_idx").on(table.channelId)],
);

export const videoCategories = pgTable(
  "video_categories",
  {
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.videoId, table.category] }),
    index("video_categories_category_idx").on(table.category),
  ],
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channelId: text("channel_id")
      .notNull()
      .references(() => channels.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.channelId] }),
    index("subscriptions_channel_id_idx").on(table.channelId),
  ],
);

export const comments = pgTable(
  "comments",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    postedAgo: text("posted_ago").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("comments_video_id_idx").on(table.videoId),
    index("comments_author_id_idx").on(table.authorId),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  channels: many(channels),
  subscriptions: many(subscriptions),
  comments: many(comments),
}));

export const channelsRelations = relations(channels, ({ one, many }) => ({
  owner: one(users, {
    fields: [channels.ownerId],
    references: [users.id],
  }),
  videos: many(videos),
  subscriptions: many(subscriptions),
}));

export const videosRelations = relations(videos, ({ one, many }) => ({
  channel: one(channels, {
    fields: [videos.channelId],
    references: [channels.id],
  }),
  categories: many(videoCategories),
  comments: many(comments),
}));

export const videoCategoriesRelations = relations(videoCategories, ({ one }) => ({
  video: one(videos, {
    fields: [videoCategories.videoId],
    references: [videos.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  channel: one(channels, {
    fields: [subscriptions.channelId],
    references: [channels.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  video: one(videos, {
    fields: [comments.videoId],
    references: [videos.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
}));

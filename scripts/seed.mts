import { sql } from "drizzle-orm";

import { ALL_SUBSCRIPTION_IDS, CHANNELS, SHORTS, VIDEOS } from "../src/lib/catalog.ts";
import { catalogEmail, CURRENT_USER_ID } from "../src/lib/constants.ts";
import { parseUploadedAgo, parseViewCount } from "../src/lib/format.ts";
import { client, db } from "./db.mts";
import {
  channels,
  comments,
  subscriptions,
  users,
  videoCategories,
  videos,
} from "../src/lib/schema.ts";

const VIEWER = {
  id: CURRENT_USER_ID,
  name: "Riley",
  email: catalogEmail(CURRENT_USER_ID),
  handle: "@riley",
  avatar: "/media/catalog/photo-1514888286974-6c03e2ca1dba.jpg",
  admin: true,
};

const COMMENT_COPY: Record<string, { authorId: string; body: string; postedAgo: string }[]> = {
  "sleepy-kittens": [
    {
      authorId: "kitty-corner",
      body: "I could watch this nap all day.",
      postedAgo: "3 months ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "The teddy bear makes it even cuter.",
      postedAgo: "1 month ago",
    },
  ],
  "kitten-playtime": [
    {
      authorId: "happycatstv",
      body: "Tiny paws, huge personality — facts.",
      postedAgo: "8 months ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "Play Time! is the correct overlay.",
      postedAgo: "2 weeks ago",
    },
  ],
  "cool-cats": [
    {
      authorId: "meow-planet",
      body: "Sunglasses indoors is a lifestyle.",
      postedAgo: "1 year ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "Most stylish cats ever is not an exaggeration.",
      postedAgo: "4 months ago",
    },
  ],
  "four-kittens": [
    {
      authorId: "cat-life-daily",
      body: "Box crew forever.",
      postedAgo: "10 months ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "Need a sequel when they are teenagers.",
      postedAgo: "6 days ago",
    },
  ],
  "cat-yoga": [
    {
      authorId: "whisker-world",
      body: "Namaste, now give snacks.",
      postedAgo: "7 months ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "I stretched once and it was not this elegant.",
      postedAgo: "3 weeks ago",
    },
  ],
  "cozy-vibes": [
    {
      authorId: "happycatstv",
      body: "Best sleep playlist on myutube.",
      postedAgo: "1 year ago",
    },
    {
      authorId: CURRENT_USER_ID,
      body: "The fluffy bed is the real star.",
      postedAgo: "5 months ago",
    },
  ],
};

async function enableRls() {
  const tableNames = [
    "users",
    "channels",
    "videos",
    "video_categories",
    "subscriptions",
    "comments",
  ];
  for (const table of tableNames) {
    await client.unsafe(`alter table ${table} enable row level security`);
    await client.unsafe(`
      do $$ begin
        create policy ${table}_select_public on ${table}
          for select to anon, authenticated using (true);
      exception when duplicate_object then null;
      end $$;
    `);
    await client.unsafe(`grant select on table ${table} to anon, authenticated`);
  }
}

const userRows = [
  VIEWER,
  ...CHANNELS.map((channel) => ({
    id: channel.id,
    name: channel.name,
    email: catalogEmail(channel.id),
    handle: channel.handle,
    avatar: channel.avatar,
  })),
];

const channelRows = CHANNELS.map((channel) => ({
  id: channel.id,
  ownerId: channel.owned ? CURRENT_USER_ID : channel.id,
  name: channel.name,
  handle: channel.handle,
  avatar: channel.avatar,
  banner: channel.banner,
  tagline: channel.tagline,
  subscriberCount: channel.subscriberCount,
  videoCount: channel.videoCount,
  lastUploadDays: channel.lastUploadDays,
  verified: Boolean(channel.verified),
  live: Boolean(channel.live),
}));

const catalogVideos = [...VIDEOS, ...SHORTS];

const videoRows = catalogVideos.map((video) => ({
  id: video.id,
  channelId: video.channelId,
  title: video.title,
  viewCount: parseViewCount(video.views),
  uploadedAt: parseUploadedAgo(video.uploadedAgo),
  duration: video.duration,
  thumbnail: video.thumbnail,
  thumbnailAlt: video.thumbnailAlt,
  description: video.description ?? video.thumbnailAlt,
  live: Boolean(video.live),
  isShort: Boolean(video.isShort),
  overlay: video.overlay ?? null,
}));

const categoryRows = catalogVideos.flatMap((video) =>
  video.categories.map((category) => ({
    videoId: video.id,
    category,
  })),
);

const subscriptionRows = ALL_SUBSCRIPTION_IDS.map((channelId) => ({
  userId: CURRENT_USER_ID,
  channelId,
}));

const commentRows = Object.entries(COMMENT_COPY).flatMap(([videoId, items]) =>
  items.map((item) => ({
    videoId,
    authorId: item.authorId,
    body: item.body,
    postedAgo: item.postedAgo,
  })),
);

const userCount = await db
  .insert(users)
  .values(userRows)
  .onConflictDoNothing()
  .returning({ id: users.id });

const channelCount = await db
  .insert(channels)
  .values(channelRows)
  .onConflictDoNothing()
  .returning({ id: channels.id });

const videoCount = await db
  .insert(videos)
  .values(videoRows)
  .onConflictDoNothing()
  .returning({ id: videos.id });

const categoryCount = await db
  .insert(videoCategories)
  .values(categoryRows)
  .onConflictDoNothing()
  .returning({ videoId: videoCategories.videoId });

const subscriptionCount = await db
  .insert(subscriptions)
  .values(subscriptionRows)
  .onConflictDoNothing()
  .returning({ channelId: subscriptions.channelId });

const existingComments = await db.select({ id: comments.id }).from(comments).limit(1);
const commentInsert =
  existingComments.length === 0
    ? await db.insert(comments).values(commentRows).returning({ id: comments.id })
    : [];

await enableRls();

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
    inserted: {
      users: userCount.length,
      channels: channelCount.length,
      videos: videoCount.length,
      videoCategories: categoryCount.length,
      subscriptions: subscriptionCount.length,
      comments: commentInsert.length,
    },
    totals: Array.isArray(totals) ? totals[0] : totals,
  }),
);

await client.end({ timeout: 5 });

import showcaseShorts from "../data/shorts.json" with { type: "json" };

import { formatViewLabel, parseViewCount } from "./format";

export const CATEGORIES = [
  "All",
  "Live",
  "Kittens",
  "Funny Cats",
  "Relaxing",
  "Cat Care",
  "Playtime",
  "Adorable",
  "Compilation",
  "Shorts",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Channel = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  banner: string;
  tagline: string;
  subscriberCount: number;
  videoCount: number;
  lastUploadDays: number;
  verified?: boolean;
  live?: boolean;
  owned?: boolean;
  subscribed?: boolean;
};

export type Video = {
  id: string;
  title: string;
  channelId: string;
  views: string;
  uploadedAgo: string;
  uploadedAt?: string;
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  description?: string;
  categories: Category[];
  script?: string;
  sourceUrl?: string;
  live?: boolean;
  isShort?: boolean;
  overlay?: string;
};

function photo(id: string, _size?: string) {
  return `/media/catalog/${id}.jpg`;
}

export const CHANNELS: Channel[] = [
  {
    id: "happycatstv",
    name: "HappyCatsTV",
    handle: "@happycatstv",
    avatar: photo("photo-1514888286974-6c03e2ca1dba", "w=256&h=256"),
    banner: photo("photo-1514888286974-6c03e2ca1dba", "w=1600&h=400"),
    tagline: "Your daily dose of cute",
    subscriberCount: 3_200_000,
    videoCount: 7,
    lastUploadDays: 2,
    verified: true,
    live: true,
    subscribed: true,
  },
  {
    id: "kitty-corner",
    name: "Kitty Corner",
    handle: "@kittycorner",
    avatar: photo("photo-1574158622682-e40e69881006", "w=256&h=256"),
    banner: photo("photo-1574158622682-e40e69881006", "w=1600&h=400"),
    tagline: "Your daily dose of cute",
    subscriberCount: 8_700_000,
    videoCount: 7,
    lastUploadDays: 4,
    verified: true,
    subscribed: true,
  },
  {
    id: "meow-planet",
    name: "Meow Planet",
    handle: "@meowplanet",
    avatar: photo("photo-1533738363-b7f9aef128ce", "w=256&h=256"),
    banner: photo("photo-1533738363-b7f9aef128ce", "w=1600&h=400"),
    tagline: "Cat life below the stars",
    subscriberCount: 7_700_000,
    videoCount: 14,
    lastUploadDays: 8,
    subscribed: true,
  },
  {
    id: "cat-life-daily",
    name: "Cat Life Daily",
    handle: "@catlifedaily",
    avatar: photo("photo-1592194996308-7b43878e84a6", "w=256&h=256"),
    banner: photo("photo-1592194996308-7b43878e84a6", "w=1600&h=400"),
    tagline: "Growing up with kittens",
    subscriberCount: 6_300_000,
    videoCount: 9,
    lastUploadDays: 5,
    subscribed: true,
  },
  {
    id: "whisker-world",
    name: "Whisker World",
    handle: "@whiskerworld",
    avatar: photo("photo-1573865526739-10659fec78a5", "w=256&h=256"),
    banner: photo("photo-1511044567668-c4aa0d20da31", "w=1600&h=400"),
    tagline: "Stretch, relax, repeat",
    subscriberCount: 3_200_000,
    videoCount: 11,
    lastUploadDays: 11,
    subscribed: true,
  },
  {
    id: "purrfect-paws",
    name: "Purrfect Paws",
    handle: "@purrfectpaws",
    avatar: photo("photo-1519052537078-e6302a14975e", "w=256&h=256"),
    banner: photo("photo-1519052537078-e6302a14975e", "w=1600&h=400"),
    tagline: "Tiny paws, big adventures",
    subscriberCount: 1_100_000,
    videoCount: 6,
    lastUploadDays: 15,
    subscribed: true,
  },
  {
    id: "nap-club",
    name: "The Nap Club",
    handle: "@thenapclub",
    avatar: photo("photo-1478098711619-5ab0b478d6e6", "w=256&h=256"),
    banner: photo("photo-1513360371669-4adf3dd7dff8", "w=1600&h=400"),
    tagline: "Best naps in the house",
    subscriberCount: 890_000,
    videoCount: 18,
    lastUploadDays: 20,
    subscribed: true,
  },
  {
    id: "purrfect-pal",
    name: "Purrfect Pal",
    handle: "@purrfectpal",
    avatar: photo("photo-1574158622682-e40e69881006", "w=256&h=256"),
    banner: photo("photo-1543852786-1cf6624bdc87", "w=1600&h=400"),
    tagline: "Your daily dose of cute",
    subscriberCount: 50,
    videoCount: 12,
    lastUploadDays: 1,
    owned: true,
    subscribed: true,
  },
  {
    id: "chubby-cats",
    name: "Chubby Cats",
    handle: "@chubbycats",
    avatar: photo("photo-1596854407944-bf87f6fdd49e", "w=256&h=256"),
    banner: photo("photo-1596854407944-bf87f6fdd49e", "w=1600&h=400"),
    tagline: "Tabby table of cute",
    subscriberCount: 6_300_000,
    videoCount: 22,
    lastUploadDays: 3,
    subscribed: true,
  },
  {
    id: "pawlicious-treats",
    name: "Pawlicious Treats",
    handle: "@pawlicious",
    avatar: photo("photo-1543852786-1cf6624bdc87", "w=256&h=256"),
    banner: photo("photo-1543852786-1cf6624bdc87", "w=1600&h=400"),
    tagline: "Cat baking and snack time",
    subscriberCount: 2_400_000,
    videoCount: 81,
    lastUploadDays: 6,
    subscribed: true,
  },
  {
    id: "wild-whiskers",
    name: "Wild Whiskers",
    handle: "@wildwhiskers",
    avatar: photo("photo-1518791841217-8f162f1e1131", "w=256&h=256"),
    banner: photo("photo-1518791841217-8f162f1e1131", "w=1600&h=400"),
    tagline: "Jungle cat — the wild side",
    subscriberCount: 4_100_000,
    videoCount: 33,
    lastUploadDays: 7,
    subscribed: true,
  },
  {
    id: "the-cattery",
    name: "The Cattery",
    handle: "@thecattery",
    avatar: photo("photo-1526336024174-e58f5cdd8e13", "w=256&h=256"),
    banner: photo("photo-1526336024174-e58f5cdd8e13", "w=1600&h=400"),
    tagline: "A cozy colony of cats",
    subscriberCount: 980_000,
    videoCount: 16,
    lastUploadDays: 9,
    subscribed: true,
  },
  {
    id: "catalogue",
    name: "Cat-alogue",
    handle: "@catalogue",
    avatar: photo("photo-1577023311546-cdc07a8454d9", "w=256&h=256"),
    banner: photo("photo-1577023311546-cdc07a8454d9", "w=1600&h=400"),
    tagline: "Every breed, every vibe",
    subscriberCount: 1_800_000,
    videoCount: 40,
    lastUploadDays: 12,
    subscribed: true,
  },
  {
    id: "purrfect-shot",
    name: "The Purrfect Shot",
    handle: "@purrfectshot",
    avatar: photo("photo-1511044567668-c4aa0d20da31", "w=256&h=256"),
    banner: photo("photo-1511044567668-c4aa0d20da31", "w=1600&h=400"),
    tagline: "The purrfect shot for long naps",
    subscriberCount: 3_700_000,
    videoCount: 28,
    lastUploadDays: 10,
    subscribed: true,
  },
  {
    id: "happypaws",
    name: "HappyPaws",
    handle: "@happypaws",
    avatar: photo("photo-1513360371669-4adf3dd7dff8", "w=256&h=256"),
    banner: photo("photo-1513360371669-4adf3dd7dff8", "w=1600&h=400"),
    tagline: "Funny dose of cute",
    subscriberCount: 2_700_000,
    videoCount: 19,
    lastUploadDays: 13,
    subscribed: true,
  },
  {
    id: "meowmix",
    name: "MeowMix",
    handle: "@meowmix",
    avatar: photo("photo-1495360010541-f48722b34f7d", "w=256&h=256"),
    banner: photo("photo-1495360010541-f48722b34f7d", "w=1600&h=400"),
    tagline: "Happy CatsTV lo-fi mixes",
    subscriberCount: 28_200_000,
    videoCount: 55,
    lastUploadDays: 1,
    subscribed: true,
  },
  {
    id: "feline-scene",
    name: "The Feline Scene",
    handle: "@felinescene",
    avatar: photo("photo-1574158622682-e40e69881006", "w=256&h=256"),
    banner: photo("photo-1574158622682-e40e69881006", "w=1600&h=400"),
    tagline: "The feline scene of cute nate",
    subscriberCount: 3_200_000,
    videoCount: 2,
    lastUploadDays: 30,
    subscribed: true,
  },
  {
    id: "paw-prints",
    name: "Paw Prints",
    handle: "@pawprints",
    avatar: photo("photo-1415369629372-dd66df9cd76b", "w=256&h=256"),
    banner: photo("photo-1415369629372-dd66df9cd76b", "w=1600&h=400"),
    tagline: "Bat snoozing critics forever",
    subscriberCount: 1_700_000,
    videoCount: 1,
    lastUploadDays: 40,
    subscribed: true,
  },
  {
    id: "feline-friends",
    name: "Feline Friends",
    handle: "@felinefriends",
    avatar: photo("photo-1529778873920-4da4926a72c2", "w=256&h=256"),
    banner: photo("photo-1529778873920-4da4926a72c2", "w=1600&h=400"),
    tagline: "Projects and playdates",
    subscriberCount: 50,
    videoCount: 7,
    lastUploadDays: 0,
  },
  {
    id: "whiskers-paws",
    name: "Whiskers & Paws",
    handle: "@whiskersandpaws",
    avatar: photo("photo-1595433707802-6b2626ef1c91", "w=256&h=256"),
    banner: photo("photo-1595433707802-6b2626ef1c91", "w=1600&h=400"),
    tagline: "Whiskers, paws, and zoomies",
    subscriberCount: 80,
    videoCount: 2,
    lastUploadDays: 0,
  },
  {
    id: "neko-nation",
    name: "Neko Nation",
    handle: "@nekonation",
    avatar: photo("photo-1518791841217-8f162f1e1131", "w=256&h=256"),
    banner: photo("photo-1518791841217-8f162f1e1131", "w=1600&h=400"),
    tagline: "Cute news from every litter",
    subscriberCount: 120_000,
    videoCount: 7,
    lastUploadDays: 1,
  },
  {
    id: "cat-chats",
    name: "Cat Chats",
    handle: "@catchats",
    avatar: photo("photo-1514888286974-6c03e2ca1dba", "w=256&h=256"),
    banner: photo("photo-1514888286974-6c03e2ca1dba", "w=1600&h=400"),
    tagline: "Cats lite. Yarn optional.",
    subscriberCount: 12_700_000,
    videoCount: 64,
    lastUploadDays: 2,
  },
  {
    id: "purrsonalities",
    name: "Purrsonalities",
    handle: "@purrsonalities",
    avatar: photo("photo-1573865526739-10659fec78a5", "w=256&h=256"),
    banner: photo("photo-1573865526739-10659fec78a5", "w=1600&h=400"),
    tagline: "Big characters, bigger purrs",
    subscriberCount: 8_300_000,
    videoCount: 31,
    lastUploadDays: 3,
  },
];

export const SIDEBAR_CHANNEL_IDS = [
  "happycatstv",
  "kitty-corner",
  "meow-planet",
  "cat-life-daily",
  "whisker-world",
  "purrfect-paws",
  "nap-club",
] as const;

export const ALL_SUBSCRIPTION_IDS = [
  "happycatstv",
  "chubby-cats",
  "pawlicious-treats",
  "kitty-corner",
  "meow-planet",
  "wild-whiskers",
  "purrfect-pal",
  "the-cattery",
  "catalogue",
  "purrfect-shot",
  "happypaws",
  "meowmix",
  "feline-scene",
  "paw-prints",
] as const;

export const EXPLORE_CHANNEL_IDS = [
  "purrfect-pal",
  "feline-friends",
  "whiskers-paws",
  "neko-nation",
] as const;

export const TRENDING_CHANNEL_IDS = [
  "happycatstv",
  "kitty-corner",
  "cat-chats",
  "purrsonalities",
] as const;

export const VIDEOS: Video[] = [
  {
    id: "sleepy-kittens",
    title: "Sleepy Kittens – 3 Hours of Pure Cuteness",
    channelId: "happycatstv",
    views: "12M views",
    uploadedAgo: "1 year ago",
    duration: "8:24",
    thumbnail: photo("photo-1589883661923-6476cb0ae9f2", "w=1280&h=720"),
    thumbnailAlt: "Two orange kittens sleeping beside a teddy bear",
    categories: ["Kittens", "Adorable", "Relaxing"],
  },
  {
    id: "kitten-playtime",
    title: "Kitten Playtime: Tiny Paws, Big Personality!",
    channelId: "kitty-corner",
    views: "8.7M views",
    uploadedAgo: "1 year ago",
    duration: "6:12",
    thumbnail: photo("photo-1596854407944-bf87f6fdd49e", "w=1280&h=720"),
    thumbnailAlt: "Gray and white kitten reaching a paw toward the camera",
    overlay: "Play Time!",
    categories: ["Playtime", "Kittens", "Funny Cats", "Live"],
  },
  {
    id: "cool-cats",
    title: "Cool Cats Compilation | The Most Stylish Cats Ever!",
    channelId: "meow-planet",
    views: "14M views",
    uploadedAgo: "2 years ago",
    duration: "10:35",
    thumbnail: photo("photo-1533738363-b7f9aef128ce", "w=1280&h=720"),
    thumbnailAlt: "Orange cat wearing round sunglasses outdoors",
    categories: ["Compilation", "Adorable", "Funny Cats"],
  },
  {
    id: "four-kittens",
    title: "Four Little Kittens – Growing Up Together",
    channelId: "cat-life-daily",
    views: "6.3M views",
    uploadedAgo: "1 year ago",
    duration: "7:20",
    thumbnail: photo("photo-1573865526739-10659fec78a5", "w=1280&h=720"),
    thumbnailAlt: "Four kittens sitting together in a cardboard box",
    categories: ["Kittens", "Adorable"],
  },
  {
    id: "cat-yoga",
    title: "Cat Yoga! Stretch, Relax, Repeat",
    channelId: "whisker-world",
    views: "3.2M views",
    uploadedAgo: "1 year ago",
    duration: "9:15",
    thumbnail: photo("photo-1511044567668-c4aa0d20da31", "w=1280&h=720"),
    thumbnailAlt: "Tabby cat stretching on a yoga mat",
    categories: ["Relaxing", "Cat Care"],
  },
  {
    id: "cozy-vibes",
    title: "Relaxing Cat Music & Cozy Vibes – Sleep Better with Cats",
    channelId: "happycatstv",
    views: "7.9M views",
    uploadedAgo: "2 years ago",
    duration: "11:22",
    thumbnail: photo("photo-1513360371669-4adf3dd7dff8", "w=1280&h=720"),
    thumbnailAlt: "Orange cat sleeping in a fluffy cat bed",
    categories: ["Relaxing", "Adorable"],
  },
];

export const SHORTS: Video[] = showcaseShorts.map((short) => ({
  ...short,
  views: formatViewLabel(parseViewCount(short.views)),
  uploadedAgo: short.uploadedAgo,
  categories: short.categories as Category[],
  isShort: true,
}));

export function getChannel(channelId: string) {
  const channel = CHANNELS.find((item) => item.id === channelId);
  if (!channel) {
    throw new Error(`Unknown channel: ${channelId}`);
  }
  return channel;
}

export function findChannel(channelId: string) {
  return CHANNELS.find((item) => item.id === channelId);
}

export function channelsByIds(ids: readonly string[]) {
  return ids.map((id) => getChannel(id));
}

export function filterVideos(videos: Video[], category: Category) {
  if (category === "All") {
    return videos;
  }
  return videos.filter((video) => video.categories.includes(category));
}

export function videosForChannel(channelId: string) {
  return VIDEOS.filter((video) => video.channelId === channelId);
}

export function shortsForChannel(channelId: string) {
  return SHORTS.filter((video) => video.channelId === channelId);
}

export function allVideos() {
  return [...VIDEOS, ...SHORTS];
}

export function findVideo(videoId: string) {
  return allVideos().find((video) => video.id === videoId);
}

export function findShort(shortId: string) {
  return SHORTS.find((video) => video.id === shortId);
}

export function relatedVideos(videoId: string) {
  return VIDEOS.filter((video) => video.id !== videoId);
}

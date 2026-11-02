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
  subscribers: string;
  subscriberCount: number;
  videoCount: string;
  videos: number;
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
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  categories: Category[];
  script?: string;
  sourceUrl?: string;
  live?: boolean;
  overlay?: string;
};

function photo(id: string, size: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&${size}&q=80`;
}

export const CHANNELS: Channel[] = [
  {
    id: "happycatstv",
    name: "HappyCatsTV",
    handle: "@happycatstv",
    avatar: photo("photo-1514888286974-6c03e2ca1dba", "w=256&h=256"),
    banner: photo("photo-1514888286974-6c03e2ca1dba", "w=1600&h=400"),
    tagline: "Your daily dose of cute",
    subscribers: "3.2M subscribers",
    subscriberCount: 3_200_000,
    videoCount: "7 videos",
    videos: 7,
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
    subscribers: "8.7M subscribers",
    subscriberCount: 8_700_000,
    videoCount: "7 videos",
    videos: 7,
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
    subscribers: "7.7M subscribers",
    subscriberCount: 7_700_000,
    videoCount: "14 videos",
    videos: 14,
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
    subscribers: "6.3M subscribers",
    subscriberCount: 6_300_000,
    videoCount: "9 videos",
    videos: 9,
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
    subscribers: "3.2M subscribers",
    subscriberCount: 3_200_000,
    videoCount: "11 videos",
    videos: 11,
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
    subscribers: "1.1M subscribers",
    subscriberCount: 1_100_000,
    videoCount: "6 videos",
    videos: 6,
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
    subscribers: "890K subscribers",
    subscriberCount: 890_000,
    videoCount: "18 videos",
    videos: 18,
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
    subscribers: "50 subscribers",
    subscriberCount: 50,
    videoCount: "12 videos",
    videos: 12,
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
    subscribers: "6.3M subscribers",
    subscriberCount: 6_300_000,
    videoCount: "22 videos",
    videos: 22,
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
    subscribers: "2.4M subscribers",
    subscriberCount: 2_400_000,
    videoCount: "8.1M videos",
    videos: 81,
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
    subscribers: "4.1M subscribers",
    subscriberCount: 4_100_000,
    videoCount: "3.3M videos",
    videos: 33,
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
    subscribers: "980K subscribers",
    subscriberCount: 980_000,
    videoCount: "16 videos",
    videos: 16,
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
    subscribers: "1.8M subscribers",
    subscriberCount: 1_800_000,
    videoCount: "40 videos",
    videos: 40,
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
    subscribers: "3.7M subscribers",
    subscriberCount: 3_700_000,
    videoCount: "28 videos",
    videos: 28,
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
    subscribers: "2.7M subscribers",
    subscriberCount: 2_700_000,
    videoCount: "19 videos",
    videos: 19,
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
    subscribers: "28.2M subscribers",
    subscriberCount: 28_200_000,
    videoCount: "55 videos",
    videos: 55,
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
    subscribers: "3.2M subscribers",
    subscriberCount: 3_200_000,
    videoCount: "2 videos",
    videos: 2,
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
    subscribers: "1.7M subscribers",
    subscriberCount: 1_700_000,
    videoCount: "1 videos",
    videos: 1,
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
    subscribers: "50 subscribers",
    subscriberCount: 50,
    videoCount: "7 videos",
    videos: 7,
    lastUploadDays: 0,
  },
  {
    id: "whiskers-paws",
    name: "Whiskers & Paws",
    handle: "@whiskersandpaws",
    avatar: photo("photo-1595433707802-6b2626ef1c91", "w=256&h=256"),
    banner: photo("photo-1595433707802-6b2626ef1c91", "w=1600&h=400"),
    tagline: "Whiskers, paws, and zoomies",
    subscribers: "80 subscribers",
    subscriberCount: 80,
    videoCount: "2 videos",
    videos: 2,
    lastUploadDays: 0,
  },
  {
    id: "neko-nation",
    name: "Neko Nation",
    handle: "@nekonation",
    avatar: photo("photo-1518791841217-8f162f1e1131", "w=256&h=256"),
    banner: photo("photo-1518791841217-8f162f1e1131", "w=1600&h=400"),
    tagline: "Cute news from every litter",
    subscribers: "120K subscribers",
    subscriberCount: 120_000,
    videoCount: "7 videos",
    videos: 7,
    lastUploadDays: 1,
  },
  {
    id: "cat-chats",
    name: "Cat Chats",
    handle: "@catchats",
    avatar: photo("photo-1514888286974-6c03e2ca1dba", "w=256&h=256"),
    banner: photo("photo-1514888286974-6c03e2ca1dba", "w=1600&h=400"),
    tagline: "Cats lite. Yarn optional.",
    subscribers: "12.7M subscribers",
    subscriberCount: 12_700_000,
    videoCount: "64 videos",
    videos: 64,
    lastUploadDays: 2,
  },
  {
    id: "purrsonalities",
    name: "Purrsonalities",
    handle: "@purrsonalities",
    avatar: photo("photo-1573865526739-10659fec78a5", "w=256&h=256"),
    banner: photo("photo-1573865526739-10659fec78a5", "w=1600&h=400"),
    tagline: "Big characters, bigger purrs",
    subscribers: "8.3M subscribers",
    subscriberCount: 8_300_000,
    videoCount: "31 videos",
    videos: 31,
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

export const SHORTS: Video[] = [
  {
    id: "little-jumper",
    title: "Little Jumper!",
    channelId: "kitty-corner",
    views: "3.2M",
    uploadedAgo: "2 weeks ago",
    duration: "0:15",
    thumbnail: photo("photo-1595433707802-6b2626ef1c91", "w=720&h=1280"),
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
    thumbnail: photo("photo-1574158622682-e40e69881006", "w=720&h=1280"),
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
    thumbnail: photo("photo-1514888286974-6c03e2ca1dba", "w=720&h=1280"),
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
    thumbnail: photo("photo-1519052537078-e6302a14975e", "w=720&h=1280"),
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
    thumbnail: photo("photo-1543852786-1cf6624bdc87", "w=720&h=1280"),
    thumbnailAlt: "Cat wearing a yellow hood",
    categories: ["Shorts", "Funny Cats", "Compilation"],
  },
  {
    id: "best-friends",
    title: "Best Friends",
    channelId: "happycatstv",
    views: "6.1M",
    uploadedAgo: "3 months ago",
    duration: "0:13",
    thumbnail: photo("photo-1526336024174-e58f5cdd8e13", "w=720&h=1280"),
    thumbnailAlt: "Two kittens nuzzling together",
    categories: ["Shorts", "Adorable", "Kittens"],
  },
];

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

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
  verified?: boolean;
  live?: boolean;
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
  live?: boolean;
  overlay?: string;
};

export const CHANNELS: Channel[] = [
  {
    id: "happycatstv",
    name: "HappyCatsTV",
    handle: "@happycatstv",
    avatar:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=128&h=128&q=80",
    verified: true,
    live: true,
  },
  {
    id: "kitty-corner",
    name: "Kitty Corner",
    handle: "@kittycorner",
    avatar:
      "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=128&h=128&q=80",
    verified: true,
  },
  {
    id: "meow-planet",
    name: "Meow Planet",
    handle: "@meowplanet",
    avatar:
      "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=128&h=128&q=80",
  },
  {
    id: "cat-life-daily",
    name: "Cat Life Daily",
    handle: "@catlifedaily",
    avatar:
      "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=128&h=128&q=80",
  },
  {
    id: "whisker-world",
    name: "Whisker World",
    handle: "@whiskerworld",
    avatar:
      "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=128&h=128&q=80",
  },
  {
    id: "purrfect-paws",
    name: "Purrfect Paws",
    handle: "@purrfectpaws",
    avatar:
      "https://images.unsplash.com/photo-1519052537078-e6302a14975e?auto=format&fit=crop&w=128&h=128&q=80",
  },
  {
    id: "nap-club",
    name: "The Nap Club",
    handle: "@thenapclub",
    avatar:
      "https://images.unsplash.com/photo-1478098711619-5ab0b478d6e6?auto=format&fit=crop&w=128&h=128&q=80",
  },
];

export const VIDEOS: Video[] = [
  {
    id: "sleepy-kittens",
    title: "Sleepy Kittens – 3 Hours of Pure Cuteness",
    channelId: "happycatstv",
    views: "12M views",
    uploadedAgo: "1 year ago",
    duration: "8:24",
    thumbnail:
      "https://images.unsplash.com/photo-1589883661923-6476cb0ae9f2?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1511044567668-c4aa0d20da31?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?auto=format&fit=crop&w=1280&h=720&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1595433707802-6b2626ef1c91?auto=format&fit=crop&w=720&h=1280&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=720&h=1280&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=720&h=1280&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1519052537078-e6302a14975e?auto=format&fit=crop&w=720&h=1280&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1543852786-1cf6624bdc87?auto=format&fit=crop&w=720&h=1280&q=80",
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
    thumbnail:
      "https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?auto=format&fit=crop&w=720&h=1280&q=80",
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

export function filterVideos(videos: Video[], category: Category) {
  if (category === "All") {
    return videos;
  }
  return videos.filter((video) => video.categories.includes(category));
}

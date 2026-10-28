"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  BellIcon,
  ChevronDownIcon,
  CreateIcon,
  HistoryIcon,
  HomeIcon,
  LikedIcon,
  MenuIcon,
  MicIcon,
  PlayIcon,
  SearchIcon,
  ShortsIcon,
  SubscriptionsIcon,
  WatchLaterIcon,
  YouIcon,
} from "@/components/icons";
import { APP_NAME } from "@/lib/constants";
import { SIDEBAR_CHANNEL_IDS, getChannel } from "@/lib/catalog";

const LIBRARY_NAV = [
  { href: "#you", label: "You", icon: YouIcon },
  { href: "#history", label: "History", icon: HistoryIcon },
  { href: "#watch-later", label: "Watch Later", icon: WatchLaterIcon },
  { href: "#liked", label: "Liked Videos", icon: LikedIcon },
] as const;

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAllChannels, setShowAllChannels] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const dark =
    pathname.startsWith("/subscriptions") || pathname.startsWith("/channel");
  const searchingChannels = pathname.startsWith("/subscriptions");
  const searchPlaceholder = searchingChannels
    ? "Search for channels..."
    : "Search for cute cats, funny moments, and more...";
  const searchAction = searchingChannels ? "/subscriptions" : "/";

  const sidebarChannels = SIDEBAR_CHANNEL_IDS.map((id) => getChannel(id));
  const visibleChannels = showAllChannels
    ? sidebarChannels
    : sidebarChannels.slice(0, 5);

  const primaryNav = [
    { href: "/", label: "Home", icon: HomeIcon, current: pathname === "/" },
    {
      href: "/#cat-shorts",
      label: "Shorts",
      icon: ShortsIcon,
      current: false,
    },
    {
      href: "/subscriptions",
      label: "Subscriptions",
      icon: SubscriptionsIcon,
      current: dark,
    },
  ];

  const t = dark
    ? {
        shell: "bg-[#0f0f0f] text-zinc-100",
        header: "border-zinc-800 bg-[#0f0f0f]",
        iconBtn: "text-zinc-300 hover:bg-zinc-800",
        searchWrap:
          "border-zinc-700 bg-[#1a1a1a] focus-within:border-zinc-500",
        searchInput: "text-zinc-100 placeholder:text-zinc-500",
        aside: "border-zinc-800 bg-[#0f0f0f]",
        navIdle: "text-zinc-300 hover:bg-zinc-800",
        navActive: "bg-[#5c2a40] text-[#ff8ab3]",
        divider: "border-zinc-800",
        muted: "text-zinc-500",
        overlay: "bg-black/60",
      }
    : {
        shell: "bg-white text-zinc-900",
        header: "border-zinc-200 bg-white",
        iconBtn: "text-zinc-700 hover:bg-zinc-100",
        searchWrap:
          "border-zinc-200 bg-[#f8f8f8] focus-within:border-zinc-400 focus-within:bg-white",
        searchInput: "text-zinc-800 placeholder:text-zinc-400",
        aside: "border-zinc-200 bg-white",
        navIdle: "text-zinc-700 hover:bg-zinc-100",
        navActive: "bg-[#ffe4ef] text-[#ff2d87]",
        divider: "border-zinc-100",
        muted: "text-zinc-500",
        overlay: "bg-black/30",
      };

  return (
    <div className={`flex min-h-full flex-col ${t.shell}`}>
      <header className={`sticky top-0 z-40 border-b ${t.header}`}>
        <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3 px-3 sm:px-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={`grid size-10 place-items-center rounded-full lg:hidden ${t.iconBtn}`}
              aria-label={sidebarOpen ? "Close menu" : "Open menu"}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <MenuIcon className="size-6" />
            </button>
            <Link href="/" className="flex items-center gap-2 px-1">
              <span className="grid size-8 place-items-center rounded-xl bg-[#ff2d87] text-white">
                <PlayIcon className="size-4 translate-x-px" />
              </span>
              <span className="text-xl font-bold tracking-tight text-[#ff2d87]">
                {APP_NAME}
              </span>
            </Link>
          </div>

          <form
            role="search"
            action={searchAction}
            className="mx-auto hidden w-full max-w-xl sm:flex"
            onSubmit={(event) => {
              if (!searchingChannels) {
                event.preventDefault();
              }
            }}
          >
            <label className="sr-only" htmlFor="site-search">
              {searchingChannels ? "Search channels" : "Search videos"}
            </label>
            <div
              className={`flex w-full overflow-hidden rounded-full border ${t.searchWrap}`}
            >
              <span className="grid w-10 place-items-center text-zinc-500">
                <SearchIcon className="size-4" />
              </span>
              <input
                id="site-search"
                name="q"
                type="search"
                placeholder={searchPlaceholder}
                className={`h-10 min-w-0 flex-1 bg-transparent pr-2 text-sm outline-none ${t.searchInput}`}
              />
              {searchingChannels ? (
                <span className="grid w-12 place-items-center text-zinc-500">
                  <MicIcon className="size-5" />
                </span>
              ) : (
                <button
                  type="submit"
                  className="grid w-12 place-items-center text-zinc-500 hover:text-zinc-300"
                  aria-label="Search"
                >
                  <SearchIcon className="size-5" />
                </button>
              )}
            </div>
          </form>

          <div className="flex shrink-0 items-center justify-end gap-1">
            <button
              type="button"
              className={`grid size-10 place-items-center rounded-full sm:hidden ${t.iconBtn}`}
              aria-label="Search"
              aria-expanded={mobileSearchOpen}
              onClick={() => setMobileSearchOpen((open) => !open)}
            >
              <SearchIcon className="size-5" />
            </button>
            <button
              type="button"
              className={`grid size-10 place-items-center rounded-full ${t.iconBtn}`}
              aria-label="Create"
            >
              <CreateIcon className="size-5" />
            </button>
            <button
              type="button"
              className={`grid size-10 place-items-center rounded-full ${t.iconBtn}`}
              aria-label="Notifications"
            >
              <BellIcon className="size-5" />
            </button>
            <button
              type="button"
              className="ml-1 grid size-8 place-items-center rounded-full bg-[#ff8aa8] text-sm font-semibold text-white"
              aria-label="Account"
            >
              R
            </button>
          </div>
        </div>
        {mobileSearchOpen ? (
          <form
            role="search"
            action={searchAction}
            className={`border-t px-3 py-2 sm:hidden ${t.divider}`}
            onSubmit={(event) => {
              if (!searchingChannels) {
                event.preventDefault();
              }
            }}
          >
            <label className="sr-only" htmlFor="site-search-mobile">
              Search
            </label>
            <div className={`flex overflow-hidden rounded-full border ${t.searchWrap}`}>
              <input
                id="site-search-mobile"
                name="q"
                type="search"
                placeholder={searchPlaceholder}
                className={`h-10 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none ${t.searchInput}`}
              />
              <button
                type="submit"
                className="grid w-12 place-items-center text-zinc-500"
                aria-label="Search"
              >
                <SearchIcon className="size-5" />
              </button>
            </div>
          </form>
        ) : null}
      </header>

      <div className="flex min-h-0 flex-1">
        {sidebarOpen ? (
          <button
            type="button"
            className={`fixed inset-0 z-20 lg:hidden ${t.overlay}`}
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        <aside
          className={`fixed inset-y-0 left-0 z-30 w-60 overflow-y-auto border-r pt-16 transition-transform duration-200 lg:static lg:translate-x-0 lg:pt-0 ${t.aside} ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="flex flex-col gap-1 px-3 py-4 text-sm">
            {primaryNav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.current ? "page" : undefined}
                className={`flex items-center gap-4 rounded-xl px-3 py-2.5 font-medium ${
                  item.current ? t.navActive : t.navIdle
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="size-5" />
                {item.label}
              </Link>
            ))}

            <div className={`my-2 border-t ${t.divider}`} />

            {LIBRARY_NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 rounded-xl px-3 py-2.5 font-medium ${t.navIdle}`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="size-5" />
                {item.label}
              </a>
            ))}

            <div className={`my-2 border-t ${t.divider}`} />

            <p
              className={`px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide ${t.muted}`}
            >
              Subscriptions
            </p>
            {visibleChannels.map((channel) => (
              <Link
                key={channel.id}
                href={`/channel/${channel.id}`}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 ${t.navIdle}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-zinc-700">
                  <Image
                    src={channel.avatar}
                    alt=""
                    fill
                    sizes="28px"
                    unoptimized
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1 truncate">{channel.name}</span>
                {channel.live ? (
                  <span className="size-2 rounded-full bg-[#ff2d87]" />
                ) : null}
              </Link>
            ))}
            <button
              type="button"
              className={`flex items-center gap-4 rounded-xl px-3 py-2.5 text-left font-medium ${t.navIdle}`}
              onClick={() => setShowAllChannels((open) => !open)}
            >
              <ChevronDownIcon
                className={`size-5 transition ${showAllChannels ? "rotate-180" : ""}`}
              />
              {showAllChannels ? "Show less" : "Show more"}
            </button>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

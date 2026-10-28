"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  BellIcon,
  ChevronDownIcon,
  CreateIcon,
  HistoryIcon,
  HomeIcon,
  LikedIcon,
  MenuIcon,
  PlayIcon,
  SearchIcon,
  ShortsIcon,
  SubscriptionsIcon,
  WatchLaterIcon,
  YouIcon,
} from "@/components/icons";
import { APP_NAME } from "@/lib/constants";
import { CHANNELS } from "@/lib/catalog";

const PRIMARY_NAV = [
  { href: "/", label: "Home", icon: HomeIcon, current: true },
  { href: "#cat-shorts", label: "Shorts", icon: ShortsIcon, current: false },
  {
    href: "#subscriptions",
    label: "Subscriptions",
    icon: SubscriptionsIcon,
    current: false,
  },
] as const;

const LIBRARY_NAV = [
  { href: "#you", label: "You", icon: YouIcon },
  { href: "#history", label: "History", icon: HistoryIcon },
  { href: "#watch-later", label: "Watch Later", icon: WatchLaterIcon },
  { href: "#liked", label: "Liked Videos", icon: LikedIcon },
] as const;

export function AppChrome({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAllChannels, setShowAllChannels] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const visibleChannels = showAllChannels ? CHANNELS : CHANNELS.slice(0, 5);

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
        <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3 px-3 sm:px-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100 lg:hidden"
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
            action="/"
            className="mx-auto hidden w-full max-w-xl sm:flex"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="sr-only" htmlFor="home-search">
              Search videos
            </label>
            <div className="flex w-full overflow-hidden rounded-full border border-zinc-200 bg-[#f8f8f8] focus-within:border-zinc-400 focus-within:bg-white">
              <input
                id="home-search"
                name="q"
                type="search"
                placeholder="Search for cute cats, funny moments, and more..."
                className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
              />
              <button
                type="submit"
                className="grid w-12 place-items-center text-zinc-500 hover:text-zinc-800"
                aria-label="Search"
              >
                <SearchIcon className="size-5" />
              </button>
            </div>
          </form>

          <div className="flex shrink-0 items-center justify-end gap-1">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100 sm:hidden"
              aria-label="Search"
              aria-expanded={mobileSearchOpen}
              onClick={() => setMobileSearchOpen((open) => !open)}
            >
              <SearchIcon className="size-5" />
            </button>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100"
              aria-label="Create"
            >
              <CreateIcon className="size-5" />
            </button>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100"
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
            action="/"
            className="border-t border-zinc-100 px-3 py-2 sm:hidden"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="sr-only" htmlFor="home-search-mobile">
              Search videos
            </label>
            <div className="flex overflow-hidden rounded-full border border-zinc-200 bg-[#f8f8f8]">
              <input
                id="home-search-mobile"
                name="q"
                type="search"
                placeholder="Search for cute cats..."
                className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-zinc-400"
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
            className="fixed inset-0 z-20 bg-black/30 lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        <aside
          id="subscriptions"
          className={`fixed inset-y-0 left-0 z-30 w-60 overflow-y-auto border-r border-zinc-200 bg-white pt-16 transition-transform duration-200 lg:static lg:translate-x-0 lg:pt-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="flex flex-col gap-1 px-3 py-4 text-sm">
            {PRIMARY_NAV.map((item) => {
              const className = `flex items-center gap-4 rounded-xl px-3 py-2.5 font-medium ${
                item.current
                  ? "bg-[#ffe4ef] text-[#ff2d87]"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`;
              const content = (
                <>
                  <item.icon className="size-5" />
                  {item.label}
                </>
              );
              return item.href.startsWith("#") ? (
                <a
                  key={item.label}
                  href={item.href}
                  className={className}
                  onClick={() => setSidebarOpen(false)}
                >
                  {content}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className={className}
                  onClick={() => setSidebarOpen(false)}
                >
                  {content}
                </Link>
              );
            })}

            <div className="my-2 border-t border-zinc-100" />

            {LIBRARY_NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="flex items-center gap-4 rounded-xl px-3 py-2.5 font-medium text-zinc-700 hover:bg-zinc-100"
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="size-5" />
                {item.label}
              </a>
            ))}

            <div className="my-2 border-t border-zinc-100" />

            <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Subscriptions
            </p>
            {visibleChannels.map((channel) => (
              <Link
                key={channel.id}
                href={`#${channel.id}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-zinc-700 hover:bg-zinc-100"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-zinc-200">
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
              className="flex items-center gap-4 rounded-xl px-3 py-2.5 text-left font-medium text-zinc-700 hover:bg-zinc-100"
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

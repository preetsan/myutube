"use client";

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
import { signOutAction } from "@/app/auth-actions";
import { AvatarImage } from "@/components/remote-image";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Channel } from "@/lib/catalog";
import { APP_NAME, FALLBACK_CURRENT_USER, type CurrentUser } from "@/lib/constants";

const LIBRARY_NAV = [
  { href: "#you", label: "You", icon: YouIcon },
  { href: "#history", label: "History", icon: HistoryIcon },
  { href: "#watch-later", label: "Watch Later", icon: WatchLaterIcon },
  { href: "#liked", label: "Liked Videos", icon: LikedIcon },
] as const;

export function AppChrome({
  children,
  sidebarChannels,
  currentUser = FALLBACK_CURRENT_USER,
}: {
  children: React.ReactNode;
  sidebarChannels: Channel[];
  currentUser?: CurrentUser;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAllChannels, setShowAllChannels] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const searchingChannels = pathname.startsWith("/subscriptions");
  const searchPlaceholder = searchingChannels
    ? "Search for channels..."
    : "Search for cute cats, funny moments, and more...";
  const searchAction = searchingChannels ? "/subscriptions" : "/";

  const visibleChannels = showAllChannels
    ? sidebarChannels
    : sidebarChannels.slice(0, 5);

  const primaryNav = [
    { href: "/", label: "Home", icon: HomeIcon, current: pathname === "/" },
    {
      href: "/shorts",
      label: "Shorts",
      icon: ShortsIcon,
      current: pathname.startsWith("/shorts"),
    },
    {
      href: "/subscriptions",
      label: "Subscriptions",
      icon: SubscriptionsIcon,
      current: pathname.startsWith("/subscriptions"),
    },
  ];

  const t = {
    shell: "bg-background text-foreground",
    header: "border-zinc-200 bg-background dark:border-zinc-800",
    iconBtn:
      "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
    searchWrap:
      "border-zinc-200 bg-[#f8f8f8] focus-within:border-zinc-400 focus-within:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-zinc-500 dark:focus-within:bg-zinc-950",
    searchInput:
      "text-zinc-800 placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500",
    aside: "border-zinc-200 bg-background dark:border-zinc-800",
    navIdle:
      "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
    navActive:
      "bg-[#ffe4ef] text-[#ff2d87] dark:bg-[#3a1524] dark:text-[#ff6aa8]",
    divider: "border-zinc-100 dark:border-zinc-800",
    muted: "text-zinc-500 dark:text-zinc-400",
    overlay: "bg-black/40",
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
                  className="grid w-12 place-items-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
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
            <ThemeToggle />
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
            {currentUser.signedIn ? (
              <>
                {currentUser.admin ? (
                  <Link
                    href="/admin"
                    className={`hidden h-8 items-center rounded-lg px-2 text-sm font-medium sm:inline-flex ${t.iconBtn}`}
                  >
                    Admin
                  </Link>
                ) : null}
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className={`hidden h-8 items-center rounded-lg px-2 text-sm font-medium sm:inline-flex ${t.iconBtn}`}
                  >
                    Sign out
                  </button>
                </form>
                <span
                  className="relative ml-1 size-8 overflow-hidden rounded-full bg-[#ff8aa8] text-sm font-semibold text-white"
                  aria-label={`Account, ${currentUser.name}`}
                >
                  <AvatarImage src={currentUser.avatar} label={currentUser.name} sizes="32px" />
                </span>
              </>
            ) : (
              <Link
                href="/sign-in"
                className="ml-1 inline-flex h-8 items-center rounded-lg bg-[#ff2d87] px-3 text-sm font-semibold text-white hover:bg-[#e02678]"
              >
                Sign in
              </Link>
            )}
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
                <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                  <AvatarImage src={channel.avatar} label={channel.name} sizes="28px" />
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

"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { MicIcon, SearchIcon } from "@/components/icons";

const SEARCH_WRAP =
  "border-zinc-200 bg-[#f8f8f8] focus-within:border-zinc-400 focus-within:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-zinc-500 dark:focus-within:bg-zinc-950";
const SEARCH_INPUT =
  "text-zinc-800 placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500";
const SEARCH_DIVIDER = "border-zinc-100 dark:border-zinc-800";

export function SiteSearchFallback({ variant }: { variant: "desktop" | "mobile" }) {
  return (
    <SiteSearchForm
      variant={variant}
      action="/"
      searchingChannels={false}
      searchQuery=""
      pathname="/"
    />
  );
}

export function SiteSearch({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchingChannels = pathname.startsWith("/subscriptions");
  return (
    <SiteSearchForm
      variant={variant}
      action={searchingChannels ? "/subscriptions" : "/"}
      searchingChannels={searchingChannels}
      searchQuery={searchParams.get("q") ?? ""}
      pathname={pathname}
    />
  );
}

function SiteSearchForm({
  variant,
  action,
  searchingChannels,
  searchQuery,
  pathname,
}: {
  variant: "desktop" | "mobile";
  action: string;
  searchingChannels: boolean;
  searchQuery: string;
  pathname: string;
}) {
  if (variant === "mobile") {
    return (
      <form role="search" action={action} className={`border-t px-3 py-2 sm:hidden ${SEARCH_DIVIDER}`}>
        <label className="sr-only" htmlFor="site-search-mobile">
          Search
        </label>
        <div className={`flex overflow-hidden rounded-full border ${SEARCH_WRAP}`}>
          <input
            id="site-search-mobile"
            name="q"
            type="search"
            defaultValue={searchQuery}
            key={`mobile:${pathname}:${searchQuery}`}
            placeholder={
              searchingChannels
                ? "Search for channels..."
                : "Search for cute cats, funny moments, and more..."
            }
            className={`h-10 min-w-0 flex-1 bg-transparent px-4 text-sm outline-none ${SEARCH_INPUT}`}
          />
          <button type="submit" className="grid w-12 place-items-center text-zinc-500" aria-label="Search">
            <SearchIcon className="size-5" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <form role="search" action={action} className="mx-auto hidden w-full max-w-xl sm:flex">
      <label className="sr-only" htmlFor="site-search">
        {searchingChannels ? "Search channels" : "Search videos"}
      </label>
      <div className={`flex w-full overflow-hidden rounded-full border ${SEARCH_WRAP}`}>
        <span className="grid w-10 place-items-center text-zinc-500">
          <SearchIcon className="size-4" />
        </span>
        <input
          id="site-search"
          name="q"
          type="search"
          defaultValue={searchQuery}
          key={`${pathname}:${searchQuery}`}
          placeholder={
            searchingChannels
              ? "Search for channels..."
              : "Search for cute cats, funny moments, and more..."
          }
          className={`h-10 min-w-0 flex-1 bg-transparent pr-2 text-sm outline-none ${SEARCH_INPUT}`}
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
  );
}

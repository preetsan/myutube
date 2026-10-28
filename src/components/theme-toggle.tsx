"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { themeCookieString, type Theme } from "@/lib/theme";

function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  document.cookie = themeCookieString(theme);
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      className="grid size-10 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
      aria-label="Toggle theme"
      onClick={() => {
        applyTheme(currentTheme() === "dark" ? "light" : "dark");
      }}
    >
      <SunIcon className="hidden size-5 dark:block" />
      <MoonIcon className="size-5 dark:hidden" />
    </button>
  );
}

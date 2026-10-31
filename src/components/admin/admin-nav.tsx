"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/channels", label: "Channels" },
  { href: "/admin/videos", label: "Videos" },
  { href: "/admin/video-categories", label: "Categories" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/comments", label: "Comments" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {LINKS.map((link) => {
        const current =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={false}
            className={`block rounded-lg px-3 py-2 text-sm ${
              current
                ? "bg-[#ff2d87] font-medium text-white"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

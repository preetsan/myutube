import Link from "next/link";

import { signOutAction } from "@/app/auth-actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/lib/auth-guard";
import { APP_NAME } from "@/lib/constants";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-full flex-col bg-background text-foreground lg:flex-row">
      <aside className="border-b border-zinc-200 p-4 lg:w-60 lg:border-b-0 lg:border-r dark:border-zinc-800">
        <Link href="/admin" className="mb-4 block text-lg font-semibold tracking-tight">
          {APP_NAME} admin
        </Link>
        <AdminNav />
        <Link
          href="/"
          className="mt-6 inline-block text-sm text-zinc-500 hover:text-foreground"
        >
          ← Back to site
        </Link>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-3 border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
          <span className="truncate text-sm text-zinc-500">{session.user.email}</span>
          <form action={signOutAction}>
            <button type="submit" className="text-sm text-zinc-500 hover:text-foreground">
              Sign out
            </button>
          </form>
          <ThemeToggle />
        </header>
        <div className="flex-1 px-4 py-6 sm:px-8">{children}</div>
      </div>
    </div>
  );
}

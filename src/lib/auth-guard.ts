import "server-only";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";

export async function getAuthSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireAdmin() {
  const session = await getAuthSession();
  if (!session) {
    redirect("/sign-in?next=/admin");
  }
  const [row] = await db
    .select({ admin: users.admin })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!row?.admin) {
    redirect("/sign-in?error=admin&next=/admin");
  }
  return session;
}

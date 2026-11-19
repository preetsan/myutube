import "server-only";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";

export const getAuthSession = cache(async () => {
  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
});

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

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/lib/db";
import { accounts, sessions, users, verifications } from "@/lib/schema";

function slugHandle(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug ? `@${slug}` : "@user";
}

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      handle: {
        type: "string",
        required: false,
        defaultValue: "@user",
        input: true,
      },
      admin: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
    fields: {
      image: "avatar",
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const record = user as typeof user & { handle?: string; avatar?: string };
          return {
            data: {
              ...record,
              handle: record.handle?.trim() || slugHandle(record.name || record.email),
              avatar: record.avatar ?? "",
              admin: false,
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

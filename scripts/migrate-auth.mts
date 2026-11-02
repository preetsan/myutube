import { randomBytes } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";

import { ADMIN_EMAIL, catalogEmail, CURRENT_USER_ID } from "../src/lib/constants.ts";
import { client, db } from "./db.mts";
import { accounts, users } from "../src/lib/schema.ts";

const envPath = path.join(process.cwd(), ".env");

async function ensureEnv(key: string, value: string) {
  const current = await readFile(envPath, "utf8");
  if (new RegExp(`^${key}=`, "m").test(current)) {
    return;
  }
  await appendFile(envPath, `\n${key}=${value}\n`);
}

await db.execute(sql`alter table users add column if not exists email text`);
await db.execute(sql`alter table users add column if not exists email_verified boolean not null default false`);
await db.execute(sql`alter table users add column if not exists admin boolean not null default false`);
await db.execute(sql`alter table users add column if not exists updated_at timestamptz not null default now()`);

const existing = await db.select({ id: users.id, email: users.email }).from(users);
for (const row of existing) {
  const email = row.email?.includes("@") ? row.email : catalogEmail(row.id);
  await db
    .update(users)
    .set({
      email,
      updatedAt: new Date(),
    })
    .where(eq(users.id, row.id));
}

await db.execute(sql`
  update users set admin = true, email = ${ADMIN_EMAIL} where id = ${CURRENT_USER_ID}
`);

await db.execute(sql`
  do $$
  begin
    if not exists (
      select 1 from pg_constraint
      where conname = 'users_email_unique'
      and conrelid = 'public.users'::regclass
    ) then
      alter table users add constraint users_email_unique unique (email);
    end if;
  end $$
`);

await db.execute(sql`alter table users alter column email set not null`);

await db.execute(sql`
  create table if not exists sessions (
    id text primary key,
    expires_at timestamptz not null,
    token text not null unique,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    ip_address text,
    user_agent text,
    user_id text not null references users(id) on delete cascade
  )
`);
await db.execute(sql`create index if not exists sessions_user_id_idx on sessions (user_id)`);

await db.execute(sql`
  create table if not exists accounts (
    id text primary key,
    account_id text not null,
    provider_id text not null,
    user_id text not null references users(id) on delete cascade,
    access_token text,
    refresh_token text,
    id_token text,
    access_token_expires_at timestamptz,
    refresh_token_expires_at timestamptz,
    scope text,
    password text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )
`);
await db.execute(sql`create index if not exists accounts_user_id_idx on accounts (user_id)`);

await db.execute(sql`
  create table if not exists verifications (
    id text primary key,
    identifier text not null,
    value text not null,
    expires_at timestamptz not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )
`);

const adminPassword = process.env.AUTH_ADMIN_PASSWORD || "changeme-admin";
await ensureEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
await ensureEnv("BETTER_AUTH_URL", "http://localhost:3000");
await ensureEnv("AUTH_ADMIN_EMAIL", ADMIN_EMAIL);
await ensureEnv("AUTH_ADMIN_PASSWORD", adminPassword);

const passwordHash = await hashPassword(adminPassword);
const [credential] = await db
  .select({ id: accounts.id })
  .from(accounts)
  .where(eq(accounts.userId, CURRENT_USER_ID))
  .limit(1);

if (credential) {
  await db
    .update(accounts)
    .set({
      password: passwordHash,
      providerId: "credential",
      accountId: CURRENT_USER_ID,
      updatedAt: new Date(),
    })
    .where(eq(accounts.id, credential.id));
} else {
  await db.insert(accounts).values({
    id: `credential-${CURRENT_USER_ID}`,
    accountId: CURRENT_USER_ID,
    providerId: "credential",
    userId: CURRENT_USER_ID,
    password: passwordHash,
  });
}

console.log(
  JSON.stringify({
    adminUser: CURRENT_USER_ID,
    adminEmail: ADMIN_EMAIL,
    passwordSource: process.env.AUTH_ADMIN_PASSWORD ? "AUTH_ADMIN_PASSWORD" : "changeme-admin",
  }),
);

await client.end({ timeout: 5 });

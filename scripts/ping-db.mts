import { sql } from "drizzle-orm";

import { client, db } from "./db.mts";

const result = await db.execute(
  sql`select current_database() as db, current_user as usr`,
);

const row = Array.isArray(result) ? result[0] : result;
console.log(JSON.stringify({ ok: true, ...(row as object) }));
await client.end({ timeout: 5 });

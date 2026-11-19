import { sql } from "drizzle-orm";

import { client, db } from "./db.mts";

await db.execute(sql`
  create index if not exists channels_subscriber_count_idx
  on channels (subscriber_count desc)
`);
console.log(JSON.stringify({ ok: true, index: "channels_subscriber_count_idx" }));
await client.end({ timeout: 5 });

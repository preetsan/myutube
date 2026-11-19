import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

function getConnectionString() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  let connectionString = databaseUrl;
  // Local Supabase Docker hostnames need the project resolver form.
  if (connectionString.includes("postgres:postgres@supabase_db_")) {
    const url = new URL(connectionString);
    url.hostname = url.hostname.split("_")[1] ?? url.hostname;
    connectionString = url.href;
  }

  return connectionString;
}

// Transaction-mode pooler (port 6543) cannot pipeline multiple queries on one
// connection. max_pipeline: 1 queues extras instead of hanging for minutes.
export const client = postgres(getConnectionString(), {
  prepare: false,
  ssl: "require",
  max: 3,
  max_pipeline: 1,
  fetch_types: false,
  idle_timeout: 20,
  connect_timeout: 15,
  connection: {
    statement_timeout: 8000,
  },
} as Parameters<typeof postgres>[1]);

export const db = drizzle(client, { schema });

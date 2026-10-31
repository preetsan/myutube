import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../src/lib/schema.ts";

function getConnectionString() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  let connectionString = databaseUrl;
  if (connectionString.includes("postgres:postgres@supabase_db_")) {
    const url = new URL(connectionString);
    url.hostname = url.hostname.split("_")[1] ?? url.hostname;
    connectionString = url.href;
  }

  return connectionString;
}

export const client = postgres(getConnectionString(), {
  prepare: false,
  ssl: "require",
  max: 4,
  max_pipeline: 1,
  fetch_types: false,
  idle_timeout: 20,
  connect_timeout: 15,
});

export const db = drizzle(client, { schema });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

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

// Transaction-mode pooler (port 6543): disable prepared statements.
export const client = postgres(getConnectionString(), {
  prepare: false,
  ssl: "require",
  max: 1,
});

export const db = drizzle(client);

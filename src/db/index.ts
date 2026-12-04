import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as schema from "./schema";

let cachedClient: Client | null = null;
let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDatabasePath(): string {
  return path.resolve(process.cwd(), "data", "sanctum.db");
}

export function getLibsqlClient(): Client {
  if (cachedClient) return cachedClient;
  const dbPath = getDatabasePath();
  if (!fs.existsSync(dbPath)) {
    throw new Error(
      `Curriculum database not found at ${dbPath}. Run the Python ETL pipeline first (npm run etl).`
    );
  }
  const url = pathToFileURL(dbPath).href;
  cachedClient = createClient({ url });
  return cachedClient;
}

export function getDb() {
  if (cachedDb) return cachedDb;
  const client = getLibsqlClient();
  cachedDb = drizzle(client, { schema });
  return cachedDb;
}

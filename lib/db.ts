import { neon } from "@neondatabase/serverless";

/**
 * Creates a Neon client for one request. Keeping this lazy means the app can
 * build without a database connection; only a real API call needs one.
 */
export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  return neon(databaseUrl);
}

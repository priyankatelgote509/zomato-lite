// A standalone look at the database, with no UI and no API in between.
// Run it with: npm run db:check

const { neon } = require("@neondatabase/serverless");

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "DATABASE_URL is missing. Run with: node --env-file=.env.local neon.js",
  );
  process.exit(1);
}

const sql = neon(databaseUrl);

async function main() {
  const restaurant = await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = 1
  `;
  console.log("\nRestaurant:");
  console.table(restaurant);

  const reviews = await sql`
    SELECT id, restaurant_id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = 1
    ORDER BY created_at ASC
  `;
  console.log("\nStored facts (one row per review):");
  console.table(reviews);

  const computed = await sql`
    SELECT
      AVG(rating)::float8 AS average_rating,
      COUNT(*)::int AS total_reviews
    FROM reviews
    WHERE restaurant_id = 1
  `;
  console.log("\nComputed answers (calculated now, not stored):");
  console.table(computed);

  const latest = await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = 1
    ORDER BY created_at DESC, id DESC
    LIMIT 1
  `;
  console.log("\nLatest review:");
  console.table(latest);

  const columns = await sql`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name IN ('restaurants', 'reviews')
    ORDER BY table_name, ordinal_position
  `;
  console.log("\nColumns that actually exist:");
  console.table(columns);
}

main().catch((error) => {
  console.error("Database check failed:", error);
  process.exit(1);
});

import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is missing. Add it to .env.local first.");
  process.exit(1);
}

const sql = neon(databaseUrl);

// 1. Apply db/schema.sql, one statement at a time.
const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
const statements = schema
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}
console.log(`Applied ${statements.length} schema statements.`);

// 2. Seed the one restaurant, but only if it is not there yet.
const existing = await sql`
  SELECT id FROM restaurants WHERE name = 'Ludhiana Burrito' LIMIT 1
`;

let restaurantId;

if (existing.length === 0) {
  const inserted = await sql`
    INSERT INTO restaurants (name, cuisine, area)
    VALUES ('Ludhiana Burrito', 'Indian', 'Sector 32')
    RETURNING id
  `;
  restaurantId = inserted[0].id;
} else {
  restaurantId = existing[0].id;
}

// 3. Seed three reviews only when the restaurant has none.
const reviewCount = await sql`
  SELECT COUNT(*)::int AS count FROM reviews WHERE restaurant_id = ${restaurantId}
`;

if (reviewCount[0].count === 0) {
  await sql`
    INSERT INTO reviews (restaurant_id, rating, comment, created_at)
    VALUES
      (${restaurantId}, 5, 'Paneer burrito is unreal',     NOW() - INTERVAL '8 days'),
      (${restaurantId}, 4, 'Good, but slow service',        NOW() - INTERVAL '6 days'),
      (${restaurantId}, 4, 'Solid. Would repeat.',          NOW() - INTERVAL '2 days')
  `;
}

// 4. Show what is actually in the two tables.
const rows = await sql`
  SELECT
    r.id AS restaurant_id,
    r.name,
    r.cuisine,
    r.area,
    rv.id AS review_id,
    rv.rating,
    rv.comment,
    rv.created_at
  FROM restaurants r
  LEFT JOIN reviews rv ON rv.restaurant_id = r.id
  ORDER BY rv.created_at ASC
`;

console.table(rows);
console.log(`Seeded restaurant ${restaurantId}: Ludhiana Burrito.`);

import { getSql } from "./db";
import type { RestaurantPageData, Review } from "./types";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function toReview(row: ReviewRow): Review {
  return {
    id: Number(row.id),
    rating: Number(row.rating),
    comment: String(row.comment),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/**
 * The one place that turns stored facts (restaurant rows + review rows) into
 * the shape the restaurant screen needs. Averages and counts are computed
 * here, on every request. They are never stored in a column.
 */
export async function getRestaurantPageData(
  restaurantId: number,
): Promise<RestaurantPageData | null> {
  const sql = getSql();

  const restaurants = (await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
    LIMIT 1
  `) as { id: number; name: string; cuisine: string; area: string }[];

  if (restaurants.length === 0) {
    return null;
  }

  const restaurant = restaurants[0];

  const stats = (await sql`
    SELECT
      AVG(rating)::float8 AS average_rating,
      COUNT(*)::int AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `) as { average_rating: number | null; total_reviews: number }[];

  const reviewRows = (await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC, id DESC
  `) as ReviewRow[];

  const allReviews = reviewRows.map(toReview);
  const latestReview = allReviews.length > 0 ? allReviews[0] : null;
  const olderReviews = allReviews.slice(1);

  const averageRating =
    stats[0].average_rating === null
      ? null
      : Math.round(Number(stats[0].average_rating) * 10) / 10;

  return {
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews: Number(stats[0].total_reviews),
    latestReview,
    reviews: olderReviews,
  };
}

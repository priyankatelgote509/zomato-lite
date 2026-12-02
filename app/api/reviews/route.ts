import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

type ReviewBody = {
  restaurantId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

export async function POST(request: Request) {
  let body: ReviewBody;

  try {
    body = (await request.json()) as ReviewBody;
  } catch {
    return NextResponse.json(
      { error: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const { restaurantId, rating, comment } = body;

  // 1. Rating must be a whole number from 1 to 5.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  // 2. Comment must contain something other than whitespace.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 },
    );
  }

  // 3. The restaurant must actually exist. This one is a database lookup.
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return NextResponse.json(
      { error: "That restaurant does not exist." },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();

    const restaurants = await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId} LIMIT 1
    `;

    if (restaurants.length === 0) {
      return NextResponse.json(
        { error: "That restaurant does not exist." },
        { status: 400 },
      );
    }

    const inserted = await sql`
      INSERT INTO reviews (restaurant_id, rating, comment)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()})
      RETURNING id
    `;

    return NextResponse.json(
      { success: true, reviewId: inserted[0].id },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { error: "Could not save the review." },
      { status: 500 },
    );
  }
}

# Zomato Lite

One restaurant, two screens, two APIs, two database tables — and no stored averages.

- **Live:** https://zomato-lite-orpin-gamma.vercel.app
- **Repo:** https://github.com/priyankatelgote509/zomato-lite

## What it does

Ludhiana Burrito has one page that shows its average rating, its latest review, and
every earlier review. A second screen lets anyone write a review.

The product is deliberately small. The ideas inside it are the same ones running
larger marketplaces: a frontend that only renders, a backend that owns the rules,
a database that stores facts, and a deployment that puts it on a real URL.

## The four rules

1. **Store facts, compute answers.** Ratings are facts. Averages are answers.
   There is no `average_rating` column and no `latest_review` column.
2. **The kitchen cooks, the dining room serves.** Logic lives in the backend.
   The frontend receives `4.3` and prints `4.3`.
3. **Validate twice.** Frontend validation is kindness; backend validation is
   security.
4. **Shape the API like the screen.** The restaurant response arrives ready to
   render: name, average, count, latest review, then the rest.

## Stack

- Next.js 15 (App Router) and TypeScript
- Tailwind CSS
- Neon Postgres, queried with `@neondatabase/serverless`
- Raw SQL only — no ORM
- Deployed on Vercel

## Run it locally

```bash
npm install
# create .env.local with: DATABASE_URL=postgresql://...
npm run db:setup
npm run dev
```

Open http://localhost:3000. The root redirects to `/restaurant/1`.

`npm run db:setup` applies `db/schema.sql` and seeds one restaurant with three
reviews. It is safe to run more than once: it only seeds when the data is missing.

`npm run db:check` runs `neon.js`, which queries Postgres directly with no API or
UI in between. It prints the stored review rows, the live average and count, the
latest review, and the columns that actually exist — a quick way to see that
there is no `average_rating` column.

## API

### `POST /api/reviews`

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

Checks, in order: rating is an integer from 1 to 5; comment is non-empty after
trimming; the restaurant exists. Returns `400` with a plain-English `error` on the
first failure, or `201` with `{ "success": true, "reviewId": 104 }`.

### `GET /api/restaurants/[id]`

```json
{
  "name": "Ludhiana Burrito",
  "cuisine": "Indian",
  "area": "Sector 32",
  "averageRating": 4.3,
  "totalReviews": 3,
  "latestReview": { "id": 3, "rating": 4, "comment": "...", "createdAt": "..." },
  "reviews": [{ "id": 2, "rating": 4, "comment": "...", "createdAt": "..." }]
}
```

`averageRating` is `AVG(rating)` rounded to one decimal in the backend.
`totalReviews` is `COUNT(*)`. `reviews` excludes the latest review, because the
page shows that one separately. With no reviews, `averageRating` and
`latestReview` are `null`, `totalReviews` is `0`, and `reviews` is `[]`.
Unknown restaurants return `404`.

## Files

| File | Layer | What it does |
| --- | --- | --- |
| `app/restaurant/[id]/restaurant-view.tsx` | Frontend | Renders the restaurant, average, latest review, and older reviews. No maths. |
| `app/review/[restaurantId]/review-form.tsx` | Frontend | Star picker, comment box, and submit. Shows the backend's error message. |
| `app/components/stars.tsx` | Frontend | Draws 1–5 stars. |
| `app/api/reviews/route.ts` | Backend | Validates and saves one review. |
| `app/api/restaurants/[id]/route.ts` | Backend | Returns the screen-shaped restaurant payload. |
| `lib/restaurant.ts` | Backend | Computes `AVG`, `COUNT`, latest, and the older list from stored facts. |
| `lib/db.ts` | Backend | Creates the Neon client. |
| `db/schema.sql` | Database | The two tables. |
| `db/setup.mjs` | Database | Applies the schema and seeds the restaurant and reviews. |
| `neon.js` | Database | Standalone script that queries Postgres directly (`npm run db:check`). |
| `.env.local` | Config | Holds `DATABASE_URL`; ignored by Git. |
| `package.json` | Config | Scripts and dependencies. |
| `vercel` project | Deployment | Builds and serves the app at the live URL. |

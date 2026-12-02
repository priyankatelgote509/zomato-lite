"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Stars } from "@/app/components/stars";
import type { RestaurantPageData } from "@/lib/types";

function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

export default function RestaurantView({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const [data, setData] = useState<RestaurantPageData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRestaurant() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const body = await response.json();

        if (!response.ok) {
          throw new Error(body?.error ?? "Could not load this restaurant.");
        }

        setData(body);
        setStatus("ready");
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") {
          return;
        }
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load this restaurant.",
        );
        setStatus("error");
      }
    }

    loadRestaurant();

    return () => controller.abort();
  }, [restaurantId]);

  if (status === "loading") {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-16">
        <p className="text-sm text-muted">Loading restaurant…</p>
      </main>
    );
  }

  if (status === "error" || !data) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-16">
        <p className="text-sm text-accent">{error}</p>
        <Link
          href="/restaurant/1"
          className="mt-6 inline-block text-sm text-muted underline underline-offset-4"
        >
          Back to Ludhiana Burrito
        </Link>
      </main>
    );
  }

  const hasReviews = data.totalReviews > 0;

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <p className="mb-10 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        Zomato Lite
      </p>

      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {data.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {data.cuisine} · {data.area}
        </p>
      </header>

      <section className="mt-10 flex items-baseline gap-3">
        <span className="text-7xl font-semibold tracking-tighter">
          {data.averageRating === null ? "—" : data.averageRating}
        </span>
        <span className="text-lg text-muted">/ 5</span>
        <span className="ml-1 text-sm text-muted">
          {data.totalReviews} {data.totalReviews === 1 ? "review" : "reviews"}
        </span>
      </section>

      {data.latestReview ? (
        <section className="mt-10 rounded-xl border border-line bg-card p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
              Latest review
            </p>
            <time
              dateTime={data.latestReview.createdAt}
              className="text-xs text-muted"
            >
              {formatDate(data.latestReview.createdAt)}
            </time>
          </div>
          <Stars
            rating={data.latestReview.rating}
            className="mt-3 text-base"
          />
          <p className="mt-3 text-[15px] leading-relaxed">
            {data.latestReview.comment}
          </p>
        </section>
      ) : null}

      {data.reviews.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Earlier reviews
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {data.reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex items-center justify-between gap-4">
                  <Stars rating={review.rating} className="text-sm" />
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted"
                  >
                    {formatDate(review.createdAt)}
                  </time>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!hasReviews ? (
        <section className="mt-10 rounded-xl border border-dashed border-line p-6">
          <p className="text-[15px] leading-relaxed text-muted">
            No reviews yet. Be the first person to say something about this
            burrito.
          </p>
        </section>
      ) : null}

      <div className="mt-10">
        <Link
          href={`/review/${restaurantId}`}
          className="inline-flex rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition-opacity hover:opacity-80"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}

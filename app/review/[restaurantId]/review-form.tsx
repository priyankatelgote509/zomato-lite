"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ReviewForm({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const router = useRouter();
  const [restaurantName, setRestaurantName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRestaurantName() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          return;
        }

        const body = await response.json();
        setRestaurantName(body.name);
      } catch {
        // The form still works without the name; the backend is the authority.
      }
    }

    loadRestaurantName();

    return () => controller.abort();
  }, [restaurantId]);

  const canSubmit = rating > 0 && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(body?.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <Link
        href={`/restaurant/${restaurantId}`}
        className="text-sm text-muted underline underline-offset-4"
      >
        ← Back to the restaurant
      </Link>

      <header className="mt-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          Write a review
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {restaurantName || "Ludhiana Burrito"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-10">
        <fieldset>
          <legend className="text-sm font-medium">Your rating</legend>
          <div
            className="mt-4 flex gap-2"
            role="radiogroup"
            aria-label="Rating from 1 to 5 stars"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                onClick={() => setRating(value)}
                className={`text-4xl leading-none transition-colors ${
                  value <= rating
                    ? "text-accent"
                    : "text-line hover:text-accent/60"
                }`}
              >
                ★
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            {rating > 0 ? `${rating} out of 5` : "Tap a star to choose."}
          </p>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="comment" className="text-sm font-medium">
            Your review
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={4}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What did you eat? How was it?"
            className="mt-3 w-full resize-none rounded-xl border border-line bg-card px-4 py-3 text-[15px] leading-relaxed text-ink outline-none placeholder:text-muted/70 focus:border-accent"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-accent"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-8 inline-flex rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition-opacity enabled:hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </main>
  );
}

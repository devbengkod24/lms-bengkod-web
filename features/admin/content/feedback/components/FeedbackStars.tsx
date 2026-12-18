import { RiStarFill, RiStarLine } from "@remixicon/react";

export function FeedbackStars({ rating, size = 14 }: { rating: number; size?: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Rating ${clamped} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((star) =>
        star <= clamped ? (
          <RiStarFill key={star} size={size} aria-hidden className="text-amber-500" />
        ) : (
          <RiStarLine key={star} size={size} aria-hidden className="text-amber-400/70" />
        ),
      )}
    </div>
  );
}

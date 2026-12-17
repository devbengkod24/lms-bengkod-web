import { RiStarFill } from "@remixicon/react";

export function FeedbackStars({ rating, size = 15 }: { rating: number; size?: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Rating ${clamped} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <RiStarFill
          key={star}
          size={size}
          aria-hidden
          className={star <= clamped ? "text-amber-400" : "text-slate-200"}
        />
      ))}
    </div>
  );
}

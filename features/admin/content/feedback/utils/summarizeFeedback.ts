import type { RatingFilter } from "../types";

export function summarizeFeedback<T extends { rating: number }>(items: T[], filter: RatingFilter) {
  const filtered = items.filter(({ rating }) =>
    filter === "all" || (filter === "lte3" ? rating <= 3 : rating === Number(filter)),
  );
  const averageRating = filtered.length
    ? (filtered.reduce((total, row) => total + row.rating, 0) / filtered.length).toFixed(1)
    : "0.0";
  return { filtered, averageRating };
}

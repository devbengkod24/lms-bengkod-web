import type { CategoryType } from "../../types";

export function CategoryBadge({ type }: { type: CategoryType }) {
  const config: Record<
    CategoryType,
    { label: string; bg: string; text: string }
  > = {
    article: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    tugas: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    task: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
    assignment: {
      label: "TUGAS",
      bg: "bg-orange-100",
      text: "text-orange-700",
    },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
}

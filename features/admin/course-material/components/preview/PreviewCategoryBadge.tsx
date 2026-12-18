import type { PreviewCategory } from "../../types";

export function PreviewCategoryBadge({ type }: { type: PreviewCategory }) {
  const config: Record<PreviewCategory, { label: string; bg: string; text: string }> = {
    article: { label: "ARTICLE", bg: "bg-[#E8F0FE]", text: "text-[#1A73E8]" },
    tugas: { label: "ASSIGNMENT", bg: "bg-orange-100", text: "text-orange-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${bg} ${text}`}>
      {label}
    </span>
  );
}

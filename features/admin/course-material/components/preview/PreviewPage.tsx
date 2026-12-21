"use client";

import { useSearchParams } from "next/navigation";
import { usePreviewData } from "../../hooks/usePreviewData";
import type { PreviewCategory } from "../../types";
import { MaterialPreviewLayout, TugasPreview } from "@/features/shared/kursus/preview";
import { readTugasSoal } from "../../utils/previewData";
import { ArticlePreview } from "./ArticlePreview";
import { QuizPreview } from "./QuizPreview";

export function PreviewPage() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category") || "article";
  const category = (rawCategory === "assignment" ? "tugas" : rawCategory) as PreviewCategory;
  const itemId = searchParams.get("itemId") || "";
  const isSectionLevel = searchParams.get("isSectionLevel") === "true";
  const preview = usePreviewData({
    category,
    itemId,
    itemName: searchParams.get("name") || "Untitled",
    courseId: searchParams.get("courseId") || "",
    parentSectionId: searchParams.get("parentSectionId") || "",
    isSectionLevel,
  });

  return (
    <MaterialPreviewLayout category={category} isSectionLevel={isSectionLevel} loading={preview.loading}>
      {category === "quiz" ? (
        <QuizPreview title={preview.title} quizConfig={preview.quizConfig} questions={preview.questions} />
      ) : category === "tugas" ? (
        <TugasPreview soal={preview.loading ? undefined : readTugasSoal(itemId)} title={preview.title}
          startTime={preview.startTime} deadline={preview.deadline} blocks={preview.blocks} />
      ) : (
        <ArticlePreview blocks={preview.blocks} />
      )}
    </MaterialPreviewLayout>
  );
}

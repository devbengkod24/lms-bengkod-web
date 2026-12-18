"use client";

import { useSearchParams } from "next/navigation";
import { usePreviewData } from "../../hooks/usePreviewData";
import type { PreviewCategory } from "../../types";
import { ArticlePreview } from "./ArticlePreview";
import { PreviewSkeleton } from "./PreviewSkeleton";
import { QuizPreview } from "./QuizPreview";
import { TugasPreview } from "./TugasPreview";

export function PreviewPage() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category") || "article";
  const category = (rawCategory === "assignment" ? "tugas" : rawCategory) as PreviewCategory;
  const itemId = searchParams.get("itemId") || "";
  const preview = usePreviewData({
    category,
    itemId,
    itemName: searchParams.get("name") || "Untitled",
    courseId: searchParams.get("courseId") || "",
    parentSectionId: searchParams.get("parentSectionId") || "",
    isSectionLevel: searchParams.get("isSectionLevel") === "true",
  });

  if (preview.loading) {
    return <PreviewSkeleton />;
  }

  const content =
    category === "quiz" ? (
      <QuizPreview title={preview.title} quizConfig={preview.quizConfig} questions={preview.questions} />
    ) : category === "tugas" ? (
      <TugasPreview itemId={itemId} category={category} title={preview.title} startTime={preview.startTime} deadline={preview.deadline} blocks={preview.blocks} />
    ) : (
      <ArticlePreview blocks={preview.blocks} />
    );

  return (
    <div className="w-full space-y-3">

      {/* Konten — dibungkus white card persis seperti /kursus */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-4 md:p-6">
        {content}
      </div>
    </div>
  );
}

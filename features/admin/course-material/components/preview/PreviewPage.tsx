"use client";

import { useSearchParams } from "next/navigation";
import { usePreviewData } from "../../hooks/usePreviewData";
import type { PreviewCategory } from "../../types";
import { materialBadge, materialKindOf, previewCopy } from "../../utils/editorCopy";
import { MaterialBadge } from "../MaterialBadge";
import { pageSubtitle, pageTitle } from "../styles";
import { ArticlePreview } from "./ArticlePreview";
import { PreviewSkeleton } from "./PreviewSkeleton";
import { QuizPreview } from "./QuizPreview";
import { TugasPreview } from "./TugasPreview";

export function PreviewPage() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category") || "article";
  const category = (rawCategory === "assignment" ? "tugas" : rawCategory) as PreviewCategory;
  const itemId = searchParams.get("itemId") || "";
  const isSectionLevel = searchParams.get("isSectionLevel") === "true";
  const copy = previewCopy(category);
  const preview = usePreviewData({
    category,
    itemId,
    itemName: searchParams.get("name") || "Untitled",
    courseId: searchParams.get("courseId") || "",
    parentSectionId: searchParams.get("parentSectionId") || "",
    isSectionLevel,
  });

  const content = preview.loading ? (
    <PreviewSkeleton />
  ) : (
    <div className="overflow-hidden rounded-xl border border-line bg-white p-4 md:p-6">
      {category === "quiz" ? (
        <QuizPreview title={preview.title} quizConfig={preview.quizConfig} questions={preview.questions} />
      ) : category === "tugas" ? (
        <TugasPreview itemId={itemId} title={preview.title} startTime={preview.startTime} deadline={preview.deadline} blocks={preview.blocks} />
      ) : (
        <ArticlePreview blocks={preview.blocks} />
      )}
    </div>
  );

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className={pageTitle}>{copy.heading}</h1>
          <MaterialBadge label={materialBadge(materialKindOf(category), isSectionLevel)} />
        </div>
        <p className={pageSubtitle}>{copy.subtitle}</p>
      </header>
      {content}
    </section>
  );
}

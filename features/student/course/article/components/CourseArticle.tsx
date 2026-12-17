"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { marked } from "marked";
import dynamic from "next/dynamic";
import ArticleLayout from "../../ArticleLayout";
import { KursusProvider } from "@/features/shared/kursus/KursusContext";
import { copyIcon, parseYoutube, renderer } from "../utils/articleMarkdown";
import { useCourseArticle } from "../hooks/useCourseArticle";
import type { ArticleExam } from "../types/article";

const MarkdownReader = dynamic(() => import("@/features/shared/components/MarkdownReader"), { ssr: false });

export interface CourseArticleProps {
  courseId: number;
  articleId: number;
  renderExam?: (exam: ArticleExam) => ReactNode;
}

export function CourseArticle({ courseId, articleId, renderExam }: CourseArticleProps) {
  const { listArticles, detailArticle, detailExam, historiesExam, contentMode, loading, failed, retry } = useCourseArticle(courseId, articleId);
  useEffect(() => {
    const handleCopy = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest(".copy-btn") : null;
      if (!target) return;

      const code = decodeURIComponent(target.getAttribute("data-code"));
      navigator.clipboard.writeText(code);

      target.innerHTML = "✅";
      setTimeout(() => {
        target.innerHTML = copyIcon;
      }, 1000);
    };

    document.addEventListener("click", handleCopy);
    return () => document.removeEventListener("click", handleCopy);
  }, []);
  const html = useMemo(() => {
    if (!detailArticle.content) return "";
    // Strip h1 heading pertama dari konten markdown karena title sudah ada di header
    const contentWithoutTitle = detailArticle.content.replace(/^#\s+[^\n]*\n?/, "");
    return marked.parse(parseYoutube(contentWithoutTitle), {
      renderer,
      breaks: true,
      gfm: true,
    }) as string;
  }, [detailArticle.content]);
  const studentTheme = Boolean(renderExam);

  return (
    <KursusProvider courseId={String(courseId)} initialSections={listArticles.sections}>
      <ArticleLayout sections={listArticles.sections} studentTheme={studentTheme} courseProgress={listArticles.course_progress}
        courseTitle={listArticles.title} courseId={String(courseId)} currentArticle={detailArticle}>
        <div className={studentTheme ? "mx-auto w-full max-w-[760px] px-4 py-6 sm:px-6" : "max-w-4xl px-6 py-6"}>
          {studentTheme && loading && <p role="status" className="text-sm text-muted-foreground">Memuat materi…</p>}
          {studentTheme && failed && <div role="alert" className="space-y-2 text-sm text-danger">
            <p>Materi gagal dimuat. Periksa koneksi dan coba lagi.</p>
            <button type="button" className="font-medium underline" onClick={retry}>Coba lagi</button>
          </div>}
          {contentMode === "article" && !loading && !failed && (html ? (
            <div className="markdown-preview prose prose-slate"><MarkdownReader content={html} /></div>
          ) : <p className="text-sm text-muted">Isi materi belum tersedia.</p>)}
          {contentMode === "exam" && !loading && !failed && renderExam?.({ courseId, name: detailExam?.name, description: detailExam?.description, history: historiesExam })}
        </div>
      </ArticleLayout>
    </KursusProvider>
  );
}

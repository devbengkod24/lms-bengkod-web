import { builderTitleKey } from "@/features/shared/kursus/form-builder/shared";
import type { ArticleBlockInput, QuizConfigInput, QuizQuestionInput, TugasBlockInput } from "../types";

// Nama kunci dipakai bersama builder di features/shared/kursus dan halaman preview: jangan diubah.
export const draftKey = {
  articleBuilder: (id: string) => `article_builder_${id}`,
  quizBuilder: (id: string) => `quiz_builder_${id}`,
  quizConfig: (id: string) => `quiz_config_${id}`,
  tugasBuilder: (id: string) => `tugas_builder_${id}`,
  savedArticle: (id: string) => `saved_article_${id}`,
  savedQuiz: (id: string) => `saved_quiz_${id}`,
  savedTugas: (id: string) => `saved_tugas_${id}`,
  savedTitle: (id: string) => `saved_title_${id}`,
  preview: (id: string) => `preview_${id}`,
  unsavedArticle: (id: string) => `unsaved_article_${id}`,
};

export function editorTitleKey(category: string, courseId: string, itemId: string): string {
  return category === "article" ? `title_${itemId}` : builderTitleKey(category, courseId, itemId);
}

export function writeArticleDraft(itemId: string, titleKey: string, title: string, blocks: ArticleBlockInput[]) {
  localStorage.setItem(draftKey.articleBuilder(itemId), JSON.stringify(blocks));
  localStorage.setItem(titleKey, title);
  localStorage.setItem(draftKey.savedArticle(itemId), JSON.stringify({ title, blocks }));
  localStorage.setItem(draftKey.savedTitle(itemId), title);
}

export function writeQuizDraft(itemId: string, titleKey: string, title: string, questions: QuizQuestionInput[]) {
  localStorage.setItem(draftKey.quizBuilder(itemId), JSON.stringify(questions));
  localStorage.setItem(titleKey, title);
  localStorage.setItem(draftKey.savedQuiz(itemId), JSON.stringify({ title, questions }));
  localStorage.setItem(draftKey.savedTitle(itemId), title);
}

type TugasDraft = { title: string; blocks: TugasBlockInput[]; config: unknown; startTime: string; deadline: string };

export function writeTugasDraft(itemId: string, titleKey: string, data: TugasDraft) {
  localStorage.setItem(
    draftKey.tugasBuilder(itemId),
    JSON.stringify({ blocks: data.blocks, title: data.title, startTime: data.startTime, deadline: data.deadline }),
  );
  localStorage.setItem(titleKey, data.title);
  localStorage.setItem(
    draftKey.savedTugas(itemId),
    JSON.stringify({ title: data.title, blocks: data.blocks, config: data.config, startTime: data.startTime, deadline: data.deadline }),
  );
  localStorage.setItem(draftKey.savedTitle(itemId), data.title);
}

// Draf kuis dari ID sementara disalin ke kunci ID asli setelah konten dibuat.
export function migrateQuizDraft(tempId: string, realId: string, titleKey: string, realTitleKey: string) {
  const tempQuizData = localStorage.getItem(draftKey.quizBuilder(tempId));
  const tempTitleData = localStorage.getItem(titleKey);
  if (tempQuizData) {
    localStorage.setItem(draftKey.quizBuilder(realId), tempQuizData);
    localStorage.setItem(realTitleKey, tempTitleData || "");
  }
}

const parseJson = <T>(raw: string): T => JSON.parse(raw);

// Preview membaca saved_*; draf builder disalin ke sana sebelum pindah halaman.
export function syncPreviewDraft(category: string, itemId: string, itemName: string) {
  if (category === "article") {
    const blocksData = localStorage.getItem(draftKey.articleBuilder(itemId));
    if (blocksData) {
      localStorage.setItem(draftKey.savedArticle(itemId), JSON.stringify({ title: itemName, blocks: JSON.parse(blocksData) }));
      localStorage.setItem(draftKey.savedTitle(itemId), itemName);
    }
  } else if (category === "quiz") {
    const quizData = localStorage.getItem(draftKey.quizBuilder(itemId));
    if (quizData) {
      const parsed = parseJson<unknown[] | { questions?: unknown[] }>(quizData);
      const questions = Array.isArray(parsed) ? parsed : parsed.questions || [];
      localStorage.setItem(draftKey.savedQuiz(itemId), JSON.stringify({ title: itemName, questions }));
      localStorage.setItem(draftKey.savedTitle(itemId), itemName);
    }
  } else if (category === "tugas") {
    const tugasData = localStorage.getItem(draftKey.tugasBuilder(itemId));
    if (tugasData) {
      type Stored = { blocks?: unknown[]; startTime?: string; deadline?: string; soal?: string; deskripsi?: string; config?: unknown };
      const parsed = parseJson<unknown[] | Stored>(tugasData);
      const stored: Stored = Array.isArray(parsed) ? {} : parsed;
      const blocks = Array.isArray(parsed) ? parsed : stored.blocks || [];
      let existingStartTime = "";
      let existingDeadline = "";
      const existingSaved = localStorage.getItem(draftKey.savedTugas(itemId));
      if (existingSaved) {
        try {
          const existing = parseJson<{ startTime?: string; deadline?: string }>(existingSaved);
          existingStartTime = existing.startTime || "";
          existingDeadline = existing.deadline || "";
        } catch {
          // perilaku lama: draf rusak diabaikan
        }
      }
      localStorage.setItem(
        draftKey.savedTugas(itemId),
        JSON.stringify({
          title: itemName,
          blocks,
          soal: stored.soal || "",
          deskripsi: stored.deskripsi || "",
          config: stored.config || {},
          startTime: stored.startTime || existingStartTime,
          deadline: stored.deadline || existingDeadline,
        }),
      );
      localStorage.setItem(draftKey.savedTitle(itemId), itemName);
    }
  }
}

export function writePreviewMeta(itemId: string, meta: { category: string; itemName: string; subSectionId: string }) {
  localStorage.setItem(
    draftKey.preview(itemId),
    JSON.stringify({ category: meta.category, itemName: meta.itemName, itemId, subSectionId: meta.subSectionId, timestamp: Date.now() }),
  );
}

export type DraftToSave =
  | { kind: "article"; data: { title: string; blocks: ArticleBlockInput[] } }
  | { kind: "quiz"; data: { title: string; questions: QuizQuestionInput[]; config?: QuizConfigInput } }
  | { kind: "tugas"; data: TugasDraft };

// Tombol Simpan di atas membaca draf terakhir yang ditulis builder. null: tidak ada draf.
export function readDraftToSave(category: string, itemId: string, titleKey: string, itemName: string): DraftToSave | null {
  const title = localStorage.getItem(titleKey) || itemName;
  if (category === "article") {
    const blocksData = localStorage.getItem(draftKey.articleBuilder(itemId));
    return blocksData ? { kind: "article", data: { title, blocks: JSON.parse(blocksData) } } : null;
  }
  if (category === "quiz") {
    const quizData = localStorage.getItem(draftKey.quizBuilder(itemId));
    if (!quizData) return null;
    const configData = localStorage.getItem(draftKey.quizConfig(itemId));
    return { kind: "quiz", data: { title, questions: JSON.parse(quizData), config: configData ? JSON.parse(configData) : undefined } };
  }
  if (category === "tugas") {
    const tugasData = localStorage.getItem(draftKey.tugasBuilder(itemId));
    if (!tugasData) return null;
    const parsed = JSON.parse(tugasData);
    return {
      kind: "tugas",
      data: { title, blocks: parsed.blocks || [], config: parsed.config || {}, startTime: parsed.startTime || "", deadline: parsed.deadline || "" },
    };
  }
  return null;
}

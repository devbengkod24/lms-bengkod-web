import type { EditorKind, SaveContext, SaveTarget } from "../types";

export const INVALID_ID_MESSAGE = "ID konten tidak valid. Buka ulang dari halaman Section lalu simpan lagi.";

export const missingTitleOrIdMessage = (title: string) =>
  title ? "ID konten tidak ditemukan. Buka ulang dari halaman Section lalu simpan lagi." : "Judul wajib diisi sebelum menyimpan.";

// ID sementara dari halaman Section berupa Date.now() (13 digit).
export function isTemporaryItemId(itemId: string): boolean {
  return itemId.length >= 13 && !isNaN(Number(itemId)) && Number(itemId) > 1e12;
}

// null bila ID bukan angka positif.
export function parseItemId(itemId: string): number | null {
  const numeric = Number(itemId);
  return isNaN(numeric) || numeric <= 0 ? null : numeric;
}

export function toApiContentType(category: string): string {
  switch (category?.toLowerCase()) {
    case "tugas":
      return "ASSIGNMENT";
    case "quiz":
      return "QUIZ";
    default:
      return "ARTICLE";
  }
}

// Tujuan simpan per editor. Perbedaan lama dipertahankan: artikel tidak punya cabang fromSection;
// tugas memakai ASSIGNMENT saat membuat section dan selalu mengirim type saat memperbarui sub-section.
export function resolveSaveTarget(editor: EditorKind, ctx: SaveContext): SaveTarget {
  if (ctx.isTemporary) {
    if (ctx.parentSectionId) {
      return {
        action: "createContent",
        fields: { sub_section_id: Number(ctx.subSectionId), course_id: Number(ctx.courseId), type: ctx.category.toUpperCase() },
      };
    }
    return {
      action: "createSection",
      fields: {
        course_id: Number(ctx.courseId),
        type: editor === "tugas" ? toApiContentType(ctx.category) : ctx.category.toUpperCase(),
        ...(ctx.category === "quiz" ? { is_final_quiz: true } : {}),
      },
    };
  }
  if (ctx.isFromSection && editor !== "article") return { action: "updateSection", fields: {} };
  if (ctx.parentSectionId) return { action: "updateContent", fields: { sub_section_id: Number(ctx.subSectionId) } };
  return {
    action: "updateSubSection",
    fields: { section_id: Number(ctx.sectionId), ...(editor === "tugas" ? { type: toApiContentType(ctx.category) } : {}) },
  };
}

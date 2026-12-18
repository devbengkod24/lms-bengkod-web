import type { TemplateCategory } from "./index";

export type BuilderComponentType =
  | "single_choice"
  | "multiple_choice"
  | "long_text"
  | "short_text"
  | "file_upload"
  | "rich_text"
  | "image"
  | "video_embed";

export interface BuilderComponent {
  id: string;
  type: BuilderComponentType;
  label: string;
  hint: string;
  required: boolean;
  options?: string[];
}

export interface ToolboxItem {
  type: BuilderComponentType;
  label: string;
}

export const BUILDER_CATEGORY_META: Record<
  TemplateCategory,
  { badge: string; title: string; subtitle: string; tools: ToolboxItem[] }
> = {
  quiz: {
    badge: "Quiz",
    title: "Buat Template Quiz",
    subtitle: "Susun struktur soal untuk template kuis yang dapat digunakan ulang di modul kursus",
    tools: [
      { type: "single_choice", label: "Single Choice" },
      { type: "multiple_choice", label: "Multiple Choice" },
      { type: "long_text", label: "Text" },
    ],
  },
  tugas: {
    badge: "Tugas",
    title: "Buat Template Tugas",
    subtitle: "Susun struktur instruksi dan unggahan jawaban untuk template tugas siap pakai",
    tools: [
      { type: "file_upload", label: "File Upload" },
      { type: "long_text", label: "Long Text" },
    ],
  },
  artikel: {
    badge: "Artikel",
    title: "Buat Template Artikel",
    subtitle: "Susun struktur konten bacaan, gambar, dan video untuk template materi artikel",
    tools: [
      { type: "rich_text", label: "Rich Text" },
      { type: "image", label: "Image" },
      { type: "video_embed", label: "Video Embedded" },
    ],
  },
};

export const COMP_DEFAULTS: Record<BuilderComponentType, { label: string; options?: string[] }> = {
  single_choice: { label: "Pertanyaan Pilihan Tunggal", options: ["Opsi A", "Opsi B", "Opsi C"] },
  multiple_choice: { label: "Pertanyaan Pilihan Ganda", options: ["Opsi A", "Opsi B", "Opsi C"] },
  long_text: { label: "Pertanyaan Jawaban Panjang" },
  short_text: { label: "Pertanyaan Jawaban Singkat" },
  file_upload: { label: "Upload File Jawaban" },
  rich_text: { label: "Konten Artikel" },
  image: { label: "Gambar Ilustrasi" },
  video_embed: { label: "Video Pembelajaran" },
};

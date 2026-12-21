export type MaterialKind = "article" | "quiz" | "tugas";

const nouns: Record<MaterialKind, string> = { article: "Artikel", quiz: "Kuis", tugas: "Tugas" };

const subtitles: Record<MaterialKind, string> = {
  article: "Tulis dan susun isi materi bacaan untuk mahasiswa.",
  quiz: "Atur batas pengerjaan, nilai kelulusan, serta daftar soal dan kunci jawaban kuis.",
  tugas: "Atur jadwal pengerjaan dan komponen yang dikumpulkan mahasiswa.",
};

export function materialKindOf(category: string): MaterialKind {
  const value = category.toLowerCase();
  if (value === "quiz") return "quiz";
  if (value === "tugas" || value === "task" || value === "assignment") return "tugas";
  return "article";
}

export function materialBadge(kind: MaterialKind, isSectionLevel: boolean): string {
  if (kind === "quiz") return isSectionLevel ? "Kuis evaluasi" : "Kuis materi";
  return nouns[kind];
}

export function editorCopy(category: string, isSectionLevel: boolean) {
  const kind = materialKindOf(category);
  const noun = nouns[kind];
  return {
    heading: `Editor ${noun}`,
    subtitle: subtitles[kind],
    badge: materialBadge(kind, isSectionLevel),
    preview: `Preview ${noun}`,
    save: `Simpan ${noun}`,
  };
}

export function previewCopy(category: string) {
  return {
    heading: `Pratinjau ${nouns[materialKindOf(category)]}`,
    subtitle: "Tampilan materi seperti yang dilihat mahasiswa, termasuk perubahan yang belum disimpan.",
  };
}

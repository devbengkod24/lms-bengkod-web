import type { CourseDetail, CourseFormValues, LectureOption } from "../types";

export const COURSE_LEVELS = ["Pemula", "Menengah", "Mahir"];
export const PREVIEW_IMAGE = {
  empty: "/img/default-kursus/gambar-kosong.png",
  broken: "/img/default-kursus/gambar-rusak.png",
  invalid: "/img/default-kursus/gambar-url-tidak-valid.png",
};
export const INVALID_IMAGE_MESSAGE = "Invalid image URL. Please use allowed domains.";

export function emptyCourseForm(): CourseFormValues {
  return { title: "", description: "", image: "", tools: "", level: "Pemula", lecture_id: 0 };
}

export function toCourseFormValues(data: CourseDetail): CourseFormValues {
  return {
    title: data.title || "",
    description: data.description || "",
    image: data.image || "",
    tools: data.tools || "",
    level: data.level || "Pemula",
    lecture_id: data.lecture_id || 0,
  };
}

export function isAllowedImageUrl(url: string, allowedDomains: string[]): boolean {
  try {
    return allowedDomains.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function filterLectures(options: LectureOption[], term: string): LectureOption[] {
  return options.filter((option) => option.name.toLowerCase().includes(term.toLowerCase()));
}

// Pesan dan aturan dosen berbeda antara tambah dan edit (perilaku lama).
export function courseFormError(editing: boolean, role: string | undefined, isValidImage: boolean, lectureId: number): string | null {
  if (!isValidImage) return INVALID_IMAGE_MESSAGE;
  if (editing) return !lectureId ? "Silakan pilih dosen terlebih dahulu" : null;
  return role !== "lecture" && !lectureId ? "Pilih dosen terlebih dahulu." : null;
}

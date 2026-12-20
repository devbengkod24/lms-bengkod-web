import type { Student } from "@/app/interface/DetailSesi";

// Normalisasi hasil search agar dropdown bisa menampilkan NIM + Nama
// meskipun BE mengembalikan shape berbeda (dropdown vs list).
export const normalizeStudents = (raw: any): Student[] => {
  const arr = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw?.data?.data)
    ? raw.data.data
    : [];
  return arr
    .map((s: any) => ({
      id: Number(s.id),
      name: s.name ?? s.full_name ?? "",
      // Beberapa endpoint BE pakai `identity_code`, beberapa pakai `nim`.
      identity_code: s.identity_code ?? s.nim ?? s.identityCode ?? "",
      email: s.email ?? "",
      semester: s.semester,
    }))
    .filter((s: Student) => Boolean(s.id) && Boolean(s.name));
};

export function studentAccess(role: string | undefined, isMobile: boolean) {
  const admin = role === "admin";
  const assistant = role === "assistant";
  // Aksi tambah untuk asisten sebelumnya hanya tersedia di tampilan ponsel.
  return { admin, assistant, canAdd: admin || (assistant && isMobile) };
}

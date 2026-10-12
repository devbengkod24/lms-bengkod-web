// Key draf judul di localStorage. Memuat jenis dan kursus supaya ID dari tabel berbeda tidak bertabrakan.
export const builderTitleKey = (kind: string, courseId: string, itemId: string) =>
  `title_${kind}_${courseId}_${itemId}`;

// Status data awal builder. Simpan hanya boleh saat "ready", supaya state kosong tidak menimpa konten server.
export type BuilderLoadState = "loading" | "ready" | "error";

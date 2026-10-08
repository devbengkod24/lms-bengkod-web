// Key draf judul di localStorage. Memuat jenis dan kursus supaya ID dari tabel berbeda tidak bertabrakan.
export const builderTitleKey = (kind: string, courseId: string, itemId: string) =>
  `title_${kind}_${courseId}_${itemId}`;

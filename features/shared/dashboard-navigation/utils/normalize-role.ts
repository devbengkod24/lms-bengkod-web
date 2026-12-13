/** Alias role legacy (lihat app/(auth)/masuk/page.tsx) ke nama role dashboard. */
const ROLE_ALIASES: Record<string, string> = {
  assistant: "asisten",
  lecture: "dosen",
};

/** Menormalkan nilai role mentah dari API/cookie. Nilai tak dikenal diteruskan apa adanya. */
export function normalizeRole(raw: string | undefined): string {
  if (raw === undefined) return "";
  return ROLE_ALIASES[raw] ?? raw;
}

// Key sessionStorage untuk membawa `next` melewati login Google (redirect OAuth tidak membawa query kita).
export const LOGIN_NEXT_KEY = "login_next";

const BASE = "http://internal.invalid";

// `next` hanya diterima kalau path internal: diawali "/" tapi bukan "//", dan setelah di-parse tetap di origin
// yang sama (menangkap "/\evil.com" atau tab/newline yang oleh browser dinormalisasi menjadi "//evil.com").
export const safeNextPath = (next: string | null | undefined): string | null => {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  try {
    const url = new URL(next, BASE);
    return url.origin === BASE ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
};

const inArea = (path: string, area: string) =>
  path === area || path.startsWith(`${area}/`) || path.startsWith(`${area}?`) || path.startsWith(`${area}#`);

// Tujuan setelah login: `next` yang aman dan masih di area role ini, selain itu tujuan default (dashboard role).
// Semua role dashboard boleh membuka konten kursus (akses per kursus tetap dicek BE); /enroll hanya mahasiswa.
export const loginRedirect = (next: string | null | undefined, defaultPath: string): string => {
  const safe = safeNextPath(next);
  if (!safe || defaultPath === "/") return defaultPath;
  const areas = [defaultPath, "/kursus", ...(defaultPath === "/dashboard/student" ? ["/enroll"] : [])];
  return areas.some((area) => inArea(safe, area)) ? safe : defaultPath;
};

// URL halaman login yang membawa tujuan awal, kalau tujuan itu path internal.
export const loginPath = (current: string): string => {
  const next = safeNextPath(current);
  return next ? `/masuk?next=${encodeURIComponent(next)}` : "/masuk";
};

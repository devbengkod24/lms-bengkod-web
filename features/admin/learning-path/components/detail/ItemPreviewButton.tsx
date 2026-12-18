import Link from "next/link";
import type { PreviewRoute } from "../../types";

const UNAVAILABLE_LABEL = {
  loading: "Tautan preview sedang dimuat",
  empty: "Preview belum tersedia: kursus ini belum punya materi",
  failed: "Preview gagal dimuat. Muat ulang halaman untuk mencoba lagi",
};

function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function ItemPreviewButton({ route, title }: { route: PreviewRoute | undefined; title: string }) {
  if (route && "href" in route) {
    return (
      <Link
        href={route.href}
        title="Preview Materi Kursus"
        aria-label={`Preview materi ${title} (tab baru)`}
        target="_blank"
        className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-150"
      >
        <EyeIcon />
      </Link>
    );
  }
  const label = UNAVAILABLE_LABEL[route && "unavailable" in route ? route.unavailable : "loading"];
  return (
    <button
      type="button"
      aria-disabled="true"
      title={label}
      aria-label={`${label} (${title})`}
      className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed flex items-center justify-center"
    >
      <EyeIcon />
    </button>
  );
}

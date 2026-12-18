import { RiEyeLine } from "@remixicon/react";
import { iconButton } from "../StatePanel";
import Link from "next/link";
import type { PreviewRoute } from "../../types";

const UNAVAILABLE_LABEL = {
  loading: "Tautan preview sedang dimuat",
  empty: "Preview belum tersedia: kursus ini belum punya materi",
  failed: "Preview gagal dimuat. Muat ulang halaman untuk mencoba lagi",
};

export function ItemPreviewButton({ route, title }: { route: PreviewRoute | undefined; title: string }) {
  if (route && "href" in route) {
    return (
      <Link
        href={route.href}
        title="Preview Materi Kursus"
        aria-label={`Preview materi ${title} (tab baru)`}
        target="_blank"
        rel="noopener noreferrer"
        className={iconButton}
      >
        <RiEyeLine size={16} aria-hidden />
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
      className={`${iconButton} !cursor-not-allowed !bg-slate-50 !text-subtle`}
    >
      <RiEyeLine size={16} aria-hidden />
    </button>
  );
}

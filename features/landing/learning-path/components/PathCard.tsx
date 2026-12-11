import Link from "next/link";
import { useState } from "react";
import type { PathItem } from "../types";
import { categoryName, levelName } from "../utils/filters";

export function PathCard({ path }: { path: PathItem }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const image = path.image || path.background_image;
  const level = levelName(path.level);
  const levelStyle = level === "Menengah" ? "border-orange-200 bg-orange-50 text-orange-700"
    : level === "Mahir" ? "border-purple-200 bg-purple-50 text-purple-700"
      : "border-green-200 bg-green-50 text-green-700";
  return (
    <Link href={`/learning-path/${path.id}`} className="group flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#DCE5F1] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 hover:border-blue-300">
      <div className="flex aspect-[16/9] shrink-0 items-center justify-center overflow-hidden bg-slate-200">
        {image && failedImage !== image ? (
          // Public image hosts are configured by the backend and may vary per deployment.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" loading="lazy" onError={() => setFailedImage(image)} className="h-full w-full object-cover" />
        ) : <span className="text-[13px] text-slate-500">Gambar sampul</span>}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <p className="mb-2 text-xs font-semibold text-[#164BFF]">{categoryName(path)}</p>
        <h2 className="text-[18px] font-bold leading-[26px] text-slate-900 group-hover:text-primary1">{path.name}</h2>
        {path.short_description && <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-slate-500">{path.short_description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 pt-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5" aria-label={`${path.student_count ?? 0} peserta`}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#164BFF" strokeWidth="1.5"><circle cx="9" cy="7" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a6 6 0 0 1 3 5v2" /></svg>
            {path.student_count ?? 0}
          </span>
          {Number(path.rating) > 0 ? <span className="flex items-center gap-1.5" aria-label={`Rating ${path.rating} dari 5`}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1z" /></svg>
            {Number(path.rating).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </span> : <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-600">Baru</span>}
          <span className={`rounded-full border px-3 py-0.5 ${levelStyle}`}>{level}</span>
        </div>
        <div className="flex justify-end border-t border-slate-100 pt-4 text-xs font-semibold text-[#164BFF]">
          Lihat Path <span aria-hidden="true" className="ml-1">→</span>
        </div>
      </div>
    </Link>
  );
}

import Link from "next/link";
import { RiAwardLine, RiLockLine, RiUserLine } from "@remixicon/react";
import type { LearningPathResponse } from "@/app/interface/dashboard/student/LearningPath";

export function LearningPathCard({ path }: { path: LearningPathResponse }) {
  const locked = path.enrollment_path_status === "not_eligible";
  const completed = path.learning_status === "selesai";
  const progress = Math.max(0, Math.min(100, Number(path.progress_percentage) || 0));
  const certificateUrl = path.certificate?.certificate_url;

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-surface">
      <div className="h-[108px] shrink-0 bg-[#EFF4FF]" aria-hidden="true" />
      <div className="flex min-h-[222px] flex-1 flex-col gap-4 p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {path.path_category?.name && <p className="text-[11px] font-medium text-navy800">{path.path_category.name}</p>}
            {completed && <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-success">Selesai</span>}
          </div>
          <h2 className="break-words text-[13.5px] font-semibold text-ink">{path.name}</h2>
          {path.short_description && <p className="line-clamp-3 text-[11.5px] leading-[17px] text-slate-500">{path.short_description}</p>}
        </div>
        <div className="mt-auto space-y-2">
          {(path.is_enrolled || completed) && (
            <div className="flex items-center gap-3">
              <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={"Progres " + path.name} aria-valuenow={progress}>
                <div className={"h-full rounded-full " + (completed ? "bg-emerald-600" : "bg-navy800")} style={{ width: progress + "%" }} />
              </div>
              <span className={"text-[11.5px] font-semibold " + (completed ? "text-success" : "text-navy800")}>{progress}%</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            {certificateUrl ? (
              <a href={certificateUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-navy800 hover:underline">
                <RiAwardLine aria-hidden="true" className="size-[13px] shrink-0" /> Lihat Sertifikat
              </a>
            ) : path.author && (
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-slate-500">
                <RiUserLine aria-hidden="true" className="size-[13px] shrink-0" /><span className="truncate">{path.author}</span>
              </span>
            )}
            {locked ? <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs text-slate-500"><RiLockLine aria-hidden="true" className="size-3.5" /> Terkunci</span>
              : <Link href={"/dashboard/student/learning-path/" + path.id} className="ml-auto shrink-0 rounded text-[11.5px] font-semibold text-navy800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700" aria-label={"Buka " + path.name}>Buka</Link>}
          </div>
        </div>
      </div>
    </article>
  );
}

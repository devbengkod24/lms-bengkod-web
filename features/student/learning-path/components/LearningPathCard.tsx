import { LearningPathCover } from "./LearningPathCover";
import Link from "next/link";
import { RiArrowRightLine, RiAwardLine, RiLockLine, RiUserLine } from "@remixicon/react";
import type { LearningPathResponse } from "@/app/interface/dashboard/student/LearningPath";

export function LearningPathCard({ path }: { path: LearningPathResponse }) {
  const locked = path.enrollment_path_status === "not_eligible";
  const completed = path.learning_status === "selesai";
  const studying = path.learning_status === "dipelajari";
  // Status follows class activity, while the percentage measures material read.
  const progress = Math.max(0, Math.min(100, Number(path.progress_percentage) || 0));
  const certificateUrl = path.certificate?.certificate_url;
  const action = studying && path.is_enrolled ? "Lanjutkan Belajar" : "Lihat Detail";
  const badge = completed ? "bg-emerald-50 text-emerald-800" : studying ? "bg-navy50 text-navy800" : "bg-slate-100 text-slate-700";

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <LearningPathCover name={path.name} image={path.image} background={path.background_image} />
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-1 text-xs font-medium ${badge}`}>
              {completed ? "Kelas selesai" : studying ? "Sedang dipelajari" : "Belum dimulai"}
            </span>
            {path.path_category?.name && <span className="text-xs text-muted-foreground">{path.path_category.name}</span>}
          </div>
          <h2 className="mt-2 !text-base font-semibold text-ink">{path.name}</h2>
          {path.short_description && <p className="mt-1 line-clamp-3 !text-[13px] leading-5 text-muted-foreground">{path.short_description}</p>}
        </div>
        <div className="mt-auto space-y-4">
          {(path.is_enrolled || completed) && (
            <div>
              <div className="mb-2 flex items-center justify-between text-[13px]">
                <span className="text-muted-foreground">Progres materi</span>
                <span className="font-semibold tabular-nums text-ink">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar"
                aria-label={"Progres materi " + path.name} aria-valuenow={progress}>
                <div className={`h-full rounded-full ${progress === 100 ? "bg-emerald-600" : "bg-navy800"}`} style={{ width: progress + "%" }} />
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {certificateUrl ? (
              <a href={certificateUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded text-[13px] font-semibold text-navy800 hover:underline focus-visible:ring-2 focus-visible:ring-navy700">
                <RiAwardLine aria-hidden className="size-4 shrink-0" /> Lihat Sertifikat
              </a>
            ) : path.author && (
              <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-[13px] text-muted-foreground">
                <RiUserLine aria-hidden className="size-4 shrink-0" /><span className="truncate">{path.author}</span>
              </span>
            )}
            {locked ? (
              <span className="ml-auto inline-flex min-h-10 items-center gap-1.5 text-sm text-muted-foreground">
                <RiLockLine aria-hidden className="size-4" /> Terkunci
              </span>
            ) : (
              <Link href={"/dashboard/student/learning-path/" + path.id} aria-label={action + " " + path.name}
                className="ml-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-navy800 px-3.5 text-[13px] font-semibold text-white hover:bg-navy700 focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2">
                {action} <RiArrowRightLine aria-hidden className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

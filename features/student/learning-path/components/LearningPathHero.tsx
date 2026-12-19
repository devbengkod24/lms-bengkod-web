import { RiArrowRightLine, RiAwardLine, RiUserLine } from "@remixicon/react";
import type { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import { Button } from "@/features/shared/ui";
import { LearningPathCover } from "./LearningPathCover";

interface HeroProps {
  titleId: string;
  detail: DetailPathResponse;
  courses: PivotCourseResponse[];
  progress: number | null;
  continueLearning?: { label: string; run: () => Promise<void> };
  enrollment?: { free?: () => Promise<void>; premium?: () => void; busy: boolean };
}

export function LearningPathHero({ titleId, detail, courses, progress, continueLearning, enrollment }: HeroProps) {
  const category = detail.path_category?.name || detail.category;
  const totalModules = courses.every(({ course }) => course?.total_article != null)
    ? courses.reduce((sum, { course }) => sum + Number(course.total_article), 0) : null;

  return (
    <div className="grid gap-6 bg-gradient-to-br from-navy100 via-navy50 to-navy100 p-4 sm:p-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-8">
      <div className="min-w-0 self-center [overflow-wrap:anywhere]">
        {category && (
          <span className="inline-block rounded-md border border-navy100 bg-surface/70 px-2.5 py-1 text-xs font-semibold text-navy800">
            {category}
          </span>
        )}
        <h1 id={titleId} className="mt-3 !text-2xl font-bold !leading-tight text-ink sm:!text-[32px]">{detail.name}</h1>
        {detail.short_description && (
          <p className="mt-3 max-w-3xl whitespace-pre-line !text-sm leading-relaxed text-text sm:!text-base">{detail.short_description}</p>
        )}
        {(detail.author || detail.certificate?.certificate_url) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {detail.author && (
              <span className="inline-flex items-center gap-1.5"><RiUserLine className="size-4 shrink-0" aria-hidden />{detail.author}</span>
            )}
            {detail.certificate?.certificate_url && (
              <a href={detail.certificate.certificate_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded font-semibold text-success hover:underline focus-visible:ring-2 focus-visible:ring-navy700">
                <RiAwardLine className="size-4 shrink-0" aria-hidden /> Lihat Sertifikat
              </a>
            )}
          </div>
        )}

        {continueLearning && (
          <Button type="button" data-student-action size="lg"
            className="mt-5 h-11 rounded-lg bg-navy800 px-5 font-semibold shadow-none hover:bg-navy700"
            onClick={() => void continueLearning.run()}>
            {continueLearning.label} <RiArrowRightLine aria-hidden />
          </Button>
        )}
        {enrollment && (
          <div className="mt-5 flex flex-wrap gap-2">
            {enrollment.free && (
              <Button type="button" size="lg" className="rounded-lg bg-navy800 px-5 shadow-none hover:bg-navy700"
                disabled={enrollment.busy} onClick={enrollment.free}>
                {enrollment.busy ? "Memproses…" : "Daftar Gratis"}
              </Button>
            )}
            {enrollment.premium && (
              <Button type="button" variant={enrollment.free ? "outline" : "default"} size="lg"
                className="rounded-lg px-5 shadow-none" onClick={enrollment.premium}>
                Daftar Premium
              </Button>
            )}
          </div>
        )}

        {progress !== null && (
          <div className="mt-4 max-w-[23rem]">
            <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-text">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-navy700" aria-hidden /> Progres Belajar
              </span>
              <span className="tabular-nums text-navy800">{progress}%</span>
            </div>
            <div role="progressbar" aria-label="Progres belajar learning path" aria-valuenow={progress}
              className="h-2 overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-gradient-to-r from-navy700 to-navy900" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-lg self-center rounded-xl border border-line bg-surface p-3 sm:p-4 xl:max-w-none">
        <div className="overflow-hidden rounded-lg border border-line">
          <LearningPathCover variant="detail" name={detail.name} image={detail.image} background={detail.background_image} />
        </div>
        <dl className="mt-1 divide-y divide-line text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-3 px-1 py-2.5">
            <dt className="text-muted-foreground">Jumlah Kursus</dt>
            <dd className="text-right font-semibold text-ink">{courses.length} kursus</dd>
          </div>
          {totalModules !== null && (
            <div className="flex items-center justify-between gap-3 px-1 pt-2.5">
              <dt className="text-muted-foreground">Total Modul</dt>
              <dd className="text-right font-semibold text-ink">{totalModules} artikel / modul</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}

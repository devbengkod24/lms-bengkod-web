"use client";

import { useState } from "react";
import { RiArrowRightLine, RiBookOpenLine, RiPlayCircleLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import { StudentMetrics, StudentDataState } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import { usePathDetail } from "../hooks/usePathDetail";
import { PremiumEnrollment } from "./PremiumEnrollment";

function trailerSource(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1)
      : ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)
        ? url.searchParams.get("v") ?? url.pathname.split("/").at(-1) : null;
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function LearningPathDetail({ id }: { id: number }) {
  const { result, error, reload, enrolling, enroll, openCourse } = usePathDetail(id);
  const [premium, setPremium] = useState(false);

  if (error) return <StudentDataState state="error" message={error} retry={reload} />;
  if (!result) return <StudentDataState state="loading" message="Memuat detail learning path…" />;

  const { detail, courses } = result;
  const first = courses[0];
  const enrolled = detail.is_enrolled || first?.is_enrolled_by_path;
  const status = detail.enrollment_path_status;
  const mixed = status === "available_mixed" || (courses.some((course) => course.is_free_eligible === true) && courses.some((course) => course.is_free_eligible === false));
  const free = mixed || status === "available_free" || first?.is_free_eligible;
  const active = courses.find((course) => (course.course?.course_progress ?? 0) < 100)?.course ?? first?.course;
  const completed = courses.filter((course) => (course.course?.course_progress ?? 0) >= 100).length;
  const progress = Math.min(100, Math.max(0, detail.progress_percentage || 0));
  const trailer = trailerSource(detail.url_trailer);
  const category = [detail.path_category?.name, detail.category].filter(Boolean).join(" · ");

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="space-y-3">
            {(category || enrolled) && <p className="text-xs font-medium text-navy800">{[category, enrolled && "Sedang dipelajari"].filter(Boolean).join(" · ")}</p>}
            <h1 className="text-2xl font-semibold text-ink">{detail.name}</h1>
            {detail.short_description && <p className="text-sm text-muted-foreground">{detail.short_description}</p>}
            {detail.certificate?.certificate_url && <a href={detail.certificate.certificate_url} target="_blank" rel="noopener noreferrer" className="inline-flex font-medium text-navy800 underline">Lihat Sertifikat</a>}
          </div>
          <div className="grid min-h-28 place-items-center overflow-hidden rounded-xl border border-navy100 bg-navy50">
            {detail.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={detail.image} alt="" className="h-32 w-full object-cover" />
            ) : <RiBookOpenLine aria-hidden="true" className="size-12 rounded-lg bg-surface p-3 text-navy800" />}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line bg-canvas/60 px-5 py-3 sm:px-6">
          {enrolled && <div className="min-w-40 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <span className="font-semibold text-ink">Progres Belajar</span>
              <span className="text-muted-foreground">{completed} dari {courses.length} kursus selesai</span>
              <span className="font-semibold text-navy800">{progress}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy100" role="progressbar" aria-label="Progres learning path" aria-valuenow={progress}>
              <div className="h-full rounded-full bg-navy800" style={{ width: `${progress}%` }} />
            </div>
          </div>}
          {enrolled ? active && <Button data-student-action className="h-[42px] w-full max-w-[268px] rounded-lg bg-navy800 shadow-none hover:bg-navy700 sm:w-[268px]" onClick={() => {
            void openCourse(active.id, active.last_article_id || detail.last_course?.last_read_article?.id);
          }}>Lanjutkan Belajar <RiArrowRightLine aria-hidden="true" /></Button> : (
            <div className="flex flex-wrap gap-2">
              {free && <Button className="bg-navy800 shadow-none hover:bg-navy700" disabled={enrolling} onClick={() => { void enroll(); }}>{enrolling ? "Memproses…" : "Daftar Gratis"}</Button>}
              {(mixed || !free) && <Button variant="outline" className="shadow-none" onClick={() => setPremium(true)}>Daftar Premium</Button>}
            </div>
          )}
        </div>
        <StudentMetrics variant="learningPath" className="gap-4 px-5 py-4 text-xs sm:px-6 [&>div]:before:-left-2">
          <div><dt className="text-muted-foreground">Penyusun jalur</dt><dd className="font-medium">{detail.author ?? "—"}</dd></div>
          <div><dt className="text-muted-foreground">Total kursus</dt><dd className="font-medium">{courses.length} kursus</dd></div>
          <div><dt className="text-muted-foreground">Total materi</dt><dd className="font-medium">{courses.reduce((sum, pivot) => sum + (pivot.course?.total_article ?? 0), 0)} artikel</dd></div>
          <div><dt className="text-muted-foreground">Kursus aktif</dt><dd className="font-medium">{enrolled ? active?.title ?? "—" : "—"}</dd></div>
        </StudentMetrics>
      </section>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">Deskripsi Lengkap</h2>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{detail.description || "Belum ada deskripsi."}</p>
        </section>
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="mb-3 text-base font-semibold text-ink">Trailer Learning Path</h2>
          {trailer ? <iframe src={trailer} title="Video pengantar learning path" loading="lazy" allowFullScreen className="aspect-video w-full rounded-lg border border-line" />
            : <div className="grid aspect-video place-content-center justify-items-center gap-2 rounded-lg border border-line bg-canvas text-xs text-muted-foreground"><RiPlayCircleLine className="size-9" aria-hidden="true" /> Trailer belum tersedia</div>}
        </section>
      </div>
      <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
        <h2 className="text-base font-semibold text-ink">Daftar Kursus dalam Alur Pembelajaran Ini</h2>
        {!courses.length && <p className="text-sm text-muted-foreground">Belum ada kursus pada jalur ini.</p>}
        <ol className="space-y-3">
          {courses.map((pivot, index) => (
            <li key={pivot.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-line p-3">
              <div className="grid min-h-16 w-24 place-items-center rounded-lg bg-navy50 text-xs font-semibold text-navy800">Kursus {index + 1}</div>
              <div className="min-w-[180px] flex-1 space-y-1">
                <h3 className="text-sm font-semibold text-ink">{pivot.course?.title || pivot.title}</h3>
                {pivot.course?.description && <p className="line-clamp-2 text-xs text-muted-foreground">{pivot.course.description}</p>}
                <p className="text-xs text-muted-foreground">{[pivot.course?.level, pivot.course?.total_article != null && `${pivot.course.total_article} modul`].filter(Boolean).join(" · ")}</p>
              </div>
              {detail.is_enrolled && pivot.course?.id
                ? <div className="flex flex-wrap items-center gap-3"><span className="text-xs font-medium text-navy800">{pivot.course.course_progress ?? 0}% Selesai</span>
                  <Button size="sm" className="bg-navy800 shadow-none hover:bg-navy700" onClick={() => { void openCourse(pivot.course.id, pivot.course.last_article_id); }}>Buka Kursus <RiArrowRightLine aria-hidden="true" /></Button>
                </div>
                : <span className="rounded-md bg-canvas px-2 py-1 text-xs text-muted-foreground">Terkunci</span>}
            </li>
          ))}
        </ol>
      </section>
      <PremiumEnrollment open={premium} close={() => setPremium(false)} pathName={detail.name} />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

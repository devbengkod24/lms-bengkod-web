"use client";

import { useState } from "react";
import { RiArrowRightLine, RiAwardLine, RiBookOpenLine, RiFileList3Line, RiPlayCircleLine, RiUserLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import { usePathDetail } from "../hooks/usePathDetail";
import Modal from "@/features/shared/components/Modal";
import { LearningPathCover } from "./LearningPathCover";
import { LearningPathCourses } from "./LearningPathCourses";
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
  const [showTrailer, setShowTrailer] = useState(false);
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

  const materials = courses.reduce((sum, pivot) => sum + (pivot.course?.total_article ?? 0), 0);
  const action = progress >= 100 ? "Pelajari Kembali" : progress > 0 || active?.last_article_id || detail.last_course?.last_read_article?.id
    ? "Lanjutkan Belajar" : "Mulai Belajar";

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-semibold text-ink">Detail Learning Path</h1>
        <p className="mt-1 !text-sm text-muted-foreground">Pelajari materi dan pantau perkembangan belajar Anda.</p>
      </header>
      <section aria-labelledby="path-name" className="rounded-xl border border-line bg-surface px-4 sm:px-6">
        <div className="grid items-center gap-5 py-5 sm:grid-cols-[minmax(12rem,28%)_minmax(0,1fr)] sm:gap-6 sm:py-6 xl:grid-cols-[minmax(16rem,20rem)_minmax(0,1fr)]">
          <LearningPathCover variant="detail" name={detail.name} image={detail.image} background={detail.background_image} />
          <div className="min-w-0 space-y-2 [overflow-wrap:anywhere]">
            {(enrolled || category) && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                {enrolled && <span className="rounded-md bg-navy50 px-2 py-1 text-navy800">Terdaftar</span>}
                {category && <span className="text-muted-foreground">{category}</span>}
              </div>
            )}
            <h2 id="path-name" className="!text-xl font-semibold text-ink sm:!text-2xl">{detail.name}</h2>
            {detail.short_description && detail.short_description !== detail.description && (
              <p className="max-w-3xl !text-sm leading-relaxed text-text">{detail.short_description}</p>
            )}
            {detail.description && <p className="max-w-3xl whitespace-pre-wrap !text-sm leading-relaxed text-muted-foreground">{detail.description}</p>}
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[13px] text-text">
              <span className="inline-flex items-center gap-1.5"><RiBookOpenLine className="size-4 text-navy800" aria-hidden />{courses.length} kursus</span>
              <span className="inline-flex items-center gap-1.5"><RiFileList3Line className="size-4 text-navy800" aria-hidden />{materials} materi</span>
              {detail.author && <span className="inline-flex items-center gap-1.5"><RiUserLine className="size-4 shrink-0 text-navy800" aria-hidden />{detail.author}</span>}
            </div>
            {(trailer || detail.certificate?.certificate_url) && (
              <div className="flex flex-wrap gap-x-5 text-[13px] font-semibold text-navy800">
                {trailer && <button type="button" className="inline-flex min-h-9 items-center gap-1.5 hover:underline" onClick={() => setShowTrailer(true)}>
                  <RiPlayCircleLine className="size-4" aria-hidden /> Tonton Trailer
                </button>}
                {detail.certificate?.certificate_url && (
                  <a href={detail.certificate.certificate_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 hover:underline">
                    <RiAwardLine className="size-4" aria-hidden /> Lihat Sertifikat
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
        {(!enrolled || courses.length > 0) && (
          <div className="flex flex-col gap-4 border-t border-line py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            {enrolled && (
              <div className="min-w-0 flex-1 sm:max-w-2xl">
                <div className="flex justify-between text-sm font-semibold text-ink">
                  <span>Progres materi</span><span className="text-navy800">{progress}%</span>
                </div>
                <div className="my-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Progres learning path" aria-valuenow={progress}>
                  <div className="h-full rounded-full bg-navy800" style={{ width: `${progress}%` }} />
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>{completed} dari {courses.length} kursus selesai</span>
                  {active?.title && <span className="[overflow-wrap:anywhere]">Kursus aktif · {active.title}</span>}
                </div>
              </div>
            )}
            {enrolled ? active && (
              <Button data-student-action className="h-11 w-full rounded-lg bg-navy800 px-6 shadow-none hover:bg-navy700 sm:w-auto" onClick={() => {
                void openCourse(active.id, active.last_article_id || detail.last_course?.last_read_article?.id);
              }}>{action} <RiArrowRightLine aria-hidden /></Button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {free && <Button className="bg-navy800 shadow-none hover:bg-navy700" disabled={enrolling} onClick={() => { void enroll(); }}>{enrolling ? "Memproses…" : "Daftar Gratis"}</Button>}
                {(mixed || !free) && <Button variant="outline" className="shadow-none" onClick={() => setPremium(true)}>Daftar Premium</Button>}
              </div>
            )}
          </div>
        )}
      </section>
      <LearningPathCourses courses={courses} enrolled={detail.is_enrolled} openCourse={openCourse} />
      {trailer && showTrailer && (
        <Modal isOpen={showTrailer} onClose={() => setShowTrailer(false)} title="Trailer Learning Path">
          <iframe src={trailer} title="Video pengantar learning path" allowFullScreen className="mt-4 aspect-video w-full rounded-lg" />
        </Modal>
      )}
      <PremiumEnrollment open={premium} close={() => setPremium(false)} pathName={detail.name} />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

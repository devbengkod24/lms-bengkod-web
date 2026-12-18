"use client";

import { RiAddLine, RiArrowDownSLine, RiArrowUpSLine, RiEyeLine } from "@remixicon/react";
import type { SectionPageState } from "../hooks/useSectionPage";
import { primary, secondary } from "./SectionIcons";

export function SectionToolbar({ page }: { page: SectionPageState }) {
  const { summary, preview, courseTitle, allOpen, toggleAll } = page;
  const ToggleIcon = allOpen ? RiArrowUpSLine : RiArrowDownSLine;

  return (
    <>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="!text-2xl font-bold leading-8">Kelola Silabus Kursus</h1>
            {courseTitle && <span className="max-w-full break-words rounded-md border border-navy100 bg-navy50 px-2 py-1 text-xs font-semibold text-navy800">{courseTitle}</span>}
          </div>
          <p className="mt-1 !text-sm leading-5 text-slate-500">Susun urutan bab, materi, subtopik, kuis, dan tugas kursus.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {preview ? (
            <a href={preview} target="_blank" rel="noopener noreferrer" className={secondary}>
              <RiEyeLine size={16} aria-hidden />Preview<span className="sr-only"> di tab baru</span>
            </a>
          ) : (
            <button disabled title="Belum ada materi untuk ditinjau" className={secondary}><RiEyeLine size={16} aria-hidden />Preview</button>
          )}
          <button className={secondary} onClick={() => {
            page.handleOpenModal();
            page.setSectionType(page.finalQuizSectionId === null ? "quiz" : "tugas");
          }}>
            <RiAddLine size={16} aria-hidden />Evaluasi
          </button>
          <button className={primary} onClick={page.handleOpenModal}><RiAddLine size={16} aria-hidden />Tambah Bab</button>
        </div>
      </header>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted-foreground">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg border border-line bg-white px-3 py-1"><strong className="text-ink">{summary.chapters}</strong> bab</span>
          <span className="rounded-lg border border-line bg-white px-3 py-1"><strong className="text-ink">{summary.materials}</strong> materi</span>
          <span className="rounded-lg border border-line bg-white px-3 py-1"><strong className="text-ink">{summary.evaluations}</strong> evaluasi</span>
        </div>
        {page.hasSections && (
          <div className="flex flex-wrap items-center gap-3">
            <span>Seret ikon titik untuk mengubah urutan</span>
            {summary.chapters > 0 && (
              <button className={`${secondary} !h-8 !px-3 max-sm:!h-11`} onClick={toggleAll} aria-expanded={allOpen}>
                <ToggleIcon size={16} aria-hidden />{allOpen ? "Tutup semua" : "Buka semua"}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

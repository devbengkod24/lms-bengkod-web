"use client";

import { useStudentDashboardEventSlider } from "../hooks/useStudentDashboardEventSlider";
import Image from "next/image";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/features/shared/ui";
import { StudentDataState } from "@/features/student/dashboard-ui";

export default function StudentDashboardEventSlider() {
  const { events, error, setError, setAttempt, slide, setSlide, setHovered, setFocused, setTouching, touch, length, navigate, event, image } = useStudentDashboardEventSlider();

  return (
    <section aria-label="Kegiatan Bengkel Koding" className="space-y-3 rounded-xl border border-line bg-surface p-5"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">Kegiatan Bengkel Koding</h2>
        {length > 1 && <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="size-8 shadow-none" onClick={() => navigate(-1)} aria-label="Kegiatan sebelumnya"><RiArrowLeftSLine aria-hidden="true" /></Button>
          <Button variant="outline" size="icon" className="size-8 shadow-none" onClick={() => navigate(1)} aria-label="Kegiatan berikutnya"><RiArrowRightSLine aria-hidden="true" /></Button>
        </div>}
      </div>
      {error ? <StudentDataState state="error" message="Daftar kegiatan gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setError(false);
        setAttempt((value) => value + 1);
      }} /> : !events ? <StudentDataState state="loading" message="Memuat kegiatan…" />
        : !event ? <p className="py-3 text-sm text-muted-foreground">Belum ada kegiatan yang tersedia.</p>
          : <>
            <article className="grid overflow-hidden rounded-lg border border-line bg-canvas sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              onTouchStart={(event) => { touch.current = event.touches[0].clientX; setTouching(true); }}
              onTouchEnd={(event) => {
                setTouching(false);
                const difference = touch.current - (event.changedTouches[0]?.clientX ?? touch.current);
                if (Math.abs(difference) > 50) navigate(difference > 0 ? 1 : -1);
              }}
              onTouchCancel={() => setTouching(false)}>
              <div className="relative aspect-[4/3] max-h-96 w-full overflow-hidden bg-navy50 sm:aspect-video">
                <Image
                  src={!image || image.includes("hehe") ? "/img/kursus-image-1.png" : image}
                  alt=""
                  fill
                  className="object-contain"
                  sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, 40vw"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-ink">{event.title}</h3>
                {event.description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{event.description}</p>}
              </div>
            </article>
            {length > 1 && <div className="flex justify-center gap-1">
              {events.map((item, index) => (
                <button key={item.id} type="button" className="grid size-7 place-items-center" onClick={() => setSlide(index)}
                  aria-current={index === slide ? "true" : undefined} aria-label={`Tampilkan kegiatan ${index + 1}`}>
                  <span aria-hidden="true" className={`h-2 rounded-full ${index === slide ? "w-4 bg-navy800" : "w-2 bg-lineStrong"}`} />
                </button>
              ))}
            </div>}
          </>}
    </section>
  );
}

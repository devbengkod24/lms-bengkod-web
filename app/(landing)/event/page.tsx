"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import { getPublicAllEvent } from "@/app/api/event";

export default function EventPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [events, setEvents] = useState([
    {
      id: 0,
      title: "",
      description: "",
      date_event: "",
      images: [{ id: 0, image: "" }],
    },
  ]);
  const [isLoading, setIsLoading] = useState(true);

  const slides = events
    .slice()
    .sort((a, b) => new Date(b.date_event).getTime() - new Date(a.date_event).getTime())
    .slice(0, 3);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const goToSlide = (index: number) => setCurrentSlide(index);

  // Auto-scroll carousel — jalan terus tiap 5 detik, kecuali sedang di-pause
  // (hover/touch). currentSlide sengaja jadi dependency: setiap kali slide
  // berubah (baik dari auto maupun klik manual), timer "reset" mulai dari 0
  // lagi, jadi manual click nggak konflik/rebutan sama auto-scroll.
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length, currentSlide, isPaused]);

  useEffect(() => {
    const fetchData = async () => {
      const response = await getPublicAllEvent();
      setEvents(response.data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-[#F8FAFF] min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-10">
          {/* Page header skeleton */}
          <div className="mb-8 animate-pulse">
            <div className="h-4 w-40 bg-slate-200 rounded-full mb-3" />
            <div className="flex gap-2 items-center">
              <div className="h-9 w-24 bg-slate-200 rounded" />
              <div className="h-9 w-32 bg-slate-200 rounded" />
            </div>
          </div>

          {/* Hero carousel skeleton */}
          <div className="w-full h-72 md:h-[420px] rounded-2xl bg-slate-200 mb-12 animate-pulse" />

          {/* All events section header skeleton */}
          <div className="flex items-center gap-3 mb-6 animate-pulse">
            <div className="h-7 w-36 bg-slate-200 rounded" />
            <div className="h-6 w-20 bg-slate-200 rounded-full" />
          </div>

          {/* Events grid skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-100 animate-pulse">
                <div className="w-full h-44 bg-slate-200" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="h-4 w-1/3 bg-slate-200 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-200 rounded" />
                  <div className="h-4 w-5/6 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFF] min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-10">

        {/* Page header */}
        <div className="mb-8 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-blue-600 font-semibold text-xs md:text-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            Dari Bengkel Koding
          </div>
          <h1
            className="font-extrabold text-2xl md:text-4xl tracking-tight"
          >
            Event &{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)" }}
            >
              Kegiatan
            </span>
          </h1>
        </div>

        {/* Hero Carousel */}
        <section className="mb-12">
          <div
            className="relative w-full h-72 md:h-[420px] rounded-2xl overflow-hidden shadow-lg"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            {/* Track */}
            <div
              className="flex w-full h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {slides.map((slide, index) => (
                <div key={index} className="w-full h-full flex-shrink-0 relative">
                  <Image
                    src={slide.images?.[0]?.image || "/img/kursus-image-1.png"}
                    alt={slide.title}
                    fill
                    className="object-cover"
                    style={{ objectPosition: "center 40%" }}

                  />
                  {/* Overlay gradient + title */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <div className="flex items-center gap-2 text-white/70 text-xs font-semibold mb-2">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      {new Date(slide.date_event).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                    </div>
                    <p className="text-white font-bold text-xl md:text-2xl leading-tight">
                      {slide.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Nav buttons — tetap bisa manual klik kapan pun, auto-scroll cuma jeda selagi hover/touch */}
            <button
              onClick={prevSlide}
              className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all z-10"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all z-10"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Slide counter pill */}
            <div className="absolute top-3 md:top-4 right-3 md:right-4 bg-black/40 backdrop-blur-sm text-white text-[10px] md:text-xs font-semibold px-2.5 md:px-3 py-1 md:py-1.5 rounded-full z-10">
              {currentSlide + 1} / {slides.length}
            </div>
          </div>

          {/* Dots — dikecilin dari w-2.5/h-2.5 jadi w-1.5/h-1.5, active pill juga lebih ramping */}
          <div className="flex justify-center gap-1.5 mt-4">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`rounded-full transition-all duration-200 ${index === currentSlide
                    ? "bg-blue-600 w-4 h-1.5"
                    : "bg-slate-300 w-1.5 h-1.5"
                  }`}
              />
            ))}
          </div>
        </section>

        {/* All events grid */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <h2
              className="font-bold text-xl text-slate-900"
            >
              Semua Kegiatan
            </h2>
            <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2.5 py-1 rounded-full border border-blue-100">
              {events.length} Event
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200"
              >
                {/* Image */}
                <div className="relative w-full h-44 overflow-hidden">
                  <Image
                    src={event.images?.[0]?.image || "/img/kursus-image-1.png"}
                    alt={event.title}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Content */}
                <div className="p-5">
                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-2">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {new Date(event.date_event).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-900 text-base leading-snug mb-2">
                    {event.title}
                  </h3>

                  {/* Description */}
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {event.description.split(" ").slice(0, 18).join(" ")}
                    {event.description.split(" ").length > 18 && "…"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
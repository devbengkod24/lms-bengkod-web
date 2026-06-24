"use client";

import { useEffect, useRef } from "react";

interface Testimony {
  id: number;
  title: string;
  comment: string;
  rating: number;
  student_name: string;
}

interface TestimonialSectionProps {
  testimonies: Testimony[];
}

export default function TestimonialSection({
  testimonies,
}: TestimonialSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let direction: "right" | "left" = "right";
    let paused = false;

    const interval = setInterval(() => {
      if (paused) return;
      if (direction === "right") {
        if (el.scrollLeft >= el.scrollWidth - el.clientWidth) {
          direction = "left";
        } else {
          el.scrollBy({ left: 1, behavior: "smooth" });
        }
      } else {
        if (el.scrollLeft <= 0) {
          direction = "right";
        } else {
          el.scrollBy({ left: -1, behavior: "smooth" });
        }
      }
    }, 30);

    const handleMouseEnter = () => { paused = true; };
    const handleMouseLeave = () => { paused = false; };

    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearInterval(interval);
      el.removeEventListener("mouseenter", handleMouseEnter);
      el.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  const renderStars = (n: number) => {
    return [1, 2, 3, 4, 5].map((i) => (
      <svg
        key={i}
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill={i <= n ? "#FFC93C" : "rgba(255,255,255,0.2)"}
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ));
  };

  return (
    <section
      className="relative overflow-hidden px-16 py-24"
      style={{
        background: "linear-gradient(135deg, #1A2A6C 0%, #2563EB 60%, #5B8DEF 100%)",
      }}
    >
      {/* Decorative circles */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "500px",
          height: "500px",
          background: "rgba(255,255,255,0.04)",
          top: "-120px",
          right: "-100px",
        }}
      />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "300px",
          height: "300px",
          background: "rgba(255,255,255,0.04)",
          bottom: "-80px",
          left: "-60px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-white/75 font-semibold text-sm mb-3.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white/75" />
            Dari Mahasiswa Kami
          </div>
          <h2 className="font-bold text-4xl text-white leading-tight tracking-tight mb-3.5">
            Testimoni Mahasiswa
          </h2>
          <p className="text-white/65 text-base max-w-md mx-auto">
            Dengarkan langsung pengalaman belajar mereka bersama Bengkel Koding.
          </p>
        </div>

        {/* Testimonial Cards */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pb-3 cursor-grab active:cursor-grabbing"
          style={{
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {testimonies.map((t) => (
            <div
              key={t.id}
              className="flex-none w-[340px] rounded-2xl p-7 flex flex-col gap-4 transition-all duration-200 hover:-translate-y-1"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.15)",
                scrollSnapAlign: "start",
              }}
            >
              <div className="text-white/50 text-5xl font-serif leading-none mb-[-8px]">
                &ldquo;
              </div>
              <div className="font-bold text-white text-sm">{t.title}</div>
              <p className="text-white/75 text-sm leading-relaxed flex-1">
                {t.comment}
              </p>
              <div
                className="flex items-center justify-between pt-4 mt-auto"
                style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
              >
                <span className="text-white/90 text-sm font-semibold">
                  {t.student_name}
                </span>
                <div className="flex gap-0.5">{renderStars(t.rating)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

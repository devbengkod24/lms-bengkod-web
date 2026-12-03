"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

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
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const isPaused = useRef(false);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartOffset = useRef(0);
  const [ready, setReady] = useState(false);

  // Duplikat testimoni 2x biar ada konten buat loop seamless
  const loopItems = [...testimonies, ...testimonies];

  // Ukur lebar 1 set (setengah dari total track), buat tau kapan harus "reset" ke 0
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const measure = () => {
      halfWidthRef.current = el.scrollWidth / 2;
      setReady(true);
    };
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, [testimonies.length]);

  // Animation loop pakai requestAnimationFrame
  useEffect(() => {
    if (!ready) return;
    const el = trackRef.current;
    if (!el) return;

    let rafId: number;
    const speed = 0.5; // px per frame, atur sesuai kecepatan yang diinginkan

    const tick = () => {
      if (!isPaused.current && !isDragging.current && halfWidthRef.current > 0) {
        offsetRef.current += speed;
        // Reset mulus begitu udah geser sepanjang 1 set (looping infinite)
        if (offsetRef.current >= halfWidthRef.current) {
          offsetRef.current -= halfWidthRef.current;
        }
        el.style.transform = `translateX(-${offsetRef.current}px)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [ready]);

  // Drag manual (mouse & touch) — pause animasi selama di-drag, lanjut lagi setelah dilepas
  const startDrag = (clientX: number) => {
    isDragging.current = true;
    dragStartX.current = clientX;
    dragStartOffset.current = offsetRef.current;
  };

  const moveDrag = (clientX: number) => {
    if (!isDragging.current || !trackRef.current) return;
    const dx = clientX - dragStartX.current;
    let newOffset = dragStartOffset.current - dx;

    const half = halfWidthRef.current;
    if (half > 0) {
      newOffset = ((newOffset % half) + half) % half; // wrap-around biar bisa drag ke arah manapun tanpa mentok
    }
    offsetRef.current = newOffset;
    trackRef.current.style.transform = `translateX(-${newOffset}px)`;
  };

  const endDrag = () => {
    isDragging.current = false;
  };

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
      className="relative overflow-hidden px-4 py-16 md:px-16 md:py-24"
      style={{
        background: "linear-gradient(135deg, #1D4ED8 0%, #0891B2 100%)",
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

      <motion.div
        className="relative z-10 max-w-7xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      >
        {/* Header */}
        <div className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 text-white/75 font-semibold text-xs md:text-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-white/75" />
            Dari Mahasiswa Kami
          </div>
          <h2 className="font-bold text-2xl md:text-4xl text-white leading-tight tracking-tight mb-3">
            Testimoni Mahasiswa
          </h2>
          <p className="text-white/65 text-sm md:text-base max-w-md mx-auto">
            Dengarkan langsung pengalaman belajar mereka bersama Bengkel Koding.
          </p>
        </div>

        {/* Testimonial Marquee — overflow-hidden, gerak infinite via transform */}
        <div
          className="overflow-hidden select-none cursor-grab active:cursor-grabbing"
          style={{ touchAction: "pan-y" }}
          onMouseEnter={() => { isPaused.current = true; }}
          onMouseLeave={() => { isPaused.current = false; endDrag(); }}
          onMouseDown={(e) => startDrag(e.clientX)}
          onMouseMove={(e) => moveDrag(e.clientX)}
          onMouseUp={endDrag}
          onTouchStart={(e) => startDrag(e.touches[0].clientX)}
          onTouchMove={(e) => moveDrag(e.touches[0].clientX)}
          onTouchEnd={endDrag}
        >
          <div
            ref={trackRef}
            className="flex gap-4 md:gap-5 w-max"
            style={{ willChange: "transform" }}
          >
            {loopItems.map((t, index) => (
              <div
                key={`${t.id}-${index}`}
                className="flex-none w-[260px] sm:w-[300px] md:w-[340px] rounded-2xl p-5 md:p-7 flex flex-col gap-3 md:gap-4 transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.15)",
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
      </motion.div>
    </section>
  );
}
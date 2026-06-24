"use client";
import { getDetailCourse } from "@/app/api/courses";
import Footer from "@/app/component/general/Footer";
import Header from "@/app/component/general/Header";
import { marked } from "marked";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

const keuntunganCards = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    title: "1on1 Asistensi",
    description: "Tatap muka langsung dengan Asisten berpengalaman untuk membantu pembelajaran Anda.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
    title: "Sertifikat",
    description: "Dapatkan sertifikat resmi setelah berhasil menyelesaikan kelas ini.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: "Code Review",
    description: "Kode yang Anda buat akan diperiksa secara mendalam oleh Asisten.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
    title: "Forum Diskusi",
    description: "Diskusikan materi pembelajaran dengan sesama mahasiswa untuk memperdalam pemahaman.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
    title: "Modul Tutorial",
    description: "Materi bacaan elektronik disajikan dengan bahasa yang sederhana dan mudah dipahami.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
    title: "Submission",
    description: "Uji kemampuan teknis Anda dengan mengerjakan tugas-tugas submission.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: "Kode Interaktif",
    description: "Modul belajar interaktif berupa video, lengkap dengan latihan-latihan untuk menguji pemahaman.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
    title: "Studi Kasus",
    description: "Tingkatkan keterampilan Anda dengan menyelesaikan studi kasus nyata.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
    title: "Ujian",
    description: "Validasi pengetahuan Anda melalui serangkaian soal-soal ujian.",
  },
];

const DetailKursusPage = () => {
  const url = usePathname();
  const pathParts = url.split("/");
  const idKursus = Number(pathParts[2]);

  const keuntunganRef = useRef<HTMLDivElement>(null);

  const [detailKursus, setDetailKursus] = useState({
    id: 0,
    title: "",
    image: "",
    background_image: "",
    tools: "",
    brief_description: "",
    description: "",
    rating: 0,
    level: "",
    student_count: 0,
    teaching_method: "",
    assistants: [
      {
        nim: "",
        name: "",
        image: "",
      },
    ],
    testimonials: [
      {
        nim: "",
        name: "",
        image: "",
        rating: 5,
        comment: "",
      },
    ],
  });

  const toolsArray = (tools: string) => {
    const data = tools?.split(", ");
    return data?.map((d, index) => (
      <span
        key={index}
        className="text-xs bg-sky-50 text-blue-600 px-3 py-1 rounded-full font-semibold border border-sky-100"
      >
        {d}
      </span>
    ));
  };

  useEffect(() => {
    const fetchData = async () => {
      const responseDetailCourse = await getDetailCourse(idKursus);
      setDetailKursus(responseDetailCourse.data);
    };
    fetchData();
  }, [idKursus]);

  // Hanya drag manual (klik + geser mouse) untuk scroll, tanpa auto-scroll.
  useEffect(() => {
    const el = keuntunganRef.current;
    if (!el) return;

    let isDown = false;
    let startX = 0;
    let scrollLeftStart = 0;

    const onDown = (e: MouseEvent) => {
      isDown = true;
      startX = e.pageX - el.offsetLeft;
      scrollLeftStart = el.scrollLeft;
    };
    const onUp = () => {
      isDown = false;
    };
    const onMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      el.scrollLeft = scrollLeftStart - (e.pageX - el.offsetLeft - startX) * 1.2;
    };

    el.addEventListener("mousedown", onDown);
    el.addEventListener("mouseleave", onUp);
    el.addEventListener("mouseup", onUp);
    el.addEventListener("mousemove", onMove);

    return () => {
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("mouseleave", onUp);
      el.removeEventListener("mouseup", onUp);
      el.removeEventListener("mousemove", onMove);
    };
  }, []);

  const renderStars = (n: number) => {
    return [1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= n ? "#FFC93C" : "rgba(255,255,255,0.2)"}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ));
  };

  return (
    <div className="bg-[#F8FAFF] min-h-screen">
      <Header />

      {/* HERO */}
      <section
        className="relative px-16 py-12 bg-cover bg-no-repeat border-b border-slate-100"
        style={{
          backgroundImage: "url('/img/bg-detail-kelas.png')",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black opacity-[0.03] pointer-events-none" />

        {/* Back Button */}
        <Link
          href="/kursus"
          className="absolute top-6 left-6 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors z-10"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/>
            <polyline points="12 19 5 12 12 5"/>
          </svg>
          Kembali
        </Link>

        <div className="max-w-7xl mx-auto mt-8">
          <div className="grid grid-cols-[200px_1fr_auto] gap-9 items-start">
            {/* Thumbnail */}
            <div className="w-[200px] h-[140px] rounded-2xl overflow-hidden flex-shrink-0">
              {detailKursus.image ? (
                <Image
                  src={detailKursus.image}
                  alt={detailKursus.title}
                  width={200}
                  height={140}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #6B21A8, #4F46E5, #2563EB)" }}
                >
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                  </svg>
                </div>
              )}
            </div>

            {/* Meta */}
            <div className="pt-1">
              <div className="flex flex-wrap items-center gap-4 mb-3">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5B6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  </svg>
                  {detailKursus.student_count} Mahasiswa
                </span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFC93C">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  {detailKursus.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-green-50 text-green-600 border border-green-100">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                  </svg>
                  {detailKursus.level}
                </span>
              </div>

              <h1 className="font-bold text-3xl text-slate-900 leading-tight tracking-tight mb-3">
                {detailKursus.title}
              </h1>

              <div className="flex flex-wrap gap-2">
                {toolsArray(detailKursus.tools)}
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-col gap-2.5 min-w-[200px] pt-10">
              <Link
                href="/masuk"
                className="block bg-primary1 text-white font-semibold text-sm px-6 py-3.5 rounded-xl text-center shadow-lg shadow-primary1/30 hover:-translate-y-0.5 hover:shadow-xl transition-all"
              >
                Belajar Sekarang
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* KEUNTUNGAN */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-16 py-14">
          <h2 className="font-bold text-xl text-slate-900 mb-7">
            Keuntungan yang akan Anda dapatkan
          </h2>
          <div
            ref={keuntunganRef}
            className="flex flex-nowrap gap-4 overflow-x-auto pb-2 scroll-smooth no-scrollbar min-w-0"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {keuntunganCards.map((k, index) => (
              <div
                key={index}
                className="flex-none w-[280px] p-6 rounded-2xl border border-sky-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                style={{ scrollSnapAlign: "start" }}
              >
                <div className="w-11 h-11 bg-sky-50 rounded-xl flex items-center justify-center flex-shrink-0 mb-4">
                  {k.icon}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 mb-1.5">{k.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{k.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONI */}
      {detailKursus.testimonials && detailKursus.testimonials.length > 0 && (
        <section
          className="relative px-16 py-20 overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #3B82F6 100%)",
          }}
        >
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: "500px",
              height: "500px",
              background: "radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)",
              top: "-200px",
              right: "-100px",
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-white/70 font-semibold text-sm mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
                Dari Mahasiswa Kami
              </div>
              <h2 className="font-bold text-3xl text-white tracking-tight mb-2">
                Testimoni Mahasiswa
              </h2>
              <p className="text-white/65 text-sm">
                Dengarkan langsung pengalaman belajar mereka bersama Bengkel Koding.
              </p>
            </div>

            <div
              className="flex gap-5 overflow-x-auto pb-3 cursor-grab active:cursor-grabbing"
              style={{
                WebkitOverflowScrolling: "touch",
              }}
            >
              {detailKursus.testimonials.map((t, index) => (
                <div
                  key={index}
                  className="flex-none w-[360px] rounded-2xl p-7 flex flex-col gap-4 transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    scrollSnapAlign: "start",
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/30"
                      style={{ background: "rgba(255,255,255,0.15)" }}
                    >
                      {t.image ? (
                        <Image src={t.image} alt={t.name} width={48} height={48} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/50 text-xs font-bold">
                          {t.name?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-white">{t.name}</div>
                      <div className="text-xs text-white/55">{t.nim}</div>
                    </div>
                    <div className="flex gap-0.5 ml-auto">{renderStars(t.rating)}</div>
                  </div>

                  <p className="text-sm text-white/80 leading-relaxed flex-1">
                    &ldquo;{t.comment}&rdquo;
                  </p>

                  <div className="text-xs text-white/50 pt-3.5 border-t border-white/10 font-semibold">
                    {detailKursus.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default DetailKursusPage;
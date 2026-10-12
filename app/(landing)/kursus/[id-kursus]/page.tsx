"use client";
import { getDetailCourse } from "@/app/api/courses";
import Footer from "@/features/shared/components/Footer";
import Header from "@/features/shared/components/Header";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { getCourseSectionsClient } from "@/app/api/kursus";

const keuntunganCards = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    title: "1on1 Asistensi",
    description: "Tatap muka langsung dengan Asisten berpengalaman untuk membantu pembelajaran Anda.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
    title: "Sertifikat",
    description: "Dapatkan sertifikat resmi setelah berhasil menyelesaikan kelas ini.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    title: "Code Review",
    description: "Kode yang Anda buat akan diperiksa secara mendalam oleh Asisten.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    title: "Forum Diskusi",
    description: "Diskusikan materi pembelajaran dengan sesama mahasiswa untuk memperdalam pemahaman.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    title: "Modul Tutorial",
    description: "Materi bacaan elektronik disajikan dengan bahasa yang sederhana dan mudah dipahami.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    title: "Submission",
    description: "Uji kemampuan teknis Anda dengan mengerjakan tugas-tugas submission.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    title: "Kode Interaktif",
    description: "Modul belajar interaktif berupa video, lengkap dengan latihan-latihan untuk menguji pemahaman.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    title: "Studi Kasus",
    description: "Tingkatkan keterampilan Anda dengan menyelesaikan studi kasus nyata.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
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

  const router = useRouter();
  const keuntunganRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLogin, setIsLogin] = useState(false);
  const [firstItem, setFirstItem] = useState<{ id: number; routeType: string } | null>(null);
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
    assistants: [{ nim: "", name: "", image: "" }],
    testimonials: [{ nim: "", name: "", image: "", rating: 5, comment: "" }],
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
    const logged = !!Cookies.get("access_token");
    setIsLogin(logged);

    const fetchData = async () => {
      try {
        const responseDetailCourse = await getDetailCourse(idKursus);
        setDetailKursus(responseDetailCourse.data);
      } catch (err) {
        
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();

    if (logged && idKursus) {
      const fetchSections = async () => {
        try {
          const res = await getCourseSectionsClient(idKursus);
          const sections = res?.data?.sections || res?.sections || [];
          const publishedSections = sections.filter((s: any) => s.is_published === true || s.is_published === 1);
          const sortedSections = [...publishedSections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          for (const s of sortedSections) {
            const isQuiz = s.type?.toUpperCase() === "QUIZ";
            const isAssignment = s.type?.toUpperCase() === "ASSIGNMENT";
            if (isQuiz || isAssignment) {
              setFirstItem({ id: s.id, routeType: isQuiz ? "quiz" : "assignment" });
              break;
            }
            if (s.sub_sections && s.sub_sections.length > 0) {
              const sortedSubs = [...s.sub_sections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
              const uncompleted = sortedSubs.find(
                (sub: any) => !sub.is_completed && !sub.completed
              );
              const target = uncompleted || sortedSubs[0];
              if (target?.id) {
                if (target.sub_sub_sections && target.sub_sub_sections.length > 0) {
                  const sortedSubSubs = [...target.sub_sub_sections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                  const uncompletedSubSub = sortedSubSubs.find(
                    (ss: any) => !ss.is_completed && !ss.completed
                  );
                  const targetSubSub = uncompletedSubSub || sortedSubSubs[0];
                  setFirstItem({ id: targetSubSub.id, routeType: "sub-sub-section" });
                } else {
                  setFirstItem({ id: target.id, routeType: "sub-section" });
                }
                break;
              }
            }
          }
        } catch {
          // fallback
        }
      };
      fetchSections();
    }
  }, [idKursus]);

  useEffect(() => {
    const el = keuntunganRef.current;
    if (!el) return;
    let isDown = false;
    let startX = 0;
    let scrollLeftStart = 0;
    const onDown = (e: MouseEvent) => { isDown = true; startX = e.pageX - el.offsetLeft; scrollLeftStart = el.scrollLeft; };
    const onUp = () => { isDown = false; };
    const onMove = (e: MouseEvent) => { if (!isDown) return; e.preventDefault(); el.scrollLeft = scrollLeftStart - (e.pageX - el.offsetLeft - startX) * 1.2; };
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

  const renderStars = (n: number) =>
    [1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= n ? "#FFC93C" : "rgba(255,255,255,0.2)"}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ));

  if (isLoading) {
    return (
      <div className="bg-[#F8FAFF] min-h-screen">
        <Header />
        {/* ── HERO SKELETON ── */}
        <section
          className="relative px-4 md:px-8 lg:px-16 pt-12 pb-8 md:pt-14 md:pb-10 bg-cover bg-no-repeat border-b border-slate-100"
          style={{ backgroundImage: "url('/img/bg-detail-kelas.png')" }}
        >
          <div className="absolute inset-0 bg-black opacity-[0.03] pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto">
            {/* Mobile skeleton */}
            <div className="flex flex-col items-center gap-4 lg:hidden">
              <div className="w-[90%] max-w-[360px] h-64 rounded-2xl bg-slate-200 animate-pulse" />
              <div className="w-full max-w-[360px] space-y-3">
                <div className="flex justify-center gap-4">
                  <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
                  <div className="h-4 w-12 bg-slate-200 rounded animate-pulse" />
                  <div className="h-5 w-16 bg-slate-200 rounded-full animate-pulse" />
                </div>
                <div className="h-8 bg-slate-200 rounded animate-pulse w-3/4 mx-auto" />
                <div className="flex justify-center gap-2">
                  <div className="h-6 w-20 bg-slate-200 rounded-full animate-pulse" />
                  <div className="h-6 w-24 bg-slate-200 rounded-full animate-pulse" />
                </div>
              </div>
              <div className="w-full max-w-[360px] h-12 bg-slate-200 rounded-xl animate-pulse mt-2" />
            </div>

            {/* Desktop skeleton */}
            <div className="hidden lg:flex lg:items-start lg:gap-9">
              <div className="w-[200px] h-[140px] rounded-2xl bg-slate-200 animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="flex gap-4">
                  <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                  <div className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
                  <div className="h-5 w-20 bg-slate-200 rounded-full animate-pulse" />
                </div>
                <div className="h-8 bg-slate-200 rounded animate-pulse w-1/2" />
                <div className="flex gap-2">
                  <div className="h-6 w-20 bg-slate-200 rounded-full animate-pulse" />
                  <div className="h-6 w-28 bg-slate-200 rounded-full animate-pulse" />
                </div>
              </div>
              <div className="min-w-[180px] h-12 bg-slate-200 rounded-xl animate-pulse" />
            </div>
          </div>
        </section>

        {/* ── KEUNTUNGAN SKELETON ── */}
        <section className="bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-12 md:py-14">
            <div className="h-6 w-64 bg-slate-200 rounded animate-pulse mb-7" />
            <div className="flex gap-4 overflow-x-auto pb-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex-none w-[240px] md:w-[280px] p-5 md:p-6 rounded-2xl border border-slate-100 bg-white">
                  <div className="w-11 h-11 bg-slate-200 rounded-xl animate-pulse mb-4" />
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4 mb-2" />
                  <div className="h-3 bg-slate-200 rounded animate-pulse w-full mb-1" />
                  <div className="h-3 bg-slate-200 rounded animate-pulse w-2/3" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TESTIMONI SKELETON ── */}
        <section
          className="relative px-4 md:px-8 lg:px-16 py-16 md:py-20 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #3B82F6 100%)" }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10 md:mb-12">
              <div className="h-4 w-32 bg-white/20 rounded-full animate-pulse mx-auto mb-3" />
              <div className="h-8 w-48 bg-white/20 rounded-full animate-pulse mx-auto mb-2" />
              <div className="h-4 w-72 bg-white/20 rounded-full animate-pulse mx-auto" />
            </div>
            <div className="flex gap-4 md:gap-5 overflow-x-auto">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="flex-none w-[300px] md:w-[360px] rounded-2xl p-5 md:p-7 bg-white/10 border border-white/15"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-white/20 animate-pulse" />
                    <div className="flex-1">
                      <div className="h-4 bg-white/20 rounded animate-pulse w-24 mb-1" />
                      <div className="h-3 bg-white/20 rounded animate-pulse w-16" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-white/20 rounded animate-pulse w-full" />
                    <div className="h-3 bg-white/20 rounded animate-pulse w-5/6" />
                    <div className="h-3 bg-white/20 rounded animate-pulse w-4/6" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFF] min-h-screen">
      <Header />

      {/* ── HERO ── */}
      <section
        className="relative px-4 md:px-8 lg:px-16 pt-12 pb-8 md:pt-14 md:pb-10 bg-cover bg-no-repeat border-b border-slate-100"
        style={{ backgroundImage: "url('/img/bg-detail-kelas.png')" }}
      >
        <div className="absolute inset-0 bg-black opacity-[0.03] pointer-events-none" />

        {/* Back */}
        <Link
          href="/kursus"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors mb-5"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </Link>

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* MOBILE layout: thumbnail full-width banner → meta → CTA */}
          {/* DESKTOP layout: thumbnail | meta | CTA side by side */}

          {/* Thumbnail — centered card on mobile, fixed box on desktop */}
          <div className="flex justify-center mb-6 lg:hidden">
            <div className="w-[90%] max-w-[360px] h-64 rounded-2xl overflow-hidden">
              {detailKursus.image ? (
                <Image
                  src={detailKursus.image}
                  alt={detailKursus.title}
                  width={600}
                  height={192}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #6B21A8, #4F46E5, #2563EB)" }}
                >
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Meta row (mobile: stacked center, desktop: grid) */}
          <div className="flex flex-col items-center text-center gap-4 lg:grid lg:grid-cols-[200px_1fr_auto] lg:items-start lg:text-left lg:gap-9">

            {/* Thumbnail desktop only */}
            <div className="hidden lg:block w-[200px] h-[140px] rounded-2xl overflow-hidden flex-shrink-0">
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
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
              )}
            </div>

            {/* Meta */}
            <div className="w-full">
              {/* Badges row */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-3">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5B6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  </svg>
                  {detailKursus.student_count} Mahasiswa
                </span>
                <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFC93C">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {detailKursus.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-green-50 text-green-600 border border-green-100">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  </svg>
                  {detailKursus.level}
                </span>
              </div>

              {/* Title */}
              <h1 className="font-bold text-2xl md:text-3xl text-slate-900 leading-tight tracking-tight mb-3">
                {detailKursus.title}
              </h1>

              {/* Tools */}
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {toolsArray(detailKursus.tools)}
              </div>
            </div>

            {/* CTA */}
            <div className="w-full sm:w-auto lg:min-w-[180px] lg:pt-10">
              {isLogin ? (
                <button
                  onClick={() => {
                    if (firstItem) {
                      router.push(`/kursus/${idKursus}/${firstItem.routeType}/${firstItem.id}`);
                    } else {
                      router.push(`/kursus/${idKursus}/sub-section/1`);
                    }
                  }}
                  className="flex items-center justify-center gap-2 bg-primary1 text-white font-semibold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-primary1/30 hover:-translate-y-0.5 hover:shadow-xl transition-all w-full cursor-pointer"
                >
                  Lanjutkan Belajar →
                </button>
              ) : (
                <Link
                  href="/masuk"
                  className="flex items-center justify-center gap-2 bg-primary1 text-white font-semibold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-primary1/30 hover:-translate-y-0.5 hover:shadow-xl transition-all"
                >
                  Belajar Sekarang
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── KEUNTUNGAN ── */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-12 md:py-14">
          <h2 className="font-bold text-xl text-slate-900 mb-7">
            Keuntungan yang akan Anda dapatkan
          </h2>
          <div
            ref={keuntunganRef}
            className="flex flex-nowrap gap-4 overflow-x-auto pb-2 scroll-smooth no-scrollbar min-w-0 cursor-grab active:cursor-grabbing"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {keuntunganCards.map((k, index) => (
              <div
                key={index}
                className="flex-none w-[240px] md:w-[280px] p-5 md:p-6 rounded-2xl border border-sky-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                style={{ scrollSnapAlign: "start" }}
              >
                <div className="w-11 h-11 bg-sky-50 rounded-xl flex items-center justify-center mb-4">
                  {k.icon}
                </div>
                <h4 className="font-bold text-sm text-slate-900 mb-1.5">{k.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{k.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONI ── */}
      {detailKursus.testimonials && detailKursus.testimonials.length > 0 && (
        <section
          className="relative px-4 md:px-8 lg:px-16 py-16 md:py-20 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #3B82F6 100%)" }}
        >
          <div
            className="absolute rounded-full pointer-events-none"
            style={{ width: 500, height: 500, background: "radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)", top: -200, right: -100 }}
          />

          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="text-center mb-10 md:mb-12">
              <div className="inline-flex items-center gap-2 text-white/70 font-semibold text-sm mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
                Dari Mahasiswa Kami
              </div>
              <h2 className="font-bold text-2xl md:text-3xl text-white tracking-tight mb-2">
                Testimoni Mahasiswa
              </h2>
              <p className="text-white/65 text-sm">
                Dengarkan langsung pengalaman belajar mereka bersama Bengkel Koding.
              </p>
            </div>

            <div
              className="flex gap-4 md:gap-5 overflow-x-auto pb-3 no-scrollbar cursor-grab active:cursor-grabbing"
              style={{ WebkitOverflowScrolling: "touch", scrollSnapType: "x mandatory" }}
            >
              {detailKursus.testimonials.map((t, index) => (
                <div
                  key={index}
                  className="flex-none w-[300px] md:w-[360px] rounded-2xl p-5 md:p-7 flex flex-col gap-4 transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    scrollSnapAlign: "start",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/30 flex items-center justify-center font-bold text-white/60 text-sm"
                      style={{ background: "rgba(255,255,255,0.15)" }}
                    >
                      {t.image ? (
                        <Image src={t.image} alt={t.name} width={44} height={44} className="w-full h-full object-cover" />
                      ) : (
                        t.name?.charAt(0) || "?"
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-white truncate">{t.name}</div>
                      <div className="text-xs text-white/55">{t.nim}</div>
                    </div>
                    <div className="flex gap-0.5 flex-shrink-0">{renderStars(t.rating)}</div>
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
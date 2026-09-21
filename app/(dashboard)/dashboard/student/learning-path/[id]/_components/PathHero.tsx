"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import { enrollPath } from "@/app/api/student/path";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect, ReactNode } from "react";
import Modal from "@/app/component/general/Modal";
import { useClassroom } from "@/app/component/dashboard/student/ClassroomContext";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

interface PathHeroProps {
  detail: DetailPathResponse | null;
  pivotCourses: PivotCourseResponse[] | null;
  idPath: number;
  onEnrollSuccess?: () => void;
  children?: ReactNode;
}

const UserIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const BookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const FileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const LevelIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 3v18h18" />
    <path d="M7 16l4-8 4 4 5-9" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const AwardIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="9" r="6" />
    <path d="m8.21 13.89-1.21 7.11L12 17.77l5 3.23-1.21-7.12" />
  </svg>
);

const MailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-gray-500 flex-shrink-0"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const PathHero = ({ detail, pivotCourses, idPath, onEnrollSuccess, children }: PathHeroProps) => {
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [activeSection, setActiveSection] = useState<"section-tentang" | "section-kursus">("section-tentang");
  const router = useRouter();
  const { refresh: refreshClassrooms } = useClassroom();

  useEffect(() => {
    const sectionIds = ["section-tentang", "section-kursus"] as const;

    const handleScroll = () => {
      // Sudah mentok scroll ke bawah — section terakhir (pendek) belum tentu
      // top-nya lewat threshold, jadi langsung anggap section terakhir aktif.
      const scrolledToBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (scrolledToBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      const threshold = 200; // kira-kira tinggi nav + sticky bar
      let current: "section-tentang" | "section-kursus" = "section-tentang";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const firstPivot = pivotCourses?.[0];
  const courseCount = pivotCourses?.length ?? 0;
  const totalArticles = (pivotCourses ?? []).reduce(
    (sum, p) => sum + (p.course?.total_article ?? 0),
    0
  );
  const levels = Array.from(
    new Set((pivotCourses ?? []).map((p) => p.course?.level).filter(Boolean))
  );

  // Heuristic fallback: detect mixed path when enrollment_path_status not present
  const hasFreePivot = pivotCourses?.some((p) => p.is_free_eligible === true) ?? false;
  const hasNonFreePivot = pivotCourses?.some((p) => p.is_free_eligible === false) ?? false;
  const isMixedPath =
    detail?.enrollment_path_status === "available_mixed" ||
    (pivotCourses && pivotCourses.length > 1 && hasFreePivot && hasNonFreePivot);

  type ActionItem = {
    text: string;
    href?: string;
    onClick?: () => void;
    disabled?: boolean;
    variant: "primary" | "secondary";
  };

  // Action button logic (V3-native: uses is_enrolled + is_free_eligible, not type_path)
  const getActions = (): ActionItem[] | null => {
    if (!detail) return null;

    // Priority 1: Already enrolled
    if (detail.is_enrolled === true || firstPivot?.is_enrolled_by_path) {
      const firstCourse = firstPivot?.course;
      if (!firstCourse) {
        return [
          {
            text: "Kelas belum tersedia",
            disabled: true,
            variant: "primary",
          },
        ];
      }
      const href = firstCourse?.last_article_id
        ? `/kursus/${firstCourse.id}/sub-section/${firstCourse.last_article_id}`
        : `/kursus/${firstCourse.id}`;
      return [{ text: "Lanjutkan Belajar", href, variant: "primary" }];
    }

    // Priority 2: Mixed path → 2 buttons (Daftar Gratis primer + Daftar Premium sekunder)
    if (isMixedPath) {
      return [
        {
          text: isEnrolling ? "Memproses..." : "Daftar Gratis",
          onClick: handleEnroll,
          disabled: isEnrolling,
          variant: "primary",
        },
        {
          text: "Daftar Premium",
          onClick: () => setShowPremiumModal(true),
          disabled: false,
          variant: "secondary",
        },
      ];
    }

    // Priority 3: Free class eligible (single button)
    if (firstPivot?.is_free_eligible === true) {
      return [
        {
          text: isEnrolling ? "Memproses..." : "Daftar Gratis",
          onClick: handleEnroll,
          disabled: isEnrolling,
          variant: "primary",
        },
      ];
    }

    // Priority 4: Default - Daftar Premium (single button, jadi primary style)
    return [
      {
        text: "Daftar Premium",
        onClick: () => setShowPremiumModal(true),
        disabled: false,
        variant: "primary",
      },
    ];
  };

  const handleEnroll = async () => {
    if (isEnrolling) return;
    setIsEnrolling(true);
    try {
      const response = await enrollPath(idPath);
      const classroomName = response?.data?.classroom?.name ?? detail?.name;
      const classroomId = response?.data?.classroom?.id;
      toast.success(getApiSuccessMessage(response, `Berhasil enroll di ${classroomName ?? "kelas"}!`));
      await refreshClassrooms();
      if (onEnrollSuccess) onEnrollSuccess();
      if (classroomId) {
        router.push(`/dashboard/student/classroom/${classroomId}`);
      }
    } catch (e: any) {
      if (e?.status === 409) {
        toast.info(getApiErrorMessage(e, "Anda sudah terdaftar di path ini."));
        if (onEnrollSuccess) onEnrollSuccess();
      } else if (e?.status === 422) {
        toast.error(getApiErrorMessage(e, "Tidak ada kelas gratis. Hubungi admin."));
      } else if (e?.status === 401) {
        toast.error(getApiErrorMessage(e, "Sesi habis. Silakan login ulang."));
      } else {
        toast.error(getApiErrorMessage(e, "Gagal enroll. Coba lagi."));
      }
    } finally {
      setIsEnrolling(false);
    }
  };

  const action = getActions();
  const hasBg = !!detail?.background_image;
  const categories = (detail?.category ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div className="w-full">
      {/* Hero — light brand background, layout ala Coursera */}
      <div className="relative w-full overflow-hidden rounded-t-xl border border-b-0 border-black/5 pb-16 md:pb-20">
        {hasBg ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${detail!.background_image})` }}
            />
            <div className="absolute inset-0 bg-white/75" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#EAF1FE] via-[#F3F6FD] to-white" />
        )}

        {/* Elemen dekoratif geometris — kanan */}
        <div className="hidden md:block absolute -right-16 top-1/2 -translate-y-1/2 w-[420px] h-[420px] pointer-events-none">
          <div className="absolute inset-0 rounded-full border-[40px] border-[#1E3A8A]/10" />
          <div className="absolute right-24 top-8 w-36 h-36 rounded-full bg-[#1E3A8A]/10" />
          <div className="absolute right-2 bottom-10 w-20 h-20 rounded-full border-[16px] border-[#1E3A8A]/10" />
        </div>

        {/* Thumbnail — di atas elemen dekoratif */}
        {detail?.image && (
          <div className="hidden md:block absolute top-1/2 -translate-y-1/2 right-16 w-[260px] h-[180px] rounded-lg overflow-hidden bg-white shadow-lg border border-black/5 z-[1]">
            <img
              src={detail.image}
              alt={detail.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="relative p-6 md:p-10 md:pb-6 max-w-3xl">
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#1E3A8A]/70 mb-4">
              {categories.map((cat, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-[#1E3A8A]/30">›</span>}
                  {cat}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl md:text-5xl font-extrabold leading-[1.1] text-[#12203F] mb-4">
            {detail?.name ?? "Loading..."}
          </h1>
          <p className="text-base text-[#3C4A63] leading-relaxed line-clamp-3 mb-4">
            {detail?.short_description ?? detail?.description}
          </p>

          {detail?.author && (
            <p className="flex items-center gap-1.5 text-sm text-[#3C4A63] mb-6">
              <UserIcon />
              Instructor: <span className="font-semibold text-[#12203F] underline decoration-[#1E3A8A]/30">{detail.author}</span>
            </p>
          )}

          {/* Action Buttons */}
          {action && action.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto mb-6">
              {action.map((btn, idx) => {
                const baseClass =
                  "inline-flex flex-col items-center justify-center gap-0.5 px-7 py-3 rounded-md text-base transition-all w-full sm:w-auto min-w-[200px]";
                const variantClass =
                  btn.variant === "primary"
                    ? "bg-[#1E3A8A] text-white hover:bg-[#16306f] font-semibold shadow-md"
                    : "bg-white text-[#1E3A8A] border border-[#1E3A8A]/30 hover:bg-[#F0F5FE] font-medium shadow-sm";
                const disabledClass = btn.disabled
                  ? "opacity-60 cursor-not-allowed"
                  : "";
                const className = `${baseClass} ${variantClass} ${disabledClass}`;

                const content = (
                  <span className="flex items-center gap-1.5">
                    {btn.text}
                    {!btn.disabled && <ArrowRightIcon />}
                  </span>
                );

                return btn.href ? (
                  <Link
                    key={idx}
                    href={btn.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={className}
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    key={idx}
                    onClick={btn.onClick}
                    disabled={btn.disabled}
                    className={className}
                  >
                    {content}
                  </button>
                );
              })}
            </div>
          )}

          {detail?.is_enrolled && (
            <div className="flex flex-col gap-2 max-w-sm">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-[#1E3A8A]/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1E3A8A]"
                    style={{
                      width: `${Math.min(100, Math.max(0, detail.progress_percentage))}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-[#3C4A63] shrink-0">
                  {detail.progress_percentage}%
                </span>
              </div>
              {detail.certificate && (
                <a
                  href={detail.certificate.certificate_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-[#1E3A8A] hover:underline w-fit font-medium"
                >
                  <AwardIcon />
                  Lihat Sertifikat
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Info row — floating card, tumpang tindih ke bawah hero */}
      <div className="relative px-6 md:px-10 -mt-10 md:-mt-12 mb-2">
        <div className="bg-white border border-black/5 rounded-xl shadow-lg px-6 py-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#3C4A63]">
            <span className="flex items-center gap-2">
              <span className="text-[#1E3A8A]"><BookIcon /></span>
              <span>
                <span className="font-semibold text-[#12203F]">{courseCount}</span> Kursus
              </span>
            </span>
            {levels.length > 0 && (
              <span className="flex items-center gap-2">
                <span className="text-[#1E3A8A]"><LevelIcon /></span>
                <span className="font-semibold text-[#12203F]">{levels.join(" / ")}</span>
              </span>
            )}
            {totalArticles > 0 && (
              <span className="flex items-center gap-2">
                <span className="text-[#1E3A8A]"><FileIcon /></span>
                <span>
                  <span className="font-semibold text-[#12203F]">{totalArticles}</span> Artikel
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sticky condensed header — muncul menempel di atas begitu hero besar discroll lewat.
          Ditaruh sebagai sibling dari section konten (children) di bawah, bukan dikubur di
          dalam wrapper pendek, supaya posisi sticky tetap "hidup" sepanjang halaman discroll. */}
      <div className="sticky top-16 z-20 bg-white border border-t-0 border-black/5 rounded-b-xl shadow-sm">
        <div className="flex bg-white">
          <button
            onClick={() => document.getElementById("section-tentang")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
              activeSection === "section-tentang"
                ? "text-blue-700 border-blue-700"
                : "text-gray-500 border-transparent hover:text-gray-800 hover:border-gray-300"
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            Tentang
          </button>
          <button
            onClick={() => document.getElementById("section-kursus")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
              activeSection === "section-kursus"
                ? "text-blue-700 border-blue-700"
                : "text-gray-500 border-transparent hover:text-gray-800 hover:border-gray-300"
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            Kursus
          </button>
        </div>
      </div>

      {/* Konten section (deskripsi, list kursus) — sibling dari sticky bar di atas,
          supaya sticky bar tetap menempel selama section-section ini discroll. */}
      <div className="flex flex-col gap-5 pt-5">{children}</div>

      <ToastContainer position="top-right" autoClose={3000} />

      <Modal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        title="Daftar Premium"
      >
        <div className="pt-4 space-y-4">
          <p className="text-sm text-gray-600 leading-relaxed">
            Kelas yang tersedia pada path ini adalah premium. Untuk mendaftar, silakan hubungi admin
            melalui email berikut.
          </p>

          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <MailIcon />
            <a
              href="mailto:bengkelkodingdev@gmail.com"
              className="text-sm font-medium text-blue-700 hover:underline flex-1 truncate"
            >
              bengkelkodingdev@gmail.com
            </a>
            <button
              onClick={() =>
                navigator.clipboard.writeText("bengkelkodingdev@gmail.com")
              }
              className="text-xs font-medium px-2.5 py-1 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Salin
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowPremiumModal(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Tutup
            </button>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=bengkelkodingdev@gmail.com&su=${encodeURIComponent(
                `Daftar Learning Path: ${detail?.name ?? ""}`
              )}&body=${encodeURIComponent(
                `Halo Admin Bengkel Koding,\n\nSaya ingin mendaftar Learning Path berikut:\nLearning Path: ${detail?.name ?? ""}\n\nBerikut data saya:\nNama: \nNIM: \nEmail: \nNo. HP: \n\nTerima kasih.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#16306f] transition-colors"
            >
              Buka Email
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PathHero;

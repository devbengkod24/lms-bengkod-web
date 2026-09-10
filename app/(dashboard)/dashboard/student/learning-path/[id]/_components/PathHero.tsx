"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import { enrollPath } from "@/app/api/student/path";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, ReactNode } from "react";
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
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const BookIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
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
  const [imgError, setImgError] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const router = useRouter();
  const { refresh: refreshClassrooms } = useClassroom();

  const firstPivot = pivotCourses?.[0];
  const courseCount = pivotCourses?.length ?? 0;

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
  const hasBg = !!detail?.background_image && !imgError;
  const showImage = !!detail?.image && !imgError;

  return (
    <div className="relative w-full overflow-hidden rounded-xl shadow-sm border border-black/5">
      {/* Background image */}
      {hasBg && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${detail!.background_image})` }}
        />
      )}
      {/* Fallback gradient navy */}
      {!hasBg && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A8A] via-[#243560] to-[#1a2744]" />
      )}
      {/* Dark overlay for text readability */}
      {/* <div className="absolute inset-0 bg-gradient-to-r from-[#0a1530]/85 via-[#0a1530]/70 to-[#0a1530]/50" /> */}

      {/* Content */}
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center p-6 md:p-7">
        {/* Cover thumbnail */}
        <div className="w-full md:w-40 md:h-32 h-40 rounded-lg overflow-hidden bg-white/10 flex-shrink-0 flex items-center justify-center">
          {showImage ? (
            <img
              src={detail!.image}
              alt={detail!.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-white/40">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
            </svg>
          )}
        </div>

        {/* Title + desc + meta */}
        <div className="flex-1 min-w-0 text-white">
          <h1 className="text-xl md:text-2xl font-semibold leading-tight mb-1.5">
            {detail?.name ?? "Loading..."}
          </h1>
          <p className="text-sm text-white/70 leading-relaxed line-clamp-2 mb-3">
            {detail?.short_description ?? detail?.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/65 mb-3">
            {detail?.author && (
              <span className="flex items-center gap-1.5">
                <UserIcon />
                {detail.author}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <BookIcon />
              {courseCount} Kursus
            </span>
          </div>

          {detail?.category && (
            <div className="flex flex-wrap gap-1.5">
              {detail.category
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean)
                .map((cat, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-white/90"
                  >
                    {cat}
                  </span>
                ))}
            </div>
          )}
        </div>

        {/* Action Buttons: stack vertikal di mobile, sejajar mulai sm+ */}
        {action && action.length > 0 && (
          <div className="flex-shrink-0 self-stretch md:self-auto flex flex-col sm:flex-row md:flex-col gap-2 w-full md:w-auto">
            {action.map((btn, idx) => {
              const baseClass =
                "inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-sm transition-all w-full sm:flex-1 md:w-full md:flex-none min-w-[160px]";
              const variantClass =
                btn.variant === "primary"
                  ? "bg-white text-[#1E3A8A] hover:bg-white/90 font-semibold shadow-md"
                  : "bg-white/20 backdrop-blur-md text-white border border-white/30 hover:bg-white/30 hover:border-white/50 font-medium shadow-sm";
              const disabledClass = btn.disabled
                ? "opacity-60 cursor-not-allowed"
                : "";
              const className = `${baseClass} ${variantClass} ${disabledClass}`;

              const content = (
                <>
                  {btn.text}
                  {!btn.disabled && <ArrowRightIcon />}
                </>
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
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="relative z-10">{children}</div>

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

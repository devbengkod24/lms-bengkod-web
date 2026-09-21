"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { LearningPathResponse } from "@/app/interface/dashboard/student/LearningPath";

const FallbackIcon = ({ index }: { index: number }) => {
  const icons = [
    <svg
      key="chart"
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M7 16l4-8 4 4 5-9" />
    </svg>,
    <svg
      key="code"
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 6" />
    </svg>,
    <svg
      key="eye"
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>,
    <svg
      key="device"
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>,
  ];
  return icons[index % icons.length];
};

const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const GlobeIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const LockIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const BookOpenIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

const CrownIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="white"
  >
    <path d="M3 18h18v2H3v-2zm0-2l3.5-9L10 11l2-5 2 5 3.5-4L21 16H3z" />
  </svg>
);

const CrownHalfIcon = ({ gradientId }: { gradientId: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
  >
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="50%" stopColor="white" />
        <stop offset="50%" stopColor="white" stopOpacity="0.35" />
      </linearGradient>
    </defs>
    <path
      d="M3 18h18v2H3v-2zm0-2l3.5-9L10 11l2-5 2 5 3.5-4L21 16H3z"
      fill={`url(#${gradientId})`}
    />
  </svg>
);

const AwardIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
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

interface LearningPathCardProps {
  path: LearningPathResponse;
  index?: number;
}

type EnrollmentBadge = {
  icon: React.ReactNode;
  bgClass: string;
};

const getEnrollmentBadge = (
  path: LearningPathResponse,
  crownHalfGradientId: string
): EnrollmentBadge | null => {
  if (path.is_enrolled || path.enrollment_path_status === "enrolled") {
    return {
      icon: <BookOpenIcon />,
      bgClass: "bg-green-500",
    };
  }
  switch (path.enrollment_path_status) {
    case "available_free":
      return {
        icon: <GlobeIcon />,
        bgClass: "bg-blue-500",
      };
  case "available_mixed":
    return {
      icon: <CrownIcon />,
      bgClass: "bg-[linear-gradient(to_right,#eab308_50%,#6b7280_50%)]",
    };
    case "available_premium":
      return {
        icon: <CrownIcon />,
        bgClass: "bg-[#eab308]",
      };
    case "not_eligible":
      return {
        icon: <LockIcon />,
        bgClass: "bg-gray-500",
      };
    default:
      return null;
  }
};

const LearningPathCard = ({ path, index = 0 }: LearningPathCardProps) => {
  const [imgError, setImgError] = useState(false);
  const showFallback = !path.image || imgError;
  const author = path.author ?? "—";
  const isDisabled = path.enrollment_path_status === "not_eligible";
  const hasCertificate = path.certificate !== null;
  const crownHalfGradientId = `${useId()}-crown-half`;
  const badge = getEnrollmentBadge(path, crownHalfGradientId);

  const containerClass = `group block rounded-2xl overflow-hidden shadow-md bg-white flex-col text-inherit no-underline relative ${
    isDisabled
      ? "opacity-60 grayscale cursor-not-allowed"
      : "transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
  }`;

  const thumbnail = (
    <>
      {showFallback ? (
        <div className="w-full h-[136px] bg-gradient-to-br from-[#1E3A8A] via-[#3554FE] to-[#69B8FC] flex items-center justify-center text-white/55">
          <FallbackIcon index={index} />
        </div>
      ) : (
        <img
          src={path.image}
          alt={path.name}
          onError={() => setImgError(true)}
          className="w-full h-[136px] object-cover block"
        />
      )}
      {badge && !hasCertificate && (
        <div
          className={`absolute top-0 right-0 z-10 w-9 h-9 rounded-bl-lg flex items-center justify-center shadow-md text-white ${badge.bgClass}`}
        >
          {badge.icon}
        </div>
      )}
    </>
  );

  const body = (
    <div className="p-[14px] flex flex-col gap-1 flex-1">
      <p className="text-sm font-medium text-neutral1 leading-[1.35] line-clamp-2 m-0">
        {path.name}
      </p>
      <p className="text-xs text-neutral3 leading-[1.5] line-clamp-2 mt-0.5 m-0">
        {path.short_description}
      </p>

      {path.is_enrolled && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-neutral5 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue1"
              style={{ width: `${Math.min(100, Math.max(0, path.progress_percentage))}%` }}
            />
          </div>
          <span className="text-[11px] text-neutral3 shrink-0">
            {path.progress_percentage}%
          </span>
        </div>
      )}

      {hasCertificate ? (
        <a
          href={path.certificate!.certificate_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 pointer-events-auto mt-2 flex items-center gap-1.5 text-[11px] text-blue-600 hover:underline w-fit"
        >
          <AwardIcon />
          <span>Lihat Sertifikat</span>
        </a>
      ) : (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-neutral3">
          <UserIcon />
          <span className="truncate">{author}</span>
        </div>
      )}
    </div>
  );

  if (isDisabled) {
    return (
      <div className={containerClass} aria-disabled>
        {thumbnail}
        {body}
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <Link
        href={`/dashboard/student/learning-path/${path.id}`}
        className="absolute inset-0 z-0"
        aria-label={path.name}
      />
      <div className="relative z-10 pointer-events-none flex flex-col flex-1">
        {thumbnail}
        {body}
      </div>
    </div>
  );
};

export default LearningPathCard;

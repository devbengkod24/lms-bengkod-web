"use client";
import { useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { CourseDetails } from "@/app/interface/LearningPath";

interface PathCourseItemProps {
  course: CourseDetails;
  index: number;
  pathId: number;
  isDisabled?: boolean;
}

const CircularProgress = ({ progress }: { progress: number }) => {
  const size = 72;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const trackColor = "#E5E7EB";
  const fillColor =
    progress === 100 ? "#16A34A" : progress === 0 ? "#D1D5DB" : "#1D4ED8";
  const textColor =
    progress === 100
      ? "text-green-600"
      : progress === 0
        ? "text-gray-400"
        : "text-blue-700";

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(-90deg)" }}
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Fill */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={fillColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
      </svg>
      {/* Label di tengah */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-[15px] font-bold leading-none ${textColor}`}>
          {progress}%
        </span>
      </div>
    </div>
  );
};

const PathCourseItem = ({
  course,
  index,
  pathId,
  isDisabled = false,
}: PathCourseItemProps) => {
  const [imgError, setImgError] = useState(false);
  const showImage = !!course.image && !imgError;

  const tools = course.tools
    ? course.tools.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3)
    : [];

  const href = isDisabled
    ? "#"
    : `/kursus/${course.id}/sub-section/${course.last_article_id ?? 1}?path_id=${pathId}`;
  const progress = course.course_progress ?? 0;

  const handleCourseClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }
    e.preventDefault();

    try {
      const response = await getStudentClassroomsV2();
      const categories = (response?.data ?? []) as any[];

      for (const cat of categories) {
        const rooms = Array.isArray(cat?.classrooms) ? cat.classrooms : [];
        const match = rooms.find((c: any) => c?.path_id === pathId);
        if (match?.id) {
          Cookies.set("current_classroom_id", String(match.id), { path: "/" });
          break;
        }
      }
    } catch (err) {
      
    }

    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <Link
      href={href}
      onClick={handleCourseClick}
      target={isDisabled ? "_self" : "_blank"}
      rel="noopener noreferrer"
      aria-disabled={isDisabled}
      className={
        isDisabled
          ? "flex items-center gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50/80 opacity-70 cursor-not-allowed select-none no-underline text-inherit pointer-events-auto"
          : "flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all bg-white no-underline text-inherit"
      }
    >
      {/* Nomor urut */}
      <span className="text-xl font-bold text-gray-300 w-6 flex-shrink-0 text-center">
        {index + 1}
      </span>

      {/* Thumbnail */}
      <div className="w-16 h-14 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
        {showImage ? (
          <img
            src={course.image}
            alt={course.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1E3A8A] to-[#69B8FC] flex items-center justify-center text-white text-lg font-semibold">
            {course.title.charAt(0)}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm text-gray-900 truncate mb-1.5">
          {course.title}
        </h4>
        {tools.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1.5">
            {tools.map((tool, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 bg-blue-50 border border-blue-100 rounded-full text-blue-700 font-medium"
              >
                {tool}
              </span>
            ))}
          </div>
        )}
        {course.total_article > 0 && (
          <p className="text-[11px] text-gray-400 flex items-center gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            {course.total_article} artikel
          </p>
        )}
      </div>

      {/* Circular Progress or Lock Icon when disabled */}
      {isDisabled ? (
        <div className="w-[72px] h-[72px] flex-shrink-0 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 border border-gray-200">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
      ) : (
        <CircularProgress progress={progress} />
      )}
    </Link>
  );
};

export default PathCourseItem;
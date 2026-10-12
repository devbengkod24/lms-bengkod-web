import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PathResponse } from "@/app/interface/LearningPath";
import { getDetailLearningPaths } from "@/app/api/learning-path/API-LearningPath";
import { loggedIn } from "@/app/api/checkAccessToken";
// @ts-ignore
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import SkeletonLearningPath from "@/features/shared/skeletons/SkeletonLearningPath";
import Button from "@/features/shared/components/Button";
import { enrollPath } from "@/app/api/student/path";
import Cookies from "js-cookie";

const getRedirectForRole = (
  role: string | undefined,
  pathId: number
): string | null => {
  switch (role) {
    case "student":
      return `/dashboard/student/learning-path/${pathId}`;

    case "admin":
    case "superadmin":
      return `/dashboard/admin/learning-path/${pathId}`;

    default:
      return null;
  }
};

const levelConfig: Record<string, { color: string; bg: string; icon: JSX.Element }> = {
  Pemula: {
    color: "text-green-600",
    bg: "bg-green-50 border-green-100",
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      </svg>
    ),
  },
  Menengah: {
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-100",
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  Lanjutan: {
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-100",
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= rating ? "#FFC93C" : "#E5E7EB"}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
      <span className="ml-1 text-sm text-slate-400">{rating}</span>
    </span>
  );
}

const LearningPathContent = ({ selectedMenu }: { selectedMenu: number }) => {
  const [dataPath, setDataPath] = useState<PathResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const login = loggedIn();
  const router = useRouter();

  const handleEnrollLearningPath = async () => {
    if (!login) {
      router.push("/masuk");
      return;
    }

    const role = Cookies.get("user_role");
    const redirectPath = getRedirectForRole(role, selectedMenu);

    if (redirectPath) {
      router.push(redirectPath);
      return;
    }

    toast.error("Role Anda tidak memiliki akses ke halaman ini.");
  };

  useEffect(() => {
    const fetchPathData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getDetailLearningPaths(selectedMenu);
        setDataPath(response);
      } catch (err) {
        setError("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    if (selectedMenu) fetchPathData();
  }, [selectedMenu]);

  if (loading) return <SkeletonLearningPath />;
  if (error) return <p>{error}</p>;
  if (!dataPath) return null;

  return (
    <>
      {/* Header */}
      <div className="w-full max-w-4xl mx-auto text-center px-4 my-10 lg:my-14">
        {(dataPath.data.path.path_category?.name || dataPath.data.path.category) && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            {dataPath.data.path.path_category?.name || dataPath.data.path.category}
          </div>
        )}
        <h1 className="font-semibold text-3xl lg:text-4xl tracking-tight mb-4 bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
          {dataPath.data.path.name}
        </h1>
        <p className="text-slate-500 text-sm lg:text-base leading-relaxed max-w-2xl mx-auto mb-8">
          {dataPath.data.path.short_description}
        </p>
        <Button text="Daftar" onClick={handleEnrollLearningPath} />
      </div>

      {/* Roadmap — mobile: vertikal, desktop: zigzag */}
      <section className="w-full mx-auto px-4 lg:px-6 pb-20">
        {dataPath.data.roadmap.map((item, index) => {
          const course = item.course;
          const level = levelConfig[course.level] ?? levelConfig["Pemula"];
          const isLast = index === dataPath.data.roadmap.length - 1;
          const isEven = index % 2 === 0;

          const Card = (
            <div className="bg-white border border-slate-100 rounded-2xl p-5 lg:p-6 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-200 w-full">
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${level.color} ${level.bg}`}>
                  {level.icon}
                  {course.level}
                </span>
                <StarRating rating={course.rating} />
              </div>
              <p className="font-medium text-slate-900 text-sm lg:text-base leading-snug mb-3">
                {course.title}
              </p>
              <div className="flex items-center gap-5">
                <span className="flex items-center gap-1.5 text-xs lg:text-sm text-slate-400">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
                  </svg>
                  {course.module_count} Modul
                </span>
                <span className="flex items-center gap-1.5 text-xs lg:text-sm text-slate-400">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  {course.student_count} Siswa
                </span>
              </div>
            </div>
          );

          const StepLabel = (
            <div className="mt-3 mb-1 lg:mb-0 lg:mt-0">
              <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-1">
                {item.title}
              </p>
              <p className="text-sm text-slate-500 leading-relaxed text-justify">
                {item.description}
              </p>
            </div>
          );

          return (
            <div key={index}>
              {/* Mobile layout: vertikal */}
              <div className="flex gap-4 lg:hidden">
                {/* Connector kiri */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-px flex-none h-4" style={{ background: index === 0 ? "transparent" : "#BFDBFE" }} />
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #1d4ed8, #0e7490)" }}
                  >
                    {index + 1}
                  </div>
                  <div className="w-px flex-1 mt-1" style={{ background: isLast ? "transparent" : "#BFDBFE" }} />
                </div>
                {/* Konten */}
                <div className={`flex-1 ${isLast ? "pb-0" : "pb-4"}`}>
                  {StepLabel}
                  <div className="mt-2">{Card}</div>
                </div>
              </div>

              {/* Desktop layout: zigzag */}
              <div className="hidden lg:grid grid-cols-[1fr_56px_1fr]">
                <div className="py-3 pr-6 flex items-center">
                  {isEven ? Card : (
                    <div className="text-right pr-2">
                      <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-2">{item.title}</p>
                      <p className="text-base text-slate-500 leading-relaxed text-justify">{item.description}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-px flex-1" style={{ background: index === 0 ? "transparent" : "#BFDBFE" }} />
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #1d4ed8, #0e7490)" }}
                  >
                    {index + 1}
                  </div>
                  <div className="w-px flex-1" style={{ background: isLast ? "transparent" : "#BFDBFE" }} />
                </div>
                <div className="py-3 pl-6 flex items-center">
                  {isEven ? (
                    <div className="text-left pl-2">
                      <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-2">{item.title}</p>
                      <p className="text-base text-slate-500 leading-relaxed text-justify">{item.description}</p>
                    </div>
                  ) : Card}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <ToastContainer />
    </>
  );
};

export default LearningPathContent;
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getAllPivotCoursesPathTaken } from "@/app/api/student/path";
import { getCourseSections } from "@/app/api/kursus";

interface Course {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  article_count: number;
  progress: number;
  is_completed: boolean;
}

interface LearningPathAccordionData {
  id: number;
  name: string;
  description: string;
  type_path: string;
  image: string;
  learning_status: string;
}

interface LearningPathAccordionProps {
  allPathData: LearningPathAccordionData[];
}

interface CourseMapItem {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  article_count: number;
  progress: number;
  is_completed: boolean;
  first_article_id: number;
}

const LearningPathAccordion = ({ allPathData }: LearningPathAccordionProps) => {
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());
  const [coursesCache, setCoursesCache] = useState<Record<number, CourseMapItem[]>>({});
  const [loadingCourses, setLoadingCourses] = useState<Set<number>>(new Set());
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<Record<number, number>>({});

  const getFirstSubSectionId = async (courseId: number): Promise<number | null> => {
    try {
      const response = await getCourseSections(courseId);
      const sections = response.sections || [];
      for (const section of sections) {
        if (section.sub_sections?.length > 0) {
          return section.sub_sections[0].id;
        }
      }
      return null;
    } catch (error) {
      console.error("Failed to get first sub-section", courseId, error);
      return null;
    }
  };

  const fetchCoursesForPath = async (pathId: number) => {
    if (coursesCache[pathId]) return;

    setLoadingCourses((prev) => new Set(prev).add(pathId));
    try {
      const response = await getAllPivotCoursesPathTaken(pathId);
      const coursesData = response.data.map((item: any) => ({
        id: item.course.id,
        title: item.course.title,
        description: item.course.brief_description || "",
        image: item.course.image || "",
        tags: item.course.tools ? item.course.tools.split(", ").slice(0, 3) : [],
        article_count: item.course.total_article || 0,
        progress: item.course.course_progress || 0,
        is_completed: item.course.course_progress === 100,
        first_article_id: item.course.first_article_id || 1,
      }));

      // Fetch first sub-section IDs for each course FIRST
      const newPreviewIds: Record<number, number> = {};
      for (const course of coursesData) {
        const subSectionId = await getFirstSubSectionId(course.id);
        if (subSectionId) {
          newPreviewIds[course.id] = subSectionId;
        }
      }

      // Then set BOTH states together
      setCoursesCache((prev) => ({ ...prev, [pathId]: coursesData }));
      setPreviewSubSectionIds((prev) => ({ ...prev, ...newPreviewIds }));
    } catch (error) {
      console.error("Failed to fetch courses for path", pathId, error);
    } finally {
      setLoadingCourses((prev) => {
        const next = new Set(prev);
        next.delete(pathId);
        return next;
      });
    }
  };

  const toggleAccordion = async (id: number) => {
    const newOpenIds = new Set(openIds);
    if (newOpenIds.has(id)) {
      newOpenIds.delete(id);
    } else {
      newOpenIds.add(id);
      await fetchCoursesForPath(id);
    }
    setOpenIds(newOpenIds);
  };

  const getProgressStyles = (status: string) => {
    if (status === "selesai") {
      return "bg-green2 text-white";
    } else if (status === "belum dipelajari") {
      return "bg-white/20 text-white border border-white/40";
    } else {
      return "bg-blue2/90 text-white";
    }
  };

  const getProgressText = (status: string) => {
    if (status === "selesai") return "Selesai";
    if (status === "belum dipelajari") return "Belum Dimulai";
    return "Dipelajari";
  };

  const getProgressBarColor = (progress: number) => {
    if (progress === 100) return "bg-green2";
    return "bg-blue2";
  };

  const getProgressTextColor = (progress: number) => {
    if (progress === 100) return "text-green2";
    return "text-neutral3";
  };

  if (allPathData.length === 0) {
    return (
      <div className="text-center text-neutral3 py-8">
        Tidak ada learning path yang tersedia.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {allPathData.map((pathData) => {
        const isOpen = openIds.has(pathData.id);
        const courses = coursesCache[pathData.id] || [];
        const isLoadingCourses = loadingCourses.has(pathData.id);

        return (
          <div
            key={pathData.id}
            className="rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200"
          >
            {/* LP Header */}
            <div
              className={`relative min-h-[100px] flex items-center px-5 cursor-pointer user-select-none transition-border-radius duration-200 ${
                isOpen ? "rounded-b-none" : "rounded-2xl"
              }`}
              onClick={() => toggleAccordion(pathData.id)}
              style={{
                backgroundImage: pathData.image
                  ? `url(${pathData.image})`
                  : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundColor: pathData.image ? undefined : "#1e3a5f",
              }}
            >
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#080a12]/80 via-[#080a12]/50 to-[#080a12]/30" />

              {/* Content */}
              <div className="relative z-10 flex items-center justify-between w-full gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div>
                    <h3 className="text-base font-bold text-white mb-1 drop-shadow-md">
                      {pathData.name}
                      {/* {pathData.type_path !== "free" && (
                        <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e]">
                          Premium
                        </span>
                      )}
                      {pathData.type_path === "free" && (
                        <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#f0fdf4] text-[#15803d]">
                          Free
                        </span>
                      )} */}
                    </h3>
                    <p className="text-xs text-white/70">
                      {pathData.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {/* Sertifikat LP button for completed paths */}
                  {pathData.learning_status === "selesai" && (
                    <button
                      className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue2/90 text-white border border-white/30 hover:bg-blue2 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = "/dashboard/student/sertifikat";
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="8" r="6"/>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
                      </svg>
                      Lihat Sertifikat
                    </button>
                  )}

                  {/* Progress pill */}
                  {/* <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getProgressStyles(
                      pathData.learning_status
                    )}`}
                  >
                    {getProgressText(pathData.learning_status)}
                  </span> */}

                  {/* Chevron button */}
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white/20 border border-white/30 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* LP Body - Courses Grid */}
            <div
              className={`border-x border-b border-[#e8e8e3] bg-white ${
                isOpen ? "block" : "hidden"
              }`}
            >
              <div className="p-4">
                {isLoadingCourses ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="border border-[#e8e8e3] rounded-xl overflow-hidden bg-white"
                      >
                        <div className="h-32 bg-neutral5 animate-pulse" />
                        <div className="p-3">
                          <div className="h-4 bg-neutral5 animate-pulse rounded mb-2 w-3/4" />
                          <div className="h-3 bg-neutral5 animate-pulse rounded mb-2 w-full" />
                          <div className="h-3 bg-neutral5 animate-pulse rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {courses.map((course) => (
                      <Link
                        key={course.id}
                        href={`/kursus/${course.id}/sub-section/${previewSubSectionIds[course.id] || course.first_article_id}`}
                        target="_blank"
                        className="border border-[#e8e8e3] rounded-xl overflow-hidden hover:border-blue2 hover:shadow-md transition-all duration-150 bg-white"
                      >
                        {/* Course thumbnail */}
                        <div
                          className="h-32 bg-cover bg-center"
                          style={{
                            backgroundImage: course.image
                              ? `url(${course.image})`
                              : undefined,
                            backgroundColor: course.image
                              ? undefined
                              : "#dbeafe",
                          }}
                        />

                        {/* Course body */}
                        <div className="p-3">
                          <h4 className="text-sm font-semibold text-neutral1 mb-1">
                            {course.title}
                          </h4>
                          <p className="text-xs text-neutral3 mb-2 line-clamp-2">
                            {course.description}
                          </p>

                          {/* Tags */}
                          {course.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {course.tags.slice(0, 3).map((tag, index) => (
                                <span
                                  key={index}
                                  className="text-[10px] px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-medium"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs text-neutral3 flex items-center gap-1">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14 2 14 8 20 8"/>
                                <line x1="16" y1="13" x2="8" y2="13"/>
                                <line x1="16" y1="17" x2="8" y2="17"/>
                                <polyline points="10 9 9 9 8 9"/>
                              </svg>
                              {course.article_count} artikel
                            </span>
                            <span
                              className={`text-xs font-semibold ${getProgressTextColor(
                                course.progress
                              )}`}
                            >
                              {course.is_completed ? "100%" : `${course.progress}%`}
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="h-1 bg-[#f0efea] rounded-full overflow-hidden mb-2">
                            <div
                              className={`h-full rounded-full ${getProgressBarColor(
                                course.progress
                              )}`}
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>

                          {/* Certificate button for completed courses */}
                          {course.is_completed && (
                            <button
                              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue2/90 text-white border border-white/30 hover:bg-blue2 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = "/dashboard/student/sertifikat";
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="8" r="6"/>
                                <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
                              </svg>
                              Lihat Sertifikat Kursus
                            </button>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LearningPathAccordion;
"use client";

import { studentTypography } from "@/features/student/dashboard-ui";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import NavigationSidebar from "./NavigationSidebar";
import CourseLockGuard from "@/features/shared/kursus/CourseLockGuard";
import { CourseTopbar } from "./navigation/CourseTopbar";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Link from "next/link";

export default function KursusShell({ children }: { children: React.ReactNode }) {
  const {
    isSidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed,
    courseId,
    courseClassroom,
    courseHref,
    courseTitle,
    currentArticle,
    flattenedLessons,
  } = useKursusContext();
  const router = useRouter();
  const pathname = usePathname();
  const contentScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarCollapsed(true);
    }
  }, [setSidebarCollapsed]);
  // Derive active index in flattenedLessons for accurate Next/Previous sequential navigation
  const pathParts = pathname ? pathname.split("/") : [];
  const currentUrlType = pathParts[3] || "";
  const currentUrlId = Number(pathParts[4]) || 0;

  const currentLessonIndex = flattenedLessons.findIndex((item) => {
    if (currentUrlType && currentUrlId) {
      return item.id === currentUrlId && item.urlType === currentUrlType;
    }
    if (currentArticle?.id) {
      if (currentArticle.urlType) {
        return item.id === currentArticle.id && item.urlType === currentArticle.urlType;
      }
      return item.id === currentArticle.id;
    }
    return false;
  });

  const prevLesson = currentLessonIndex > 0 ? flattenedLessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < flattenedLessons.length - 1
      ? flattenedLessons[currentLessonIndex + 1]
      : null;

  const handlePrev = () => {
    if (prevLesson) {
      router.push(courseHref(`/kursus/${courseId}/${prevLesson.urlType}/${prevLesson.id}`));
      return;
    }
    if (currentArticle?.prev) {
      const prevType =
        (currentArticle.prev as any).routeType ||
        (currentArticle.prev.type === "SUB_SUB_SECTION"
          ? "sub-sub-section"
          : currentArticle.prev.type === "QUIZ"
            ? "quiz"
            : currentArticle.prev.type === "ASSIGNMENT"
              ? "assignment"
              : "sub-section");
      router.push(courseHref(`/kursus/${courseId}/${prevType}/${currentArticle.prev.id}`));
    }
  };

  const handleNext = () => {
    if (nextLesson) {
      router.push(courseHref(`/kursus/${courseId}/${nextLesson.urlType}/${nextLesson.id}`));
      return;
    }
    if (currentArticle?.next) {
      const nextType =
        (currentArticle.next as any).routeType ||
        (currentArticle.next.type === "SUB_SUB_SECTION"
          ? "sub-sub-section"
          : currentArticle.next.type === "QUIZ"
            ? "quiz"
            : currentArticle.next.type === "ASSIGNMENT"
              ? "assignment"
              : "sub-section");
      router.push(courseHref(`/kursus/${courseId}/${nextType}/${currentArticle.next.id}`));
    }
  };

  return (
    <CourseLockGuard courseId={Number(courseId)} courseHref={courseHref}>
      <div data-student-v3 data-student="true" className={studentTypography + " group/course fixed inset-0 flex h-screen w-screen flex-col overflow-hidden bg-[#F4F6F9] select-text data-[student=true]:h-dvh data-[student=true]:w-full data-[student=true]:bg-canvas"}>
        {/* ── Top Header Navbar ── */}
        <CourseTopbar studentTheme />

        {/* ── Main Layout Body (3 Columns) ── */}
        <main className="flex-1 flex overflow-hidden p-4 md:p-6 gap-4 md:gap-6 bg-[#F4F6F9] relative group-data-[student=true]/course:bg-canvas group-data-[student=true]/course:md:p-4">
          {/* Left Column: Course Sidebar — hidden on mobile, shown on lg+ */}
          <div className="hidden lg:flex">
            <NavigationSidebar />
          </div>

          {/* Mobile Sidebar Overlay */}
          {!isSidebarCollapsed && (
            <div className="lg:hidden fixed inset-0 z-40 flex">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={toggleSidebar}
              />
              {/* Drawer */}
              <div className="relative z-10 w-fit h-full bg-white shadow-2xl flex flex-col overflow-hidden">
                <NavigationSidebar />
              </div>
            </div>
          )}


          {/* Middle Column: Course Content Card */}
          <div className="relative flex-1 bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden min-w-0 transition-all duration-300 ease-in-out group-data-[student=true]/course:border-line group-data-[student=true]/course:shadow-none">
            {/* Mobile: sidebar toggle — top-left corner of the card */}
            <button
              onClick={toggleSidebar}
              title="Menu Kursus"
              className="lg:hidden absolute top-3 left-3 z-10 w-8 h-8 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="3" />
                <path d="M9 3v18" />
                <path d="m13 15 3-3-3-3" />
              </svg>
            </button>
            {/* Scrollable Content Container */}
            <div
              ref={contentScrollRef}
              style={{ scrollbarGutter: "stable" }}
              className="flex-1 overflow-y-auto px-5 sm:px-6 md:px-8 lg:px-10 scrollbar-thin [scrollbar-gutter:stable]"
            >
              <div className="w-full max-w-[650px] group-data-[student=true]/course:max-w-[760px] mx-auto min-h-full flex flex-col pt-14 lg:pt-10 pb-10 md:pb-12">
                {/* Content Area */}
                <div className="w-full flex-1 flex flex-col">
                  {/* Title */}
                  {currentArticle?.title && (
                    <h1 className="text-2xl md:text-3xl font-bold text-neutral-900 mb-6 leading-tight">
                      {currentArticle.title}
                    </h1>
                  )}

                  {/* Content Body */}
                  <div className="flex-1 w-full pb-8">
                    {courseClassroom === null && (
                      <p role="status" className="mb-4 text-sm text-muted-foreground">Memeriksa kelas untuk kursus ini…</p>
                    )}
                    {courseClassroom?.id === null && (
                      <div role="alert" className="mb-4 rounded-lg border border-line bg-dangerBg p-3 text-sm text-danger">
                        Kelas untuk kursus ini belum dapat dipastikan. Pilih kelas yang sesuai di{" "}
                        <Link href="/dashboard/student/kelas" className="font-semibold underline">menu Kelas</Link>
                        {" "}lalu buka kembali kursusnya.
                      </div>
                    )}
                    {children}
                  </div>
                </div>

                {/* Bottom Navigation Buttons — comfortably elevated above the card bottom */}
                <div className="mt-auto pt-6 flex items-center justify-between w-full">
                  <button
                    onClick={handlePrev}
                    disabled={!prevLesson && !currentArticle?.prev}
                    className="h-[41px] min-w-[100px] justify-center flex items-center gap-2 px-3 sm:px-5 rounded-xl sm:min-w-[155px] bg-navy800 hover:bg-navy700 text-white text-xs md:text-sm font-semibold transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="19" y1="12" x2="5" y2="12" />
                      <polyline points="12 19 5 12 12 5" />
                    </svg>
                    <span>Sebelumnya</span>
                  </button>

                  <button
                    onClick={handleNext}
                    disabled={!nextLesson && !currentArticle?.next}
                    className="h-[41px] min-w-[100px] justify-center flex items-center gap-2 px-3 sm:px-5 rounded-xl sm:min-w-[151px] bg-navy800 hover:bg-navy700 text-white text-xs md:text-sm font-semibold transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>Selanjutnya</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>


        </main>
      </div>
    </CourseLockGuard >
  );
}

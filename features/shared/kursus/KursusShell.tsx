"use client";

import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import NavigationSidebar from "@/features/shared/kursus/NavigationSidebar";
import VionaChat from "@/features/shared/kursus/chatbot/VionaChat";
import CourseLockGuard from "@/features/shared/kursus/CourseLockGuard";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";

export default function KursusShell({ children }: { children: React.ReactNode }) {
  const {
    isSidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed,
    isVionaCollapsed,
    toggleViona,
    setVionaCollapsed,
    courseId,
    courseTitle,
    currentArticle,
    flattenedLessons,
    searchQuery,
    setSearchQuery,
  } = useKursusContext();

  const router = useRouter();
  const pathname = usePathname();
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const contentScrollRef = useRef<HTMLDivElement>(null);

  // Reset scroll position to top whenever navigating to a new article/lesson
  useEffect(() => {
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  // Auto-collapse on mobile screens
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarCollapsed(true);
      setVionaCollapsed(true);
    }
  }, [setSidebarCollapsed, setVionaCollapsed]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter lessons for live search
  const searchResults = searchQuery.trim()
    ? flattenedLessons.filter((lesson) =>
      lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.sectionName.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchResults.length > 0) {
      const target = searchResults[0];
      router.push(`/kursus/${courseId}/${target.urlType}/${target.id}`);
      setIsSearchDropdownOpen(false);
      setSearchQuery("");
    }
  };

  const closeMobileSearch = () => {
    setIsMobileSearchOpen(false);
    setIsSearchDropdownOpen(false);
    setSearchQuery("");
  };

  // Tutup dengan tombol Esc + kunci scroll body saat overlay terbuka
  useEffect(() => {
    if (!isMobileSearchOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileSearch();
    };
    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileSearchOpen]);

  // Render item hasil dipakai bersama oleh dropdown desktop & overlay mobile
  const renderSearchResultItems = (onSelect: () => void) =>
    searchResults.length === 0 ? (
      <div className="p-4 text-center text-xs text-neutral-400">
        Tidak ditemukan materi dengan kata kunci &quot;{searchQuery}&quot;
      </div>
    ) : (
      searchResults.map((item) => (
        <Link
          key={`${item.urlType}-${item.id}`}
          href={`/kursus/${courseId}/${item.urlType}/${item.id}`}
          onClick={onSelect}
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F0F4F8] transition-colors group cursor-pointer"
        >
          <div className="min-w-0 pr-3">
            <p className="text-xs font-semibold text-neutral-800 group-hover:text-neutral-900 truncate">
              {item.title}
            </p>
            <p className="text-[11px] text-neutral-400 truncate">{item.sectionName}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
              {item.type}
            </span>
            {item.completed && (
              <span className="w-3.5 h-3.5 rounded-full bg-[#16A34A] text-white flex items-center justify-center text-[8px]">
                ✓
              </span>
            )}
          </div>
        </Link>
      ))
    );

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
      router.push(`/kursus/${courseId}/${prevLesson.urlType}/${prevLesson.id}`);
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
      router.push(`/kursus/${courseId}/${prevType}/${currentArticle.prev.id}`);
    }
  };

  const handleNext = () => {
    if (nextLesson) {
      router.push(`/kursus/${courseId}/${nextLesson.urlType}/${nextLesson.id}`);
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
      router.push(`/kursus/${courseId}/${nextType}/${currentArticle.next.id}`);
    }
  };

  const handleBackToCourse = () => {
    if (courseId) {
      router.push(`/kursus/${courseId}`);
    } else {
      router.push("/kursus");
    }
  };

  return (
    <CourseLockGuard courseId={Number(courseId)}>
      <div className="fixed inset-0 w-screen h-screen flex flex-col bg-[#F4F6F9] overflow-hidden select-text">
        {/* ── Top Header Navbar ── */}
        <header className="h-16 bg-white border-b border-neutral-200/80 px-4 md:px-6 flex items-center justify-between gap-4 z-30 flex-shrink-0">
          {/* Left: Back icon + Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Back to course icon button */}
            <button
              onClick={handleBackToCourse}
              title="Kembali ke Kursus"
              className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-primary1 transition-colors cursor-pointer"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>

            <Link href="/" className="flex items-center">
              <Image
                src="/logo/bengkelkoding-text.png"
                alt="Bengkel Koding"
                width={140}
                height={38}
                className="h-8 md:h-9 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          {/* Right: Search bar desktop di pojok kanan & tombol search mobile */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Search bar desktop: pojok kanan */}
            <div ref={searchContainerRef} className="hidden md:block w-72 lg:w-80 xl:w-96 relative">
              <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center gap-2">
                <div className="flex-1 h-10 flex items-center bg-white border border-neutral-200 rounded-xl px-3.5 shadow-2xs focus-within:border-neutral-400 focus-within:ring-2 focus-within:ring-neutral-100 transition-all">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchDropdownOpen(true);
                    }}
                    onFocus={() => setIsSearchDropdownOpen(true)}
                    placeholder="Cari materi atau judul di course ini"
                    className="w-full bg-transparent text-xs md:text-sm text-neutral-800 placeholder-neutral-400 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  title="Cari materi"
                  className="w-10 h-10 rounded-xl bg-primary1 hover:bg-primary2 text-white flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-95"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </form>

              {isSearchDropdownOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 top-full mt-2 w-full min-w-[320px] bg-white rounded-2xl shadow-xl border border-neutral-200 max-h-80 overflow-y-auto z-50 p-2 space-y-1 scrollbar-thin">
                  {renderSearchResultItems(() => {
                    setIsSearchDropdownOpen(false);
                    setSearchQuery("");
                  })}
                </div>
              )}
            </div>

            {/* Tombol search mobile */}
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              aria-label="Cari materi"
              title="Cari materi"
              className="md:hidden w-9 h-9 rounded-xl bg-primary1 hover:bg-primary2 text-white flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-95"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
        </header>

        {/* ── Mobile: overlay pencarian layar penuh (di luar header) ── */}
        {isMobileSearchOpen && (
          <div className="md:hidden fixed inset-0 z-[60] bg-white flex flex-col">
            {/* Bar pencarian + Batal */}
            <div className="px-4 pt-4 pb-3 border-b border-neutral-100 flex-shrink-0">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
                <div className="flex-1 min-w-0 flex items-center gap-2.5 h-11 px-3.5 rounded-2xl border border-neutral-500 bg-white">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-neutral-500 flex-shrink-0"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari materi atau judul ..."
                    className="flex-1 min-w-0 bg-transparent text-sm text-neutral-800 placeholder-neutral-400 outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={closeMobileSearch}
                  className="text-sm font-semibold text-neutral-700 hover:text-neutral-900 flex-shrink-0 cursor-pointer"
                >
                  Batal
                </button>
              </form>
            </div>

            {/* Hasil pencarian */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
              {searchQuery.trim().length > 0 && renderSearchResultItems(closeMobileSearch)}
            </div>
          </div>
        )}


        {/* ── Main Layout Body (3 Columns) ── */}
        <main className="flex-1 flex overflow-hidden p-4 md:p-6 gap-4 md:gap-6 bg-[#F4F6F9] relative">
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
          <div className="relative flex-1 bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden min-w-0 transition-all duration-300 ease-in-out">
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

            {/* Mobile: Viona toggle — top-right corner of the card */}
            <button
              onClick={toggleViona}
              title="Viona AI"
              className="lg:hidden absolute top-3 right-3 z-10 w-8 h-8 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="4" />
                <line x1="8" y1="9" x2="16" y2="9" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="12" y2="17" />
              </svg>
            </button>
            {/* Scrollable Content Container */}
            <div
              ref={contentScrollRef}
              style={{ scrollbarGutter: "stable" }}
              className="flex-1 overflow-y-auto px-5 sm:px-6 md:px-8 lg:px-10 scrollbar-thin [scrollbar-gutter:stable]"
            >
              <div className="w-full max-w-[650px] mx-auto min-h-full flex flex-col pt-14 lg:pt-10 pb-10 md:pb-12">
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
                    {children}
                  </div>
                </div>

                {/* Bottom Navigation Buttons — comfortably elevated above the card bottom */}
                <div className="mt-auto pt-6 flex items-center justify-between w-full">
                  <button
                    onClick={handlePrev}
                    disabled={!prevLesson && !currentArticle?.prev}
                    className="min-w-[130px] justify-center flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary1 hover:bg-primary2 text-white text-xs md:text-sm font-semibold transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                    className="min-w-[130px] justify-center flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary1 hover:bg-primary2 text-white text-xs md:text-sm font-semibold transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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

          {/* Right Column: Viona AI Assistant — hidden on mobile */}
          {/* <div className="hidden lg:flex">
            <VionaChat />
          </div> */}

          {/* Mobile Viona Overlay */}
          {!isVionaCollapsed && (
            <div className="lg:hidden fixed inset-0 z-40 flex justify-end">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={toggleViona}
              />
              {/* Drawer from right */}
              <div className="relative z-10 w-fit h-full bg-white shadow-2xl flex flex-col overflow-hidden">
                <VionaChat />
              </div>
            </div>
          )}

        </main>
      </div>
    </CourseLockGuard >
  );
}
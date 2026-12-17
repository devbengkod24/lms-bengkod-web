"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiArrowLeftLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { MobileCourseSearch } from "./MobileCourseSearch";

export function CourseTopbar({ studentTheme }: { studentTheme: boolean }) {
  const { courseHref, courseId, flattenedLessons, searchQuery, setSearchQuery } = useKursusContext();
  const router = useRouter();
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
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
      router.push(courseHref(`/kursus/${courseId}/${target.urlType}/${target.id}`));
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
          href={courseHref(`/kursus/${courseId}/${item.urlType}/${item.id}`)}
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

  return (
    <>
        <header className="h-16 bg-white border-b border-neutral-200/80 px-4 md:px-6 flex items-center justify-between gap-4 z-30 flex-shrink-0">
          {/* Left: Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {studentTheme && <Link href="/dashboard/student" aria-label="Kembali ke dashboard mahasiswa" className="grid size-8 place-items-center rounded-lg text-navy800 hover:bg-navy50">
              <RiArrowLeftLine aria-hidden="true" className="size-5" />
            </Link>}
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
                    aria-label="Cari materi kursus"
                    placeholder="Cari materi atau judul di course ini"
                    className="w-full bg-transparent text-xs md:text-sm text-neutral-800 placeholder-neutral-400 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Cari materi"
                  className="w-10 h-10 rounded-xl bg-navy800 hover:bg-navy700 text-white flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-95"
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
              className="md:hidden w-9 h-9 rounded-xl bg-navy800 hover:bg-navy700 text-white flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-95"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
        </header>

      {isMobileSearchOpen && <MobileCourseSearch searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        handleSearchSubmit={handleSearchSubmit} closeMobileSearch={closeMobileSearch}>
        {searchQuery.trim().length > 0 && renderSearchResultItems(closeMobileSearch)}
      </MobileCourseSearch>}
    </>
  );
}

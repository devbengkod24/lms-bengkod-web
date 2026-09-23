"use client";
import { useEffect, useMemo, useState } from "react";
import { getAllPathTaken } from "@/app/api/student/path";
import LearningPathList from "./_components/LearningPathList";
import {
  LearningPathResponse,
  LearningStatus,
} from "@/app/interface/dashboard/student/LearningPath";
import LearningPathFilter from "./_components/LearningPathFilter";
import LearningPathCategoryFilter from "./_components/LearningPathCategoryFilter";

type FilterId = LearningStatus | "semua";

const StudentClassroomPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const sections: { id: FilterId; label: string }[] = [
    { id: "dipelajari", label: "Dipelajari" },
    { id: "belum dipelajari", label: "Belum Dipelajari" },
    { id: "selesai", label: "Selesai" },
  ];
  const [activeSection, setActiveSection] = useState<FilterId>(sections[0].id);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");

  const [allPathData, setAllPathData] = useState<LearningPathResponse[]>([]);

  // Ambil semua data dari backend (tanpa filter status) supaya client-side bisa filter akurat
  const fetchData = async () => {
    try {
      const responsePathData = await getAllPathTaken();
      setAllPathData(responsePathData.data || []);
    } catch (error) {
      setError(error.message);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // learning_status sudah dihitung backend berdasarkan status aktif kelas (bukan progress materi),
  // jadi FE tinggal filter apa adanya sesuai nilai yang dikirim.
  const sectionFilteredData = useMemo(() => {
    if (!allPathData) return [];
    switch (activeSection) {
      case "dipelajari":
      case "belum dipelajari":
      case "selesai":
        return allPathData.filter((p) => p.learning_status === activeSection);
      case "semua":
      default:
        return allPathData;
    }
  }, [allPathData, activeSection]);

  const categories = useMemo(() => {
    const names = allPathData
      .map((p) => p.path_category?.name?.trim())
      .filter((c): c is string => Boolean(c) && c.toLowerCase() !== "lainnya");
    return ["Semua", ...Array.from(new Set(names))];
  }, [allPathData]);

  const filteredData = useMemo(() => {
    if (activeCategory === "Semua") return sectionFilteredData;
    return sectionFilteredData.filter(
      (p) =>
        p.path_category?.name?.trim().toLowerCase() ===
        activeCategory.toLowerCase()
    );
  }, [sectionFilteredData, activeCategory]);

  if (isLoading) {
    return (
      <div className="px-3 md:px-4 lg:px-6 gap-x-4 gap-y-4 md:gap-y-6 flex flex-col gap-4 min-h-[460px]">
        {/* Title & description skeleton */}
        <div className="flex flex-col gap-2">
          <div className="h-6 w-48 bg-neutral5 animate-pulse rounded" />
          <div className="h-4 w-96 bg-neutral5 animate-pulse rounded" />
        </div>

        {/* Filter skeleton — segmented style matching LearningPathFilter */}
        <div className="h-10 w-fit bg-[#DEDFE1]/40 rounded-[8px] flex gap-2 px-1 py-1">
          <div className="h-8 w-24 bg-neutral5 animate-pulse rounded-[8px]" />
          <div className="h-8 w-32 bg-neutral5 animate-pulse rounded-[8px]" />
          <div className="h-8 w-20 bg-neutral5 animate-pulse rounded-[8px]" />
        </div>

        {/* Card grid skeleton — match LearningPathList + LearningPathCard layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="rounded-2xl overflow-hidden shadow-md bg-white"
            >
              {/* Thumbnail skeleton (match card height 136px) */}
              <div className="w-full h-[136px] bg-neutral5 animate-pulse rounded" />
              {/* Body skeleton (match p-[14px] flex-col gap-1.5) */}
              <div className="p-[14px] flex flex-col gap-1.5">
                {/* Title (line-clamp-2) */}
                <div className="h-4 w-full bg-neutral5 animate-pulse rounded" />
                <div className="h-4 w-2/3 bg-neutral5 animate-pulse rounded" />
                {/* Description (line-clamp-2) */}
                <div className="h-3 w-full bg-neutral5 animate-pulse rounded mt-1.5" />
                <div className="h-3 w-4/5 bg-neutral5 animate-pulse rounded" />
                {/* Author (text-[11px] with icon) */}
                <div className="h-3 w-1/2 bg-neutral5 animate-pulse rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <div className="px-3 md:px-4 lg:px-6 gap-x-4 gap-y-4 md:gap-y-6 flex flex-col gap-2 min-h-[460px]">
        <div className="flex flex-col gap-4">
          {/* Pilihan Learning Path */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="text-lg font-semibold">Pembelajaran Saya</h1>
              <p className="text-md text-neutral3">
                Kelola dan pantau seluruh aktivitas pembelajaran yang sedang maupun telah kamu ikuti.
              </p>
            </div>

            {/* Slider Kategori */}
            <LearningPathCategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
            />

            <div className="flex flex-row justify-between items-center">
              {/* Filter */}
              <LearningPathFilter
                sections={sections as any}
                activeSection={activeSection as any}
                setActiveSection={setActiveSection as any}
              />
            </div>
            <div className="mt-2">
              <LearningPathList allPathData={filteredData} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;
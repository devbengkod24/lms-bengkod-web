"use client";
import { useEffect, useState } from "react";
import { getAllPathTaken } from "@/app/api/student/path";
import LearningPathList from "./_components/LearningPathList";
import { LearningPathResponse } from "@/app/interface/dashboard/student/LearningPath";
import LearningPathFilter from "./_components/LearningPathFilter";

const StudentClassroomPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const sections = [
    { id: "dipelajari", label: "Dipelajari" },
    { id: "belum dipelajari", label: "Belum Dipelajari" },
    { id: "selesai", label: "Selesai" },
  ];
  const [activeSection, setActiveSection] = useState<
    "belum dipelajari" | "dipelajari" | "selesai" | ""
  >(sections[0].id as "belum dipelajari" | "dipelajari" | "selesai" | "");

  const [allPathData, setAllPathData] = useState<LearningPathResponse[]>();

  const fetchData = async (status?: "belum dipelajari" | "dipelajari" | "selesai" | "") => {
    try {
      const responsePathData = await getAllPathTaken(status);
      setAllPathData(responsePathData.data);
      console.log("responsePathData", responsePathData.data);
    } catch (error) {
      setError(error.message);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData(activeSection);
    console.log("activeSection", activeSection);
  }, [activeSection]);

  const dataBreadcrumb = [{ text: "Learning Path", href: "" }];

  if (isLoading) {
    return (
      <div className="p-3 md:p-4 lg:p-6 gap-x-4 gap-y-4 md:gap-y-6 mt-2 flex flex-col gap-4 min-h-[460px]">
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
              <div className="w-full h-[136px] bg-neutral5 animate-pulse" />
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
      <div className="p-3 md:p-4 lg:p-6 gap-x-4 gap-y-4 md:gap-y-6 mt-2 flex flex-col gap-2 min-h-[460px]">
        <div className="flex flex-col gap-4">
          {/* Pilihan Learning Path */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="text-lg font-semibold">Pembelajaran Saya</h1>
              <p className="text-md text-neutral3">
                Kelola dan pantau seluruh aktivitas pembelajaran yang sedang maupun telah kamu ikuti.
              </p>
            </div>

            <div className="flex flex-row justify-between items-center">
              {/* Filter */}
              <LearningPathFilter
                sections={sections}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
              />
            </div>
            <div className="mt-2">
              <LearningPathList allPathData={allPathData || []} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;

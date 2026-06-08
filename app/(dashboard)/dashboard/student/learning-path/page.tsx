"use client";
import { useEffect, useState } from "react";
import { getAllPathTaken } from "@/app/api/student/path";
import LearningPathAccordion from "./_components/LearningPathAccordion";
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
  const [activeSection, setActiveSection] = useState(sections[0].id);

  const [allPathData, setAllPathData] = useState<LearningPathResponse[]>();

  const fetchData = async (status?: string) => {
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
      <div className="flex flex-col gap-4">
        {/* Title & description skeleton */}
        <div className="flex flex-col gap-2">
          <div className="h-6 w-48 bg-neutral5 animate-pulse rounded" />
          <div className="h-4 w-96 bg-neutral5 animate-pulse rounded" />
        </div>

        {/* Filter skeleton */}
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-neutral5 animate-pulse rounded-lg" />
          <div className="h-9 w-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="h-9 w-20 bg-neutral5 animate-pulse rounded-lg" />
        </div>

        {/* Accordion skeletons */}
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl overflow-hidden shadow-md">
            <div className="min-h-[90px] bg-neutral5 animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <div className="p-3 md:p-4 lg:p-6 gap-x-4 gap-y-4 md:gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2 min-h-[460px]">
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
              <LearningPathAccordion allPathData={allPathData || []} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;

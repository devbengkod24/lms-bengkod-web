"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { useEffect, useState } from "react";
import { getAllPathTaken } from "@/app/api/student/path";
import LearningPathList from "./_components/LearningPathList";
import LearningPathPercentage from "./_components/LearningPathPercentage";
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-28 md:min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <Breadcrumb items={dataBreadcrumb} className="mb-4" />

      <div className="p-3 md:p-4 lg:p-6 gap-x-4 gap-y-4 md:gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-6">
          {/* Pilihan Learning Path */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              {/* Filter */}
              <LearningPathFilter
                sections={sections}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
              />
            </div>
            <LearningPathList allPathData={allPathData} />
          </div>
          {/* Persentase Learning Path */}
          <LearningPathPercentage />
        </div>
      </div>
    </>
  );
};

export default StudentClassroomPage;

"use client";
import StudentDashboardEventSlider from "@/app/(dashboard)/dashboard/student/_components/StudentDashboardEventSlider";
import React, { useState } from "react";
import Stats from "./_components/Stats";
import LastStudy from "./_components/LastStudy";
import Assignments from "./_components/Assignments";
import Informations from "./_components/Informations";
import Banner from "./_components/Banner";

const StudentPage = () => {
  const [error, setError] = useState(null);
  const [loadingCount, setLoadingCount] = useState(0);
  const [initialLoad, setInitialLoad] = useState(true);

  const onComponentLoadingStart = () => {
    setLoadingCount((prev) => prev + 1);
  };

  const onComponentLoadingEnd = () => {
    setLoadingCount((prev) => {
      const next = prev - 1;
      if (next === 0) {
        setInitialLoad(false);
      }
      return next;
    });
  };

  const isLoading = loadingCount > 0 || initialLoad;

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      {isLoading && (
        <div className="flex flex-col gap-4">
          {/* Banner - full width */}
          <div className="w-full h-48 bg-neutral5 animate-pulse rounded-lg" />

          {/* Dua kolom independen */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
            {/* Kolom kiri 2/3: Stats -> Assignments -> EventSlider */}
            <div className="w-full lg:w-2/3 flex flex-col gap-4">
              <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
                <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
                <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
                <div className="bg-neutral5 animate-pulse rounded-lg" style={{ height: "144px" }} />
              </div>
              <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "192px" }} />
              <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "192px" }} />
            </div>

            {/* Kolom kanan 1/3: LastStudy -> Informations */}
            <div className="w-full lg:w-1/3 flex flex-col gap-4">
              <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "300px" }} />
              <div className="w-full bg-neutral5 animate-pulse rounded-lg" style={{ height: "400px" }} />
            </div>
          </div>
        </div>
      )}
      <div
        style={{ display: isLoading ? "none" : "flex" }}
        className="flex flex-col gap-4"
      >
        {/* Profile */}
        <Banner
          onLoadStart={onComponentLoadingStart}
          onLoadEnd={onComponentLoadingEnd}
        />

        {/* Dua kolom independen - lg:items-start supaya kolom kanan tidak ikut menyesuaikan tinggi kolom kiri atau sebaliknya */}
        <div className="flex flex-col lg:flex-row gap-4 lg:items-start">
          {/* Kolom kiri 2/3: Stats -> Assignments -> EventSlider */}
          <div className="w-full lg:w-2/3 flex flex-col gap-4">
            <Stats
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
            <Assignments
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
            <StudentDashboardEventSlider
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
          </div>

          {/* Kolom kanan 1/3: LastStudy -> Informations */}
          <div className="w-full lg:w-1/3 flex flex-col gap-4">
            <LastStudy
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
            <Informations
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentPage;
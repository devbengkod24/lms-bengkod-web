"use client";
import StudentDashboardEventSlider from "@/app/(dashboard)/dashboard/student/_components/StudentDashboardEventSlider";
import React, { useCallback, useState } from "react";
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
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
        {/* Stats and Events Section */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="w-full flex flex-col gap-2">
            <Stats
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
            <StudentDashboardEventSlider
              onLoadStart={onComponentLoadingStart}
              onLoadEnd={onComponentLoadingEnd}
            />
          </div>
          <LastStudy
            onLoadStart={onComponentLoadingStart}
            onLoadEnd={onComponentLoadingEnd}
          />
        </div>
        {/* Assignment and Informations */}
        <div className="flex flex-col lg:flex-row gap-4">
          <Assignments
            onLoadStart={onComponentLoadingStart}
            onLoadEnd={onComponentLoadingEnd}
          />
          <Informations
            onLoadStart={onComponentLoadingStart}
            onLoadEnd={onComponentLoadingEnd}
          />
        </div>
      </div>
    </>
  );
};

export default StudentPage;

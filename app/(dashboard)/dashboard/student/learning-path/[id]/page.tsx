"use client";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import { useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import {
  getAllPivotCoursesPathTaken,
  getDetailPathTaken,
} from "@/app/api/student/path";
import { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import PathHero from "./_components/PathHero";
import PathDescription from "./_components/PathDescription";
import PathTrailer from "./_components/PathTrailer";
import PathCourseList from "./_components/PathCourseList";

const StudentPathDetailPage = () => {
  const params = useParams<{ id: string }>();
  const idPath = Number(params.id);

  const [detailPath, setDetailPath] = useState<DetailPathResponse | null>(null);
  const [pivotCourses, setPivotCourses] = useState<PivotCourseResponse[] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"items" | "detail">("items");

  const fetchData = useCallback(async () => {
    try {
      // Fetch both endpoints in parallel
      const [detailRes, pivotRes] = await Promise.all([
        getDetailPathTaken(idPath),
        getAllPivotCoursesPathTaken(idPath),
      ]);
      setDetailPath(detailRes?.data ?? null);
      setPivotCourses(pivotRes?.data ?? null);
    } catch (err: any) {
      setError(err?.message ?? "Terjadi kesalahan saat memuat data");
    } finally {
      setIsLoading(false);
    }
  }, [idPath]);

  useEffect(() => {
    if (!idPath || Number.isNaN(idPath)) {
      setError("ID path tidak valid");
      setIsLoading(false);
      return;
    }
    fetchData();
  }, [idPath, fetchData]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {/* Title skeleton */}
        <div className="flex flex-col gap-2">
          <div className="h-4 w-32 bg-neutral5 animate-pulse rounded" />
          <div className="h-6 w-64 bg-neutral5 animate-pulse rounded" />
        </div>
        {/* Hero skeleton */}
        <div className="h-[200px] bg-neutral5 animate-pulse rounded-xl" />
        {/* 2-col skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2 h-[200px] bg-neutral5 animate-pulse rounded-xl" />
          <div className="md:col-span-3 h-[300px] bg-neutral5 animate-pulse rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="mt-4 p-4 border border-red-200 bg-red-50 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setIsLoading(true);
              fetchData();
            }}
            className="mt-2 text-sm text-red-600 underline hover:text-red-800"
          >
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  const description = detailPath?.description;

  return (
    <div className="flex flex-col gap-5">
      <PathHero
        detail={detailPath}
        pivotCourses={pivotCourses}
        idPath={idPath}
        onEnrollSuccess={fetchData}
      >
        {detailPath?.is_enrolled && (
          <div className="flex bg-white border-t border-gray-200">
            <button
              onClick={() => setActiveTab("items")}
              className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
                activeTab === "items"
                  ? "text-blue-700 border-blue-700"
                  : "text-gray-500 border-transparent hover:text-gray-800"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
              List Kursus
            </button>
            <button
              onClick={() => setActiveTab("detail")}
              className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
                activeTab === "detail"
                  ? "text-blue-700 border-blue-700"
                  : "text-gray-500 border-transparent hover:text-gray-800"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              Detail Path
            </button>
          </div>
        )}
      </PathHero>

      {detailPath?.is_enrolled ? (
        activeTab === "items" ? (
          <PathCourseList courses={pivotCourses} pathId={idPath} />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="max-w-[360px] mx-auto w-full">
    <PathTrailer urlTrailer={detailPath?.url_trailer} />
  </div>
            <PathDescription description={description} />
          </div>
        )
      ) : (
        <div className="flex flex-col gap-4">
       <div className="max-w-[360px] mx-auto w-full">
    <PathTrailer urlTrailer={detailPath?.url_trailer} />
  </div>
          <PathDescription description={description} />
        </div>
      )}
    </div>
  );
};

export default StudentPathDetailPage;

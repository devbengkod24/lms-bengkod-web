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
import PathCourseSummaryCard from "./_components/PathCourseSummaryCard";

const StudentPathDetailPage = () => {
  const params = useParams<{ id: string }>();
  const idPath = Number(params.id);

  const [detailPath, setDetailPath] = useState<DetailPathResponse | null>(null);
  const [pivotCourses, setPivotCourses] = useState<PivotCourseResponse[] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        <div id="section-tentang" className="flex flex-col gap-4 scroll-mt-40">
          <div className="max-w-[360px] mx-auto w-full">
            <PathTrailer urlTrailer={detailPath?.url_trailer} />
          </div>
          <PathDescription description={description} />
        </div>

        <div id="section-kursus" className="scroll-mt-40">
          <PathCourseSummaryCard
            courses={pivotCourses}
            pathId={idPath}
            isDisabled={!detailPath?.is_enrolled}
          />
        </div>
      </PathHero>
    </div>
  );
};

export default StudentPathDetailPage;

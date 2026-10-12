"use client";
import { useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import {
  getAllPivotCoursesPathTaken,
  getDetailPathTaken,
} from "@/app/api/student/path";
import { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import PathHero from "./_components/PathHero";
import SkeletonLearningPath from "@/features/shared/skeletons/SkeletonLearningPath";

const StudentPathDetailPage = () => {
  const params = useParams<{ id: string }>();
  const idPath = Number(params.id);

  const [detailPath, setDetailPath] = useState<DetailPathResponse | null>(null);
  const [pivotCourses, setPivotCourses] = useState<PivotCourseResponse[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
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
      <div className="w-full py-4">
        <SkeletonLearningPath />
      </div>
    );
  }

  if (error || !detailPath) {
    return (
      <div className="p-4 max-w-xl mx-auto py-12">
        <div className="p-6 border border-red-200 bg-red-50 rounded-2xl text-center">
          <p className="text-red-700 text-sm font-medium">{error || "Gagal memuat detail learning path"}</p>
          <button
            onClick={() => {
              setError(null);
              setIsLoading(true);
              fetchData();
            }}
            className="mt-3 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition-all"
          >
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <PathHero
        detail={detailPath}
        pivotCourses={pivotCourses}
        idPath={idPath}
        onEnrollSuccess={fetchData}
      />
    </div>
  );
};

export default StudentPathDetailPage;

"use client";

import { getAllPivotCoursesPathTaken, getDetailPathTaken, enrollPath, getCourseSectionsClient } from "../services/learning-path";
import { withCourseClassroom } from "@/app/lib/classroom";
import { useEffect, useState } from "react";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import { useClassroom } from "@/features/student/context/ClassroomContext";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

interface SectionItem { id: number; is_completed?: boolean; completed?: boolean }

export function usePathDetail(id: number) {
  const [result, setResult] = useState<{ detail: DetailPathResponse; courses: PivotCourseResponse[] } | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [enrolling, setEnrolling] = useState(false);
  const [firstItem, setFirstItem] = useState<Record<number, number>>({});
  const { refresh } = useClassroom();
  const router = useRouter();

  function reload() {
    setError("");
    setAttempt((value) => value + 1);
  }

  useEffect(() => {
    if (!Number.isSafeInteger(id) || id < 1) {
      setError("Learning path ini tidak tersedia.");
      return;
    }

    let active = true;
    Promise.all([getDetailPathTaken(id), getAllPivotCoursesPathTaken(id)]).then(([path, pivot]) => {
      if (!active) return;
      if (!path.data) {
        setError("Detail learning path belum tersedia.");
        return;
      }
      setResult({ detail: path.data, courses: Array.isArray(pivot.data) ? pivot.data : [] });
    }).catch((failure) => {
      if (active) setError(getApiErrorMessage(failure, "Learning path gagal dimuat. Periksa koneksi dan coba lagi."));
    });

    return () => { active = false; };
  }, [id, attempt]);

  async function openCourse(courseId: number, lastArticleId?: number | null) {
    let target = lastArticleId || firstItem[courseId];
    if (!target) {
      try {
        const response = await getCourseSectionsClient(courseId);
        const sections = (response?.data?.sections ?? response?.sections ?? []) as { sub_sections?: SectionItem[] }[];
        for (const section of sections) {
          if (!section.sub_sections?.length) continue;
          target = (section.sub_sections.find((item) => !item.is_completed && !item.completed) ?? section.sub_sections[0]).id;
          setFirstItem((previous) => ({ ...previous, [courseId]: target }));
          break;
        }
      } catch {
        // Rute pembuka kursus tetap digunakan jika silabus gagal dimuat.
      }
    }
    window.open(withCourseClassroom(`/kursus/${courseId}/sub-section/${target || 1}`, { pathId: id }), "_blank", "noopener,noreferrer");
  }

  async function enroll() {
    if (enrolling) return;
    setEnrolling(true);
    try {
      const response = await enrollPath(id);
      const classroom = response.data?.classroom;
      toast.success(getApiSuccessMessage(response, `Berhasil enroll di ${classroom?.name ?? result?.detail.name ?? "kelas"}!`));
      await refresh();
      reload();
      if (classroom?.id) router.push(`/dashboard/student/classroom/${classroom.id}`);
    } catch (failure) {
      const status = (failure as { status?: number } | null)?.status;
      if (status === 409) {
        toast.info(getApiErrorMessage(failure, "Anda sudah terdaftar di jalur ini."));
        reload();
      } else {
        toast.error(getApiErrorMessage(failure, status === 422 ? "Tidak ada kelas gratis. Hubungi admin." : "Pendaftaran gagal. Silakan coba lagi."));
      }
    } finally {
      setEnrolling(false);
    }
  }

  return { result, error, reload, enrolling, enroll, openCourse };
}

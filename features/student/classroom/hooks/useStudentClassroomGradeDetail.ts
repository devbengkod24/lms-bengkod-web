"use client";

import { getCertificateEligibilityV3, getGradesByClassroom3 } from "../services/classroom";
import { useEffect, useState } from "react";

export function useStudentClassroomGradeDetail(classroomId: number, pathId?: number) {
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedCourses, setExpandedCourses] = useState(new Set());
  const [eligibility, setEligibility] = useState(null);

  const toggleCourse = (courseId) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) {
        next.delete(courseId);
      } else {
        next.add(courseId);
      }
      return next;
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getGradesByClassroom3(Number(classroomId));
        setData(res.data);
      } catch (err) {
        setError(err.message || "Gagal memuat data");
      }
      setIsLoading(false);
    };
    fetchData();
  }, [classroomId, attempt]);

  useEffect(() => {
    const fetchEligibility = async () => {
      if (!pathId) return;
      try {
        const res = await getCertificateEligibilityV3(pathId);
        setEligibility(res.data ?? null);
      } catch {
        setEligibility(null);
      }
    };
    fetchEligibility();
  }, [pathId]);

  return { data, isLoading, setIsLoading, error, setError, setAttempt, expandedCourses, eligibility, toggleCourse };
}

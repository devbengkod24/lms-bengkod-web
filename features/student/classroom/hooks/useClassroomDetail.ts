"use client";

import { getClassroomDetail3, getCourseSections, getAssignmentsStudent, getMySubmissionStudent } from "../services/classroom";
import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { StudentAttendanceStatistic } from "@/app/interface/Kelas";
import type { ClassroomAssignmentSummary } from "../types";

export function useClassroomDetail(classroomId: string) {
  useEffect(() => { Cookies.set("current_classroom_id", classroomId); }, [classroomId]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assignments, setAssignments] = useState<ClassroomAssignmentSummary[]>([]);
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<Record<number, number>>({});

  const [classroomData, setClassroomData] = useState({
    id: 0,
    name: "",
    description: "",
    time_start: "",
    time_end: "",
    day_label: "",
    room: "",
    task_percent: "",
    uts_percent: "",
    uas_percent: "",
    start_date: "",
    period_label: "",
    is_free: false,
    lecture: null as { name: string; npp: string; image: string } | null,
    path: null as { id: number; name: string } | null,
    start_class: null as string | null,
    end_class: null as string | null,
    class_informations: [],
    courses: [{ id: 0, first_article_id: 0, title: "", image: "", author: "", brief_description: "" }],
    assistants: [{ id: 0, name: "", nim: "", image: "" }],
    students: [{ id: 0, name: "", nim: "", image: "" }],
    presences: [] as Array<any>,
    total_attendance_count: 0,
    total_absence_count: 0,
    total_non_attendance_count: 0,
    presences_count: 0,
    total_session: 0,
    class_managements_count: 0,
    statistic: null as StudentAttendanceStatistic | null,
    is_history: false,
    end_class_status: "active" as "active" | "expired" | "unknown",
  });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getClassroomDetail3(Number(classroomId));
      const data = res.data;
      if (!data) throw new Error("Detail kelas belum tersedia.");
      const envelope = res as unknown as { statistic?: StudentAttendanceStatistic };
      setClassroomData({ ...data, statistic: envelope.statistic ?? null });

      // Fetch assignments V3 API terpisah
      try {
        const assignmentsRes = await getAssignmentsStudent(String(classroomId));
        const assignmentsData =
          assignmentsRes.data?.data ??
          assignmentsRes.data?.assignments ??
          assignmentsRes.data ??
          [];

        // Fetch submission status for each assignment
        if (Array.isArray(assignmentsData) && assignmentsData.length > 0) {
          const assignmentsWithStatus = await Promise.all(
            assignmentsData.map(async (assignment: ClassroomAssignmentSummary) => {
              // Check sessionStorage cache first for persisted submission status
              const cacheKey = `submission_${classroomId}_${assignment.id}`;
              const cachedSubmission = sessionStorage.getItem(cacheKey);

              // Try API call for fresh data
              try {
                const submissionRes = await getMySubmissionStudent(String(classroomId), String(assignment.id));
                const submissionData = (submissionRes as any).data?.data ?? (submissionRes as any).data;
                if (submissionData && submissionData.submission_id) {
                  // Cache the submission status for persistence
                  sessionStorage.setItem(cacheKey, JSON.stringify({
                    submission_id: submissionData.submission_id,
                    status: submissionData.status,
                    is_uploaded: true,
                  }));
                  return {
                    ...assignment,
                    submission_id: submissionData.submission_id,
                    status: submissionData.status,
                    is_uploaded: true,
                  };
                }
              } catch (apiError) {
                // If API fails, try to use cached data
                if (cachedSubmission) {
                  try {
                    const cachedData = JSON.parse(cachedSubmission);
                    return {
                      ...assignment,
                      submission_id: cachedData.submission_id,
                      status: cachedData.status,
                      is_uploaded: cachedData.is_uploaded,
                    };
                  } catch { }
                }
              }
              // If no API data and no cache, return original (might not be submitted yet)
              return assignment;
            })
          );
          setAssignments(assignmentsWithStatus);
        } else {
          setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);
        }
      } catch (assignmentError) {

        // Fallback ke assignments dari classroom detail jika ada
        setAssignments(data.assignments ?? []);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Detail kelas gagal dimuat. Periksa koneksi dan coba lagi."));
    }
    setIsLoading(false);
  }, [classroomId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    let active = true;
    const fetchPreviewIds = async () => {
      if (!classroomData.courses?.length) return;
      const map: Record<number, number> = {};
      for (const c of classroomData.courses) {
        try {
          const res = await getCourseSections(c.id);
          const sections = res?.sections || [];
          for (const section of sections) {
            if (section.sub_sections?.length > 0) {
              map[c.id] = section.sub_sections[0].id;
              break;
            }
          }
        } catch (e) {

        }
      }
      if (active) setPreviewSubSectionIds(map);
    };
    fetchPreviewIds();
    return () => { active = false; };
  }, [classroomData.courses]);

  return { classroomData, assignments, previewSubSectionIds, isLoading, error, fetchData };
}

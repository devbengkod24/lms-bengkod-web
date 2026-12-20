import { useEffect, useMemo, useState } from "react";
import type { TeachingClassesModel, TeachingView } from "@/features/shared/teaching-dashboard";
import type { LecturerClass } from "../types";
import { loadLecturerClasses, loadLecturerCourses } from "../services/lecturerDashboardService";
import { collectCourses } from "../utils/dashboard";

const pageSize = 3;

export function useTeachingClasses() {
  const [all, setAll] = useState<LecturerClass[]>([]);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [courses, setCourses] = useState<TeachingView["courses"]>([]);
  const [courseStatus, setCourseStatus] = useState<typeof status>("loading");
  const [courseAttempt, setCourseAttempt] = useState(0);
  const visible = useMemo(() => all.slice((page - 1) * pageSize, page * pageSize), [all, page]);

  useEffect(() => {
    let active = true;
    loadLecturerClasses().then(result => {
      if (!active) return;
      setAll(result);
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (status !== "ready") return;
    let active = true;
    // Limit course lookups to the three visible classes and keep partial results.
    Promise.allSettled(visible.map(async item => ({
      name: item.name, courses: await loadLecturerCourses(item.id),
    }))).then(results => {
      if (!active) return;
      setCourses(collectCourses(results.flatMap(result => result.status === "fulfilled" ? [result.value] : [])));
      setCourseStatus(results.some(result => result.status === "rejected") ? "error" : "ready");
    });
    return () => { active = false; };
  }, [visible, status, courseAttempt]);

  function retry() {
    setStatus("loading");
    setAttempt(n => n + 1);
  }
  function retryCourses() {
    if (status === "error") return retry();
    setCourseStatus("loading");
    setCourseAttempt(n => n + 1);
  }

  const classes: TeachingClassesModel = {
    state: status === "ready" ? {
      status, result: { data: visible, meta: { pagination: { total: all.length, total_pages: Math.ceil(all.length / pageSize) } } },
    } : { status },
    page,
    setCurrentPage(next) {
      if (next === page) return;
      setCourseStatus("loading");
      setPage(next);
    },
    retry,
  };
  return { classes, courses, courseStatus: status === "ready" ? courseStatus : status, retryCourses };
}

"use client";

import { useClassroom } from "@/features/student/context/ClassroomContext";
import { getAssignmentPage } from "../services/dashboard";
import { useEffect, useState, type ComponentProps } from "react";
import { assignmentItems, remainingAssignments, type AssignmentItem, type AssignmentGroups } from "../utils/agenda";
import type { DashboardStatistics } from "../components/DashboardHero";
import type { LastStudyItem } from "../components/LastStudy";
import type Informations from "../components/Informations";
import type { ClassroomPage } from "../utils/activeClassrooms";

interface DashboardData {
  statistics?: DashboardStatistics;
  classrooms?: ClassroomPage;
  assignments?: AssignmentGroups;
  last_study_courses?: { data?: LastStudyItem[] };
  informations?: ComponentProps<typeof Informations>["informations"];
}

export function useDashboard() {
  const { classroomRequests: { getDashboard } } = useClassroom();
  const [data, setData] = useState<DashboardData | null>(null);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [items, setItems] = useState<AssignmentItem[]>([]);
  const [incomplete, setIncomplete] = useState(false);
  const [classroomsFailed, setClassroomsFailed] = useState(false);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getDashboard().then(response => {
      if (signal.aborted) return;
      const dashboard: DashboardData = response.data;
      const first = assignmentItems(dashboard.assignments);
      setData(dashboard);
      setItems(first);
      setState("ready");
      const sections = (response as unknown as { meta?: { sections?: Record<string, { ok: boolean }> } }).meta?.sections;
      setClassroomsFailed(sections?.classrooms?.ok === false);
      setIncomplete(sections?.assignments?.ok === false);
      remainingAssignments(dashboard.assignments, getAssignmentPage, signal).then(extra => {
        if (!signal.aborted && extra.length) setItems([...first, ...extra]);
      }).catch(() => { if (!signal.aborted) setIncomplete(true); });
    }).catch(() => { if (!signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [attempt, getDashboard]);

  function retry() {
    setState("loading");
    setAttempt(value => value + 1);
  }

  return { data, state, retry, items, incomplete, classroomsFailed, now };
}

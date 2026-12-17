"use client";

import { getStudentDashboardV3 } from "../services/dashboard";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import type { AssignmentItem } from "../components/Assignments";
import type { DashboardStatistics } from "../components/DashboardHero";
import type { LastStudyItem } from "../components/LastStudy";
import type Informations from "../components/Informations";

interface DashboardData {
  statistics?: DashboardStatistics;
  classrooms?: { data?: ComponentProps<typeof Informations>["classrooms"] };
  assignments?: {
    classroom_assignments?: { data?: AssignmentItem[] };
    course_assignments?: { data?: AssignmentItem[] };
  };
  last_study_courses?: { data?: LastStudyItem[] };
  informations?: ComponentProps<typeof Informations>["informations"];
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getStudentDashboardV3().then(({ data }) => {
      if (!active) return;
      setData(data ?? null);
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setState("loading");
    setAttempt((value) => value + 1);
  }

  return { data, state, retry };
}

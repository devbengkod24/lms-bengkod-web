"use client";

import { useEffect, useMemo, useState } from "react";
import { useClassroom } from "@/features/student/context/ClassroomContext";
import type { ActiveClassroom } from "../../dashboard/utils/activeClassrooms";
import { activeClassroomRows, loadClassroomPages } from "../utils/activeClassroomList";

export function useActiveClassroomList() {
  const { enrolledClassrooms, classroomRequests: { getPage }, history, historyFailed, isLoading, refresh } = useClassroom();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    getPage: typeof getPage;
    attempt: number;
    rows: ActiveClassroom[] | null;
  }>();

  useEffect(() => {
    let active = true;
    loadClassroomPages(getPage).then(rows => {
      if (active) setResult({ getPage, attempt, rows });
    }).catch(() => {
      if (active) setResult({ getPage, attempt, rows: null });
    });
    return () => { active = false; };
  }, [attempt, getPage]);

  const current = result?.getPage === getPage && result.attempt === attempt ? result : undefined;
  const rows = useMemo(() => activeClassroomRows(current?.rows ?? [],
    enrolledClassrooms, history), [current, enrolledClassrooms, history]);
  const state = isLoading || !current ? "loading" : historyFailed || !current.rows ? "error" : "ready";

  function retry() {
    if (historyFailed) void refresh();
    else setAttempt(value => value + 1);
  }

  return { rows, state, retry };
}

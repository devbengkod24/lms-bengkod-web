"use client";

import { useEffect, useState } from "react";
import { getHistoryPage } from "../services/classroom-history";
import type { HistoryClassroom, HistoryOrder } from "../types/classroomHistory";
import { historyResults, loadHistory } from "../utils/history";

export function useClassroomHistory() {
  const [classrooms, setClassrooms] = useState<HistoryClassroom[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<{ query: string; order: HistoryOrder }>({
    query: "", order: "latest",
  });

  useEffect(() => {
    const controller = new AbortController();
    loadHistory(getHistoryPage, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      setClassrooms(data);
      setState("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setState("error");
    });
    return () => controller.abort();
  }, [attempt]);

  function updateFilters(next: Partial<typeof filters>) {
    setFilters(previous => ({ ...previous, ...next }));
    setPage(1);
  }

  function retry() {
    setState("loading");
    setAttempt(value => value + 1);
  }

  const result = historyResults(classrooms, filters.query, filters.order, page);

  return { state, retry, filters, updateFilters, page, setPage, result, total: classrooms.length };
}

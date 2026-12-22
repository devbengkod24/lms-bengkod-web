"use client";

import { useState } from "react";
import { useClassroom } from "@/features/student/context/ClassroomContext";
import type { HistoryOrder } from "../types/classroomHistory";
import { historyResults } from "../utils/history";

export function useClassroomHistory() {
  const { history: classrooms, isLoading, historyFailed, refresh: retry } = useClassroom();
  const state = isLoading ? "loading" : historyFailed ? "error" : "ready";
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<{ query: string; order: HistoryOrder }>({
    query: "", order: "latest",
  });

  function updateFilters(next: Partial<typeof filters>) {
    setFilters(previous => ({ ...previous, ...next }));
    setPage(1);
  }

  const result = historyResults(classrooms, filters.query, filters.order, page);

  return { state, retry, filters, updateFilters, page, setPage, result, total: classrooms.length };
}

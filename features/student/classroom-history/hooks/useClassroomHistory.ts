"use client";

import { getStudentClassroomsHistoryV3 } from "../services/classroom-history";
import { useEffect, useState } from "react";
import type { HistoryClassroom } from "../types/classroomHistory";

export function useClassroomHistory() {
  const [classrooms, setClassrooms] = useState<HistoryClassroom[]>([]);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"default" | "name">("default");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getStudentClassroomsHistoryV3().then(({ data }) => {
      if (!active) return;
      setClassrooms(Array.isArray(data) ? data : []);
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [attempt]);

  const search = query.trim().toLocaleLowerCase("id-ID");
  const matches = classrooms.filter((classroom) => classroom.name.toLocaleLowerCase("id-ID").includes(search));
  if (order === "name") matches.sort((first, second) => first.name.localeCompare(second.name, "id-ID"));

  return { state, query, setQuery, order, setOrder, matches, setState, setAttempt, classrooms };
}

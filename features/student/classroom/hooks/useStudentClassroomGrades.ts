"use client";

import { getGradesByClassroom3 } from "../services/classroom";
import { useEffect, useState } from "react";

export function useStudentClassroomGrades(classroomId: string) {
  const [score, setScore] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");

  useEffect(() => {
    let active = true;
    getGradesByClassroom3(Number(classroomId)).then(({ data }) => {
      if (!active) return;
      const value = data?.score;
      setScore(value == null || !Number.isFinite(Number(value)) ? null : Number(value));
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [classroomId]);

  return { score, state };
}

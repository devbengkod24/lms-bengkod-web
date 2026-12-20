import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { getModuleStudents } from "../services/moduleGradingService";
import type { ModuleType } from "../types/classroomDetail";
import type { GradingContext, ModuleStudentList } from "../types/moduleGrading";
import { showGradingStatus } from "../utils/moduleGrading";

export function useModuleGrading(type: ModuleType) {
  const user = useDashboardRouteRole();
  const query = useSearchParams();
  const assignmentId = query.get("assignmentId") || "";
  const itemType = query.get("itemType") || "section";
  const classroomId = query.get("classroomId") || "";
  const [data, setData] = useState<ModuleStudentList | null>(null);
  const [loading, setLoading] = useState(true);

  const [attempt, retry] = useState(0);

  useEffect(() => {
    if (!assignmentId) {
      if (user === "asisten") setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    getModuleStudents(assignmentId, itemType, classroomId)
      .then(result => { if (active) setData(result); })
      .catch(() => { if (active) setData(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [assignmentId, itemType, classroomId, user, attempt]);

  const context: GradingContext = {
    type, user, classroomId, assignmentId, itemType,
    courseId: query.get("courseId") || data?.course_id || "",
  };
  return {
    title: data?.title,
    failed: !loading && (!assignmentId || !Array.isArray(data?.students)),
    reload: () => retry(n => n + 1),
    context, loading, students: data?.students ?? [],
    hasManualGrading: showGradingStatus(type, data?.builder_fields),
  };
}

export type ModuleGradingModel = ReturnType<typeof useModuleGrading>;

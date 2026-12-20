"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { useWorkspaceLayout } from "@/features/shared/kursus/form-builder/ArticleWorkspace";
import { useCourseMaterial } from "@/features/shared/kursus/form-builder/course-material";
import { useMaterialBreadcrumb, useScreenKey } from "../../hooks/useEditorRoute";
import { FormBuilderScreen } from "./FormBuilderScreen";

export function FormBuilderPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  const { ref, layout } = useWorkspaceLayout();
  const screenKey = useScreenKey(searchParams);
  const courseId = typeof params.id === "string" ? params.id : "";
  const material = useCourseMaterial({
    courseId,
    userRole: useDashboardRouteRole(),
  });
  useMaterialBreadcrumb(courseId, material.state, searchParams);

  return (
    <div ref={ref}>
      <FormBuilderScreen
        key={screenKey}
        layout={layout}
        material={material.state}
        onReloadMaterial={material.reload}
      />
    </div>
  );
}

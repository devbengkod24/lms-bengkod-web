"use client";

import { Suspense } from "react";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { ClassroomManagement } from "@/features/admin/classroom";
import { ClassroomList, useClassroomList } from "@/features/shared/classroom";

export default function ClassroomListPage() {
  return <Suspense fallback={null}><ClassroomListContent /></Suspense>;
}

function ClassroomListContent() {
  const user = useDashboardRouteRole();
  const model = useClassroomList();
  const managementView = model.loading ? user === "admin" || user === "superadmin" : model.access.canManage;
  return managementView ? <ClassroomManagement model={model} /> : <ClassroomList model={model} />;
}

"use client";

import { useParams } from "next/navigation";
import { ClassroomManagement } from "@/features/admin/classroom";
import { ClassroomList, useClassroomList } from "@/features/shared/classroom";

export default function HomeDashboardKelasPage() {
  const { user } = useParams<{ user: string }>();
  const model = useClassroomList();
  // Use the route only for the initial skeleton, before the browser can read cookies.
  const managementView = model.loading ? user === "admin" || user === "superadmin" : model.access.canManage;
  return managementView ? <ClassroomManagement model={model} /> : <ClassroomList model={model} />;
}

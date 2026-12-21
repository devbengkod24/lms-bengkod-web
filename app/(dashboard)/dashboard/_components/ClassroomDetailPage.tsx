"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Cookies from "js-cookie";
import { PremiumLecturerDetail } from "@/features/lecturer/classroom";
import { PremiumAssistantDetail } from "@/features/assistant/classroom";
import { ClassroomDetail, useClassroomDetail } from "@/features/shared/classroom";
import { PremiumAdminDetail, ClassroomHistoryDialogs, useClassroomHistory } from "@/features/admin/classroom";

export default function ClassroomDetailPage() {
  return <Suspense fallback={null}><ClassroomDetailContent /></Suspense>;
}

function ClassroomDetailContent() {
  const { detail: classroomId } = useParams<{ detail: string }>();

  let role_user = Cookies.get("user_role");
  const access = Cookies.get("access_token");
  if (role_user === "superadmin") role_user = "admin";
  const model = useClassroomDetail({ classroomId, role_user, access });
  const history = useClassroomHistory(classroomId, role_user, model.kelas);

  return (
    <ClassroomDetail
      model={model}
      lecturerPremium={<PremiumLecturerDetail model={model} />}
      assistantPremium={<PremiumAssistantDetail model={model} />}
      adminPremium={<PremiumAdminDetail model={model} history={history} />}
      dialogs={<ClassroomHistoryDialogs history={history} />}
    />
  );
}

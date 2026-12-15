"use client";

import { useParams } from "next/navigation";
import { AdminAbsenceView } from "@/features/admin/absence";
import { AbsenceContent } from "@/features/shared/absence";

export default function AbsencePage() {
  const { user } = useParams<{ user: string }>();
  const admin = user === "admin" || user === "superadmin";
  return <AbsenceContent view={admin ? AdminAbsenceView : undefined} />;
}

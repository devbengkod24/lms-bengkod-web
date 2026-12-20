"use client";

import { useParams } from "next/navigation";
import { AbsenceContent, AbsenceManagement } from "@/features/shared/absence";

export default function AbsencePage() {
  const { user } = useParams<{ user: string }>();
  const management = ["admin", "superadmin", "asisten", "dosen"].includes(user);
  return <AbsenceContent view={management ? AbsenceManagement : undefined} />;
}

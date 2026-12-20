"use client";

import { AssistantDashboardContent } from "@/features/assistant/dashboard";
import { LecturerDashboardContent } from "@/features/lecturer/dashboard";
import { DashboardError, DashboardLoading, useTeachingProfile } from "@/features/shared/teaching-dashboard";

export default function TeachingDashboardHome() {
  const { profile, loading } = useTeachingProfile();
  if (loading) return <DashboardLoading />;
  if (profile?.role === "assistant") return <AssistantDashboardContent profile={profile} />;
  if (profile?.role === "lecture") return <LecturerDashboardContent profile={profile} />;
  return <DashboardError label="Profil" retry={() => window.location.reload()} />;
}

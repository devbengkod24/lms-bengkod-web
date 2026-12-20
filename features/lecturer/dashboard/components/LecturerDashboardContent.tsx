"use client";

import { DashboardError, DashboardLoading, TeachingDashboard, type DashboardProfile } from "@/features/shared/teaching-dashboard";
import { useLecturerDashboard } from "../hooks/useLecturerDashboard";
import { useTeachingClasses } from "../hooks/useTeachingClasses";
import { toLecturerDashboard } from "../utils/dashboard";

export function LecturerDashboardContent({ profile }: { profile: DashboardProfile }) {
  const { data, requests, loading, retry } = useLecturerDashboard();
  const { courses, ...panels } = useTeachingClasses();
  if (loading) return <DashboardLoading />;
  if (!data) return <DashboardError label="Dashboard dosen" retry={retry} />;
  return <TeachingDashboard view={toLecturerDashboard(profile, data, requests, courses)} {...panels} />;
}

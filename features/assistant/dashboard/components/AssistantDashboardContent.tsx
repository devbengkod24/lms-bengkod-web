"use client";

import { TeachingDashboard, DashboardLoading, DashboardError, type DashboardProfile } from "@/features/shared/teaching-dashboard";
import { useAssistantDashboard } from "../hooks/useAssistantDashboard";
import { useAssistedClasses } from "../hooks/useAssistedClasses";
import { toAssistantDashboard } from "../utils/dashboard";

export function AssistantDashboardContent({ profile }: { profile: DashboardProfile }) {
  const { data, previewIds, loading, retry } = useAssistantDashboard();
  const classes = useAssistedClasses();
  if (loading) return <DashboardLoading />;
  if (!data) return <DashboardError label="Dashboard asisten" retry={retry} />;
  return <TeachingDashboard view={toAssistantDashboard(profile, data, previewIds)} classes={classes} />;
}

"use client";

import { useDashboardClock } from "@/features/shared/teaching-dashboard";
import { useAssistantDashboard } from "../hooks/useAssistantDashboard";
import type { DashboardProfile } from "../types";
import { toAssistantDashboard } from "../utils/dashboard";
import { Assignments, Meetings } from "./TeachingAgenda";
import { FollowUp } from "./FollowUp";
import { useAssistedClasses } from "../hooks/useAssistedClasses";
import { AssistedClasses } from "./AssistedClasses";
import { Courses } from "./Courses";

const columns = "grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]";

function Greeting({ name }: { name: string }) {
  const { greeting } = useDashboardClock();
  return (
    <header>
      <h1 className="break-words !text-2xl font-semibold leading-8 text-ink">
        {greeting.charAt(0) + greeting.slice(1).toLowerCase()}, {name}
      </h1>
      <p className="mt-1 !text-sm text-muted-foreground">Berikut ringkasan aktivitas kelas yang Anda dampingi.</p>
    </header>
  );
}

function PanelSkeleton({ rows = 1, cover = false }: { rows?: number; cover?: boolean }) {
  return (
    <div aria-hidden="true" className="divide-y divide-line rounded-xl border border-line bg-surface">
      <div className="p-5"><div className="h-4 w-36 rounded bg-line" /></div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3 px-4 py-5">
          <div className={cover ? "aspect-video w-24 rounded-lg bg-line sm:w-36" : "size-9 rounded-full bg-line"} />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-line" />
            <div className="h-3 w-1/2 rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardLoading() {
  return (
    <div role="status" className="space-y-5 motion-safe:animate-pulse">
      <span className="sr-only">Memuat dashboard asisten…</span>
      <div className="h-12 w-2/3 max-w-md rounded-lg bg-line" />
      <div className={columns}>
        <div className="space-y-5">
          <PanelSkeleton />
          <PanelSkeleton rows={2} />
          <PanelSkeleton cover />
        </div>
        <div className="space-y-5">
          <PanelSkeleton rows={3} />
          <PanelSkeleton />
        </div>
      </div>
    </div>
  );
}

export function AssistantDashboardContent({ profile }: { profile: DashboardProfile }) {
  const { data, previewIds, loading, retry } = useAssistantDashboard();
  const classes = useAssistedClasses();
  if (loading) return <DashboardLoading />;
  if (!data) return (
    <div role="alert" className="rounded-xl border border-line bg-surface p-6 text-sm text-ink">
      <p>Dashboard asisten gagal dimuat. Periksa koneksi Anda dan coba lagi.</p>
      <button type="button" onClick={retry} className="mt-4 rounded-lg bg-navy800 px-4 py-2 text-white hover:bg-navy700">
        Coba lagi
      </button>
    </div>
  );

  const view = toAssistantDashboard(profile, data, previewIds);
  return (
    <div className="min-w-0 space-y-5 pb-8">
      <Greeting name={view.header.name} />
      <div className={columns}>
        <div className="min-w-0 space-y-5">
          <Meetings meetings={view.meetings} />
          <Assignments assignments={view.assignments} />
          <Courses courses={view.courses} />
        </div>
        <div className="min-w-0 space-y-5">
          <FollowUp view={view} />
          <AssistedClasses {...classes} />
        </div>
      </div>
    </div>
  );
}

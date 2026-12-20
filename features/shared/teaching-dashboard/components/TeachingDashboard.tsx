"use client";

import { WelcomeBanner } from "./WelcomeBanner";
import type { TeachingView, TeachingClassesModel } from "../types";
import { Assignments, Meetings } from "./TeachingAgenda";
import { FollowUp } from "./FollowUp";
import { TeachingClasses } from "./TeachingClasses";
import { Courses } from "./Courses";

const columns = "grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]";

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
      <span className="sr-only">Memuat dashboard…</span>
      <div className="h-40 w-full rounded-2xl bg-line" />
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

export function DashboardError({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-line bg-surface p-6 text-sm text-ink">
      <p>{label} gagal dimuat. Periksa koneksi Anda dan coba lagi.</p>
      <button type="button" onClick={retry} className="mt-4 rounded-lg bg-navy800 px-4 py-2 text-white hover:bg-navy700">
        Coba lagi
      </button>
    </div>
  );
}

interface Props {
  view: TeachingView;
  classes: TeachingClassesModel;
  courseStatus?: "loading" | "error" | "ready";
  retryCourses?: () => void;
}

export function TeachingDashboard({ view, classes, courseStatus = "ready", retryCourses }: Props) {
  const { rolePath } = view;
  return (
    <div className="min-w-0 space-y-5 pb-8">
      <WelcomeBanner
        view={view}
        activeClasses={classes.state.status === "ready" ? classes.state.result.meta.pagination.total : undefined}
      />
      <div className={columns}>
        <div className="min-w-0 space-y-5">
          <Meetings meetings={view.meetings} rolePath={rolePath} />
          <Assignments assignments={view.assignments} rolePath={rolePath} />
          {courseStatus === "loading" ? <PanelSkeleton cover /> : (
            <Courses courses={view.courses} rolePath={rolePath} retry={courseStatus === "error" ? retryCourses : undefined} />
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <FollowUp view={view} />
          <TeachingClasses {...classes} rolePath={rolePath} />
        </div>
      </div>
    </div>
  );
}

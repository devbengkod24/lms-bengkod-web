"use client";

import { useState } from "react";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import { Skeleton } from "./DashboardCard";
import { DashboardSummary, GreetingBanner } from "./DashboardSummary";
import { LearningPathStats } from "./LearningPathStats";
import { RecentContent } from "./RecentContent";

export function AdminDashboardContent({ userRole = "admin" }: { userRole?: string }) {
  const basePath = `/dashboard/${userRole === "superadmin" ? "superadmin" : "admin"}`;
  const [selectedYear, setSelectedYear] = useState(2026);
  const { dashboardData, loading, loadingChart, chartError, loadYear } = useAdminDashboard(selectedYear);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="w-full h-[108px]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-[118px]" />)}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-[490fr_622fr] gap-4">
          <Skeleton className="h-[447px]" /><Skeleton className="h-[447px]" />
        </div>
      </div>
    );
  }

  if (chartError && !dashboardData) {
    return (
      <div role="alert" className="rounded-xl border border-line bg-white p-6 text-center text-sm text-ink">
        Dashboard gagal dimuat.
        <button type="button" onClick={() => window.location.reload()} className="ml-2 font-semibold text-navy800 underline">
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <GreetingBanner userRole={userRole} selectedYear={selectedYear} setSelectedYear={setSelectedYear} />
      <DashboardSummary dashboardData={dashboardData} basePath={basePath} />
      <div className="grid grid-cols-1 xl:grid-cols-[490fr_622fr] gap-4">
        <RecentContent dashboardData={dashboardData} basePath={basePath} />
        <LearningPathStats
          dashboardData={dashboardData}
          chartError={chartError}
          loadYear={loadYear}
          loadingChart={loadingChart}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
        />
      </div>
    </div>
  );
}

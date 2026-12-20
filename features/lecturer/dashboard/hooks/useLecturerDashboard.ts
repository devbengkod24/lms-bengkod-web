import { useEffect, useState } from "react";
import type { DashboardData } from "@/app/interface/DashBoardDosenAsisten";
import type { PendingRequests } from "../types";
import { loadLecturerDashboard, loadPendingRequests } from "../services/lecturerDashboardService";

export function useLecturerDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [requests, setRequests] = useState<PendingRequests | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([loadLecturerDashboard(), loadPendingRequests().catch(() => null)])
      .then(([dashboard, pending]) => {
        if (!active) return;
        setData(dashboard);
        setRequests(pending);
      })
      .catch(() => { if (active) setData(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setLoading(true);
    setAttempt(previous => previous + 1);
  }
  return { data, requests, loading, retry };
}

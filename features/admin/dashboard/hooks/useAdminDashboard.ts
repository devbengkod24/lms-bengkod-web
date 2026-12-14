import { useEffect, useState } from "react";
import { fetchAdminDashboard } from "../services/dashboardService";
import { createDashboardLoader, type LoadDashboard } from "../services/dashboardRequests";
import type { DashboardData, TrendSeries } from "../types";
import { buildTrendSeries, TAHUN_LIST } from "../utils/charts";

export function useAdminDashboard(selectedYear: number) {
  const [loadYear] = useState(() => createDashboardLoader(fetchAdminDashboard));
  const [state, setState] = useState<{
    loading: boolean;
    loadingChart: boolean;
    chartError: boolean;
    dashboardData: DashboardData | null;
  }>({ loading: true, loadingChart: false, chartError: false, dashboardData: null });

  useEffect(() => {
    let currentYear = true;
    async function fetchData() {
      setState((current) => current.dashboardData ? { ...current, loadingChart: true } : current);
      try {
        const dashboardData = await loadYear(selectedYear);
        if (currentYear) setState({ dashboardData, loading: false, loadingChart: false, chartError: false });
      } catch {
        // Pertahankan data terakhir ketika permintaan gagal.
        if (currentYear) setState((current) => ({ ...current, loading: false, loadingChart: false, chartError: true }));
      }
    }
    void fetchData();
    return () => { currentYear = false; };
  }, [selectedYear, loadYear]);

  return { ...state, loadYear };
}

export function useDashboardTrend(selectedYear: number, enabled: boolean, loadYear: LoadDashboard) {
  const [trenTimeseries, setTrenTimeseries] = useState<TrendSeries | null>(null);
  const [trendError, setTrendError] = useState(false);
  const [loadingTren, setLoadingTren] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let currentYear = true;
    const fetchTrenTimeseries = async () => {
      setLoadingTren(true);
      setTrendError(false);
      try {
        const years = TAHUN_LIST.filter((y) => y <= selectedYear);
        const responses = await Promise.all(years.map(loadYear));
        if (currentYear) setTrenTimeseries(buildTrendSeries(years, responses, selectedYear));
      } catch {
        if (currentYear) setTrendError(true);
      } finally {
        if (currentYear) setLoadingTren(false);
      }
    };
    fetchTrenTimeseries();
    return () => { currentYear = false; };
  }, [enabled, selectedYear, loadYear]);

  return { trenTimeseries, loadingTren, trendError };
}

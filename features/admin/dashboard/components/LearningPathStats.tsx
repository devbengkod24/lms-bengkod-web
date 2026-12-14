import { useState } from "react";
import type { DashboardData } from "../types";
import { useDashboardTrend } from "../hooks/useAdminDashboard";
import type { LoadDashboard } from "../services/dashboardRequests";
import { buildBarCharts } from "../utils/charts";
import { Card, EmptyState, Skeleton, YearDropdown, type YearProps } from "./DashboardCard";
import { TrenChart } from "./TrenChart";
import { VerticalBarChart } from "./VerticalBarChart";

interface LearningPathStatsProps extends YearProps {
  dashboardData: DashboardData | null;
  loadingChart: boolean;
  loadYear: LoadDashboard;
  chartError: boolean;
}

const tabs = {
  Popularitas: "Jumlah kelas terbentuk tiap learning path",
  Sertifikasi: "Jumlah mahasiswa bersertifikat tiap learning path",
  Tren: "Tren jumlah mahasiswa tiap learning path",
};

const emptyTitles = {
  Popularitas: "Belum ada data kelas per learning path",
  Sertifikasi: "Belum ada sertifikat learning path",
  Tren: "Belum ada data tren mahasiswa",
};

function EmptyChart({ tab, year }: { tab: keyof typeof tabs; year: number }) {
  return (
    <div role="status" className="flex min-h-56 flex-col items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-slate-50/80 to-white px-4 py-6 text-center xl:min-h-[19.25rem]">
      <svg aria-hidden="true" viewBox="0 0 144 96" className="mb-2 h-24 w-36" fill="none">
        <ellipse cx="72" cy="47" rx="62" ry="37" fill="#EFF4FF" />
        <ellipse cx="73" cy="84" rx="49" ry="4" fill="#DDE7FB" />
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 33h8m-4-4v8m95-23h10m-5-5v10" stroke="#94B5F8" strokeWidth="2" />
          <rect x="29" y="16" width="82" height="61" rx="9" fill="#fff" stroke="#AEC7F6" strokeWidth="2" />
          <path d="M30 31h80" stroke="#DDE7FB" strokeWidth="2" />
          <path d="M39 24h.1m6 0h.1m6 0h.1" stroke="#83A6ED" strokeWidth="3" />
          <path d="M42 65h49M48 56V46m12 10V40m12 16v-7" stroke="#BBD2FF" strokeWidth="5" />
          <path d="m107 67 15 15" stroke="#1E3A8A" strokeWidth="7" />
          <circle cx="96" cy="56" r="17" fill="#EFF6FF" stroke="#2448B8" strokeWidth="4" />
          <path d="M87 55a9 9 0 0 1 8-8" stroke="#93B8FF" strokeWidth="3" />
        </g>
      </svg>
      <p className="!text-sm font-semibold text-ink">{emptyTitles[tab]}</p>
      <p className="!text-xs leading-5 text-muted-foreground">
        {tab === "Tren" ? `Data hingga ${year} belum tersedia.` : `Data tahun ${year} belum tersedia.`} Coba pilih tahun lain.
      </p>
    </div>
  );
}

export function LearningPathStats({
  dashboardData, loadingChart, chartError, loadYear, ...period
}: LearningPathStatsProps) {
  const [tab, setTab] = useState<keyof typeof tabs>("Popularitas");
  const charts = buildBarCharts(dashboardData);
  const popular = tab === "Popularitas";
  const trend = tab === "Tren";
  const { trenTimeseries, loadingTren, trendError } = useDashboardTrend(period.selectedYear, trend, loadYear);
  const data = popular ? charts.popularitasData : charts.sertifikasiData;
  const loading = loadingChart || (trend && loadingTren);
  const error = trend ? trendError : chartError;

  return (
    <Card
      title="Statistik Learning Path"
      subtitle="Analisis popularitas, sertifikasi & tren mahasiswa"
      action={<YearDropdown {...period} />}
    >
      <div className="flex gap-4 border-b border-line sm:gap-6">
        {(["Popularitas", "Sertifikasi", "Tren"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === tab}
            onClick={() => setTab(key)}
            className="border-b-2 border-transparent pb-2 pt-1 text-xs font-medium text-muted-foreground hover:text-navy800 aria-pressed:border-navy800 aria-pressed:font-semibold aria-pressed:text-navy800 sm:text-[13px]"
          >
            {key}
          </button>
        ))}
      </div>
      <div className="mb-3 mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{tabs[tab]}</span>
        {!trend && !loading && !error && data.length > 0 && (
          <div className="flex gap-3 text-[11px]">
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-navy800" /> Tertinggi</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-blue-300" /> Lainnya</span>
          </div>
        )}
      </div>
      {loading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <EmptyState msg="Statistik gagal dimuat. Pilih ulang tahun atau muat ulang halaman." />
      ) : trend ? (
        trenTimeseries?.top5Lps.length ? <TrenChart {...trenTimeseries} /> : <EmptyChart tab={tab} year={period.selectedYear} />
      ) : data.length ? (
        <VerticalBarChart
          data={data}
          yAxisLabel={popular ? "Jumlah Kelas" : "Jumlah Mahasiswa"}
          maxVal={popular ? charts.popularitasMax : charts.sertifikasiMax}
          valueSuffix={popular ? "" : " mhs"}
        />
      ) : (
        <EmptyChart tab={tab} year={period.selectedYear} />
      )}
    </Card>
  );
}

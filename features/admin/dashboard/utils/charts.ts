import type { DashboardData, TrendSeries, VBarDatum } from "../types";

export const TAHUN_LIST = [2022, 2023, 2024, 2025, 2026];
export const PLOT_H = 265;
export const BLUE_GRADIENT = ["#1E3A8A", "#1D4ED8", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#DBEAFE", "#EFF6FF"];
const barColor = (value: number, max: number) => value === max ? "#1E3A8A" : "#93C5FD";

const getNiceMax = (rawMax: number) => Math.ceil((rawMax * 1.2) / 5) * 5;

export function buildTrendSeries(
  years: number[],
  responses: Pick<DashboardData, "tren">[],
  selectedYear: number,
): TrendSeries {
  const lpSet = new Set<string>();
  const yearMap: Record<number, Record<string, number>> = {};
  responses.forEach((r, i) => {
    const y = years[i];
    yearMap[y] = {};
    (r.tren || []).forEach((lp) => {
      yearMap[y][lp.name] = lp.student_count;
      lpSet.add(lp.name);
    });
  });
  const lastYear = yearMap[selectedYear] || {};
  const top5Lps = [...lpSet]
    .sort((a, b) => (lastYear[b] || 0) - (lastYear[a] || 0))
    .slice(0, 5);
  const rows = years.map((y) => {
    const row: Record<string, number | string> = { tahun: y };
    top5Lps.forEach((lp) => {
      row[lp] = yearMap[y][lp] || 0;
    });
    return row;
  });
  return { rows, top5Lps };
}

export function buildBarCharts(dashboardData: Pick<DashboardData, "popularitas" | "sertifikasi"> | null) {
  const truncate = (s: string) => (s.length > 9 ? s.slice(0, 8) + "…" : s);

  const popularitasRaw = dashboardData?.popularitas || [];
  const popularitasData: VBarDatum[] = [...popularitasRaw]
    .sort((a, b) => b.class_count - a.class_count)
    .map((d, _, sorted) => ({
      nama: truncate(d.name), namaFull: d.name, value: d.class_count, color: barColor(d.class_count, sorted[0].class_count),
    }));
  const popularitasMax = getNiceMax(Math.max(...popularitasRaw.map((d) => d.class_count), 1));

  const sertifikasiRaw = dashboardData?.sertifikasi || [];
  const sertifikasiData: VBarDatum[] = [...sertifikasiRaw]
    .sort((a, b) => b.student_count - a.student_count)
    .map((d, _, sorted) => ({
      nama: truncate(d.name), namaFull: d.name, value: d.student_count, color: barColor(d.student_count, sorted[0].student_count),
    }));
  const sertifikasiMax = getNiceMax(Math.max(...sertifikasiRaw.map((d) => d.student_count), 1));
  return { popularitasData, popularitasMax, sertifikasiData, sertifikasiMax };
}

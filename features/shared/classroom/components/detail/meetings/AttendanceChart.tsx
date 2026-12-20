import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { ClassroomPanelTitle } from "../ClassroomPanelTitle";
import type { MeetingRow } from "../../../utils/meetings";

const AreaChart = dynamic(() => import("react-apexcharts").then(mod => mod.default), { ssr: false });
const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <div className="h-40 rounded-lg bg-canvas motion-safe:animate-pulse" />,
});

interface Props {
  rows: MeetingRow[];
  total: number;
  type: "area" | "bar";
}

export function AttendanceChart({ rows, total, type }: Props) {
  const data = rows.map(row => row.attended);
  const categories = rows.map(({ meeting }) => `P${meeting.week}`);
  return (
    <section className="min-w-0 rounded-xl border border-line p-4 sm:p-5">
      <ClassroomPanelTitle title="Statistik Kehadiran" />
      {type === "area" ? (
        rows.length ? (
          <AreaChart type="area" height={142} series={[{ name: "Kehadiran", data }]}
            options={{
              chart: { toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "inherit" },
              colors: ["#1E3A8A"], stroke: { width: 2, curve: "straight" },
              fill: { type: "gradient", gradient: { opacityFrom: 0.24, opacityTo: 0 } },
              markers: { size: 4, colors: ["#fff"], strokeColors: "#1E3A8A" },
              dataLabels: { enabled: true, offsetY: -7, background: { enabled: false }, style: { fontSize: "12px" } },
              grid: { borderColor: "#E2E6EE" }, yaxis: { decimalsInFloat: 0, tickAmount: 3 },
              xaxis: { categories, labels: { hideOverlappingLabels: true } },
            }} />
        ) : <p className="grid min-h-32 place-items-center text-center !text-sm text-muted-foreground">Statistik akan muncul setelah pertemuan pertama.</p>
      ) : <AttendanceBars rows={rows} total={total} data={data} categories={categories} />}
    </section>
  );
}

interface BarsProps extends Omit<Props, "type"> {
  categories: string[];
  data: (number | null)[];
}

function AttendanceBars({ rows, total, data, categories }: BarsProps) {
  const recorded = data.filter((value): value is number => value != null);
  const maximum = Math.max(total, 1, ...recorded);
  const step = Math.ceil(maximum / 4);
  const ticks = Math.ceil(maximum / step);
  const options: ApexOptions = {
    chart: {
      type: "bar", fontFamily: "inherit", parentHeightOffset: 0,
      toolbar: { show: true, tools: { download: true } },
      zoom: { enabled: false },
    },
    colors: ["#1E3A8A"],
    plotOptions: { bar: { borderRadius: 4, columnWidth: "42%", dataLabels: { position: "top" } } },
    grid: { borderColor: "#E2E8F0", strokeDashArray: 4, padding: { top: 12 } },
    dataLabels: {
      enabled: rows.length <= 10, offsetY: -18,
      style: { colors: ["#1E3A8A"], fontSize: "12px" },
      formatter: (value, context) => data[context.dataPointIndex] == null ? "" : String(value),
    },
    xaxis: {
      categories,
      axisTicks: { show: false }, axisBorder: { show: false },
    },
    yaxis: { min: 0, max: ticks * step, tickAmount: ticks, decimalsInFloat: 0 },
    tooltip: {
      x: { formatter: (_, context) => `Pertemuan ${rows[context.dataPointIndex].meeting.week}` },
      y: { formatter: value => value == null ? "—" : `${value} mahasiswa` },
    },
  };

  if (!recorded.length) {
    return (
      <p className="grid min-h-36 place-items-center text-center !text-sm text-muted-foreground">
        {rows.length ? "Statistik akan tersedia saat pertemuan dimulai." : "Belum ada data kehadiran."}
      </p>
    );
  }

  return (
    <>
      <Chart options={options} series={[{ name: "Hadir", data }]} type="bar" height={160} />
      <p className="!text-xs text-muted-foreground">
        {recorded.every(value => value === 0)
          ? "Belum ada mahasiswa tercatat hadir pada sesi hingga hari ini."
          : "Jumlah mahasiswa hadir per pertemuan."}
      </p>
    </>
  );
}

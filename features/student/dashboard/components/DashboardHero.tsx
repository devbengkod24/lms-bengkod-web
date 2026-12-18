import { RiAwardLine, RiBookOpenLine, RiFileList3Line, RiRoadMapLine } from "@remixicon/react";
import { useDashboardGreeting } from "../hooks/useDashboardGreeting";

export interface DashboardStatistics {
  classroom_count: number;
  certificate_count: number;
  assignment_count: number;
  learning_path_count: number;
}

export function DashboardHero({ statistics }: { statistics?: DashboardStatistics }) {
  const { name } = useDashboardGreeting();
  const metrics = [
    ["Kelas aktif", statistics?.classroom_count, RiBookOpenLine, "bg-navy50 text-navy800"],
    ["Learning Path", statistics?.learning_path_count, RiRoadMapLine, "bg-violet-50 text-violet-700"],
    ["Tugas aktif", statistics?.assignment_count, RiFileList3Line, "bg-amber-50 text-amber-800"],
    ["Sertifikat", statistics?.certificate_count, RiAwardLine, "bg-emerald-50 text-emerald-700"],
  ] as const;

  return (
    <header className="space-y-4">
      <h1 className="!text-2xl font-semibold leading-8 text-ink [overflow-wrap:anywhere]">Selamat datang, {name || "Mahasiswa"} <span aria-hidden="true">👋</span></h1>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {metrics.map(([label, count, Icon, tone]) => (
          <div key={label} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface p-3 sm:gap-4 sm:p-4">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg sm:size-11 sm:rounded-xl ${tone}`}>
              <Icon aria-hidden="true" className="size-5 sm:size-6" />
            </span>
            <div><dt className="text-[13px] font-medium text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-bold leading-8 tabular-nums text-ink">{count ?? "—"}</dd>
            </div>
          </div>
        ))}
      </dl>
    </header>
  );
}

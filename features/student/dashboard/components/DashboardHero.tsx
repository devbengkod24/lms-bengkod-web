import { StudentMetrics } from "@/features/student/dashboard-ui";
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
    ["Kelas aktif", statistics?.classroom_count, "kelas"],
    ["Learning Path", statistics?.learning_path_count, "jalur"],
    ["Tugas aktif", statistics?.assignment_count, "tugas"],
    ["Sertifikat", statistics?.certificate_count, "sertifikat"],
  ] as const;

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="space-y-2 p-5 sm:p-6">
        <span className="inline-flex rounded-full border border-navy100 bg-navy50 px-3 py-0.5 text-xs font-semibold text-navy800">
          {new Date().toLocaleDateString("id-ID", { dateStyle: "full", timeZone: "Asia/Jakarta" })}
        </span>
        <h1 className="text-2xl font-semibold leading-8 text-ink">{name ? `Halo, ${name}` : "Halo, Mahasiswa"}</h1>
        <p className="text-sm text-muted-foreground">
          {statistics
            ? `Anda memiliki ${statistics.assignment_count} tugas aktif. Pantau kelas dan lanjutkan belajar dari aktivitas terakhir.`
            : "Pantau kelas, tugas, dan progres belajar Anda."}
        </p>
      </div>
      <StudentMetrics variant="dashboard" className="border-t border-slate-100">
        {metrics.map(([label, value, unit]) => (
          <div key={label} className="my-3 px-5 before:left-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd data-statistic className="mt-1 font-semibold text-ink">{value == null ? "—" : `${value} ${unit}`}</dd>
          </div>
        ))}
      </StudentMetrics>
    </section>
  );
}

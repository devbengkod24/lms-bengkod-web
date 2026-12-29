import { RiAwardLine, RiBookOpenLine, RiListCheck3, RiRoadMapLine } from "@remixicon/react";
import { useDashboardGreeting } from "../hooks/useDashboardGreeting";

export interface DashboardStatistics {
  classroom_count: number;
  certificate_count: number;
  assignment_count: number;
  learning_path_count: number;
}

export function DashboardHero({ statistics }: { statistics?: DashboardStatistics }) {
  const { name } = useDashboardGreeting();
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const metrics = [
    ["Kelas aktif", statistics?.classroom_count, RiBookOpenLine],
    ["Learning Path", statistics?.learning_path_count, RiRoadMapLine],
    ["Tugas aktif", statistics?.assignment_count, RiListCheck3],
    ["Sertifikat", statistics?.certificate_count, RiAwardLine],
  ] as const;

  return (
    <header className="space-y-4 xl:space-y-6 2xl:space-y-8">
      <section className="relative isolate flex min-h-[108px] flex-wrap items-center justify-between gap-3 overflow-hidden rounded-xl border border-navy100 bg-gradient-to-r from-white via-[#f2f6ff] to-[#dbeafe] px-5 py-4 sm:px-6">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 -z-10 w-[54%] bg-cover bg-center opacity-[0.15]"
          style={{ backgroundImage: "url('/img/h6-large.png')", maskImage: "linear-gradient(to right, transparent, black)" }}
        />
        <div className="absolute inset-y-5 left-0 w-1 rounded-r bg-navy800" />
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy800">{today}</span>
          <h1 className="mt-1 !text-xl font-bold leading-tight text-ink [overflow-wrap:anywhere]">
            Selamat datang, {name || "Mahasiswa"}
          </h1>
          <p className="mt-1 !text-[12.5px] leading-[19px] text-slate-600">
            Pantau kelas, tugas, dan progres belajarmu dari satu tempat.
          </p>
        </div>
      </section>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:gap-6 2xl:gap-8">
        {metrics.map(([label, count, Icon]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 sm:p-4 xl:gap-4 xl:p-5 2xl:p-6">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-navy800 sm:size-6" />
            <div><dt className="text-sm xl:text-base font-medium text-muted-foreground">{label}</dt>
              <dd className="text-[28px] leading-8 xl:text-3xl font-bold tabular-nums text-ink">{count ?? "—"}</dd>
            </div>
          </div>
        ))}
      </dl>
    </header>
  );
}

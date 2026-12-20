import { Avatar, AvatarFallback, AvatarImage } from "@/features/shared/ui";
import { useDashboardClock } from "../hooks/useDashboardClock";
import type { TeachingView } from "../types";

export function WelcomeBanner({ view, activeClasses }: { view: TeachingView; activeClasses?: number }) {
  const { greeting, date } = useDashboardClock();
  const { name, image, initials } = view.header;
  const photo = image?.trim();
  const lecturer = view.rolePath === "dosen";
  const summary = [
    { label: "Kelas Aktif", count: activeClasses },
    { label: "Tugas Terdekat", count: view.assignments.length },
    { label: "Izin Menunggu", count: view.waitingCount },
  ];

  return (
    <header className="grid min-h-36 items-center gap-5 rounded-2xl border border-line bg-white px-5 py-6 sm:px-7 xl:min-h-40 xl:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        {lecturer && (
          <Avatar className="size-14 shrink-0 ring-4 ring-white sm:size-16" aria-hidden>
            {photo && <AvatarImage key={photo} src={photo} alt="" className="object-cover" />}
            <AvatarFallback className="bg-navy800 text-lg font-semibold text-white">{initials}</AvatarFallback>
          </Avatar>
        )}
        <div className="min-w-0">
          {lecturer && (
            <p className="mb-1.5 !text-[13px] font-medium tabular-nums text-navy800">
              {date}
            </p>
          )}
          <h1 className="!text-xl font-bold !leading-tight tracking-tight text-navy950 [overflow-wrap:anywhere] sm:!text-2xl">
            {greeting.charAt(0) + greeting.slice(1).toLowerCase()}{name && `, ${name}`}
          </h1>
          <p className="mt-2 !text-sm leading-5 text-slate-600">
            Berikut ringkasan aktivitas kelas yang Anda {lecturer ? "ampu" : "dampingi"}.
          </p>
        </div>
      </div>
      <dl aria-label="Ringkasan aktivitas" className="grid grid-cols-3 divide-x divide-line border-t border-line pt-4 text-center xl:border-t-0 xl:pt-0">
        {summary.map(({ label, count }) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-1 px-1 sm:px-4">
            <dt className="text-xs font-medium text-muted-foreground sm:text-[13px]">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums text-navy800">
              {count ?? <span aria-label="Data belum tersedia">—</span>}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

import Link from "next/link";
import { RiBookOpenLine, RiGraduationCapLine, RiMap2Line, RiStackLine } from "@remixicon/react";
import type { DashboardData } from "../types";
import { YearDropdown, type YearProps } from "./DashboardCard";

export function GreetingBanner({ userRole, ...period }: YearProps & { userRole: string }) {
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <section className="relative isolate flex min-h-[108px] flex-wrap items-center justify-between gap-3 overflow-hidden rounded-xl border border-navy100 bg-gradient-to-r from-white via-[#f2f6ff] to-[#dbeafe] px-5 py-4 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 w-[54%] bg-cover bg-center opacity-[0.15]"
        style={{ backgroundImage: "url('/img/h6-large.png')", maskImage: "linear-gradient(to right, transparent, black)" }}
      />
      <div className="absolute inset-y-5 left-0 w-1 rounded-r bg-navy800" />
      <div className="min-w-0">
        <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy800">{today}</span>
        <h1 className="mt-1 !text-xl font-bold leading-tight text-ink">
          Selamat datang, {userRole === "superadmin" ? "Superadmin" : "Admin"}
        </h1>
        <p className="mt-1 !text-[12.5px] leading-[19px] text-slate-600">
          Kelola kelas, kursus, learning path, pengguna, dan aktivitas LMS dari satu tempat.
        </p>
      </div>
      <YearDropdown {...period} banner />
    </section>
  );
}

const metrics = [
  {
    key: "total_students", label: "Total Mahasiswa", caption: "Mahasiswa terdaftar", path: "pengguna/mahasiswa",
    Icon: RiGraduationCapLine, accent: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  {
    key: "total_courses", label: "Total Kursus", caption: "Kursus dalam katalog", path: "kursus",
    Icon: RiStackLine, accent: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  {
    key: "total_learning_paths", label: "Learning Path", caption: "Jalur pembelajaran", path: "learning-path",
    Icon: RiMap2Line, accent: "bg-orange-50 text-orange-700 ring-orange-100",
  },
  {
    key: "active_classes", label: "Kelas Aktif", caption: "Sedang berlangsung", path: "kelas",
    Icon: RiBookOpenLine, accent: "bg-teal-50 text-teal-700 ring-teal-100",
  },
] as const;

interface SummaryProps {
  dashboardData: DashboardData | null;
  basePath: string;
}

export function DashboardSummary({ dashboardData, basePath }: SummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:gap-4">
      {metrics.map(({ key, label, caption, path, Icon, accent }) => (
        <Link
          key={key}
          href={`${basePath}/${path}`}
          className="group flex min-h-[122px] min-w-0 flex-col justify-between gap-1 rounded-xl border border-line bg-white p-3 transition-colors hover:border-blue-300 focus-visible:ring-2 focus-visible:ring-navy700 sm:px-[18px] sm:py-4"
        >
          <div className="flex items-center justify-between gap-1 text-xs font-medium text-slate-600 sm:text-[13px]">
            {label}
            <span className={`grid size-8 shrink-0 place-items-center rounded-xl ring-1 ring-inset sm:size-10 ${accent}`}>
              <Icon aria-hidden="true" className="size-[19px] sm:size-[22px]" />
            </span>
          </div>
          <strong className="break-words text-2xl leading-8 tracking-tight tabular-nums text-ink group-hover:text-navy800 sm:text-[28px]">
            {dashboardData?.cards[key]?.toLocaleString("id-ID") ?? "—"}
          </strong>
          <span className="text-[11px] leading-4 text-muted-foreground">{caption}</span>
        </Link>
      ))}
    </div>
  );
}

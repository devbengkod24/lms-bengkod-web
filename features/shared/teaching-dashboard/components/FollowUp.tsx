import Link from "next/link";
import { useState } from "react";
import { RiArrowRightSLine } from "@remixicon/react";
import { useDashboardPage } from "../hooks/useDashboardPage";
import type { TeachingView } from "../types";
import { PageControls } from "./PageControls";

const tabs = [
  { key: "attention", label: "Tugas", empty: "Tidak ada laporan tugas yang perlu ditindaklanjuti." },
  { key: "waiting", label: "Izin", empty: "Tidak ada pengajuan izin yang menunggu verifikasi." },
  { key: "absences", label: "Alpha", empty: "Tidak ada laporan alpha." },
] as const;

type Tab = (typeof tabs)[number]["key"];

function lecturerReport(view: TeachingView, tab: Tab) {
  if (tab === "absences") return "Rincian alpha belum tersedia di dashboard dosen.";
  if (tab === "waiting" && view.waitingCount == null) return "Daftar izin gagal dimuat. Buka halaman Absensi untuk memeriksanya.";
  if (tab === "waiting") return view.waitingCount
    ? `${view.waitingCount} pengajuan izin menunggu verifikasi. Buka daftar absensi untuk memeriksanya.`
    : "Tidak ada izin yang menunggu verifikasi.";
  return view.assignmentCount ? `${view.assignmentCount} tugas menunggu penilaian.` : "Tidak ada tugas yang menunggu penilaian.";
}

function reportRows(view: TeachingView, tab: Tab) {
  if (tab === "waiting") return view.waiting.map(item => ({
    name: item.student_name || "-", detail: item.classroom_name, status: "Menunggu verifikasi",
  }));
  if (tab === "absences") return view.absences.map(item => ({
    name: item.name || "-", detail: item.detail, status: `${item.count}× alpha`,
  }));
  return view.attention.map(item => ({
    name: item.name, detail: item.detail, status: `${item.count} belum mengumpulkan`,
  }));
}

export function FollowUp({ view }: { view: TeachingView }) {
  const [active, setActive] = useState<Tab>("attention");
  const { rows, pagination } = useDashboardPage(reportRows(view, active), 3);
  const counts = {
    attention: view.assignmentCount ?? view.attention.length,
    waiting: view.waitingCount,
    absences: view.rolePath === "dosen" ? null : view.absences.length,
  };
  const current = tabs.find(tab => tab.key === active)!;

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <h2 className="!text-base font-semibold text-ink">Perlu Perhatian</h2>
        {active === "waiting" && (
          <Link href={`/dashboard/${view.rolePath}/absensi`} className="inline-flex items-center gap-1 rounded text-[13px] font-semibold text-navy800 hover:underline focus-visible:ring-2">
            Lihat Semua <RiArrowRightSLine aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
      <div role="group" aria-label="Jenis laporan" className="mx-4 mt-3 flex gap-0.5 rounded-lg bg-canvas p-1">
        {tabs.map(({ key, label }) => (
          <button type="button" key={key} aria-pressed={key === active}
            onClick={() => {
              if (active === key) return;
              setActive(key);
              pagination.setCurrentPage(1);
            }}
            className={`flex min-h-9 flex-1 flex-wrap items-center justify-center gap-x-1 rounded-md text-[13px] font-medium focus-visible:ring-2 focus-visible:ring-navy700 ${key === active
              ? "bg-surface font-semibold text-navy800 ring-1 ring-line" : "text-muted-foreground hover:text-navy800"}`}>
            {label}
            {counts[key] != null && (
              <span className={`rounded px-1.5 py-0.5 text-[11px] tabular-nums ${key === active ? "bg-navy50" : ""}`}>
                {counts[key]}
              </span>
            )}
          </button>
        ))}
      </div>
      {rows.length ? (
        <ul aria-label={current.label} className="mx-4 mt-1 divide-y divide-line">
          {rows.map(({ name, detail, status }, index) => (
            <li key={`${name}-${detail}-${index}`} className="flex items-start gap-3 py-3.5">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-navy50 text-xs font-semibold text-navy800">
                {name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}
              </span>
              <div className="min-w-0 break-words">
                <p className="!text-sm font-semibold text-ink">{name}</p>
                <p className="mt-0.5 !text-[13px] text-muted-foreground">{detail}</p>
                <p className={`mt-1 !text-xs font-medium ${active === "waiting" ? "text-warning" : "text-danger"}`}>{status}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="px-4 py-5 text-center !text-sm text-muted-foreground">{view.rolePath === "dosen" ? lecturerReport(view, active) : current.empty}</p>
      )}
      <PageControls label={`Halaman ${current.label}`} {...pagination} />
    </section>
  );
}

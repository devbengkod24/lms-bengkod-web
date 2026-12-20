import { useState } from "react";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useDashboardPage } from "../hooks/useDashboardPage";
import Link from "next/link";
import { Skeleton } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

type AttendanceProps = Pick<TeachingDashboardProps, "loading" | "rolePath" | "waiting" | "waitingCount" | "absences">;

export function AttendanceReport({ loading, rolePath, waiting, waitingCount, absences }: AttendanceProps) {
  const [activeTab, setTab] = useState<"izin" | "alpha">("izin");
  const { rows: dataLaporanAlpha, pagination } = useDashboardPage(absences, 3);
  function setActiveTab(tab: typeof activeTab) {
    if (tab !== activeTab) pagination.setCurrentPage(1);
    setTab(tab);
  }
  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
    >
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-gray-900">Kehadiran</p>
          </div>
        </div>

        {/* tab toggle */}
        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-full sm:w-auto sm:ml-auto">
          <button
            onClick={() => setActiveTab("izin")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeTab === "izin" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === "izin" ? "bg-blue-500" : "bg-gray-400"}`} />
            Menunggu Izin
            <span className="bg-blue-100 text-blue-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              {loading ? <Skeleton className="h-3 w-4" /> : waitingCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("alpha")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${activeTab === "alpha" ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === "alpha" ? "bg-orange-400" : "bg-gray-400"}`} />
            Alpha
            <span className="bg-orange-100 text-orange-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              {loading ? <Skeleton className="h-3 w-4" /> : absences.length}
            </span>
          </button>
        </div>
      </div>

      {/* tab content */}
      {activeTab === "izin" ? (
        <>
          <div className="divide-y divide-gray-50 flex-grow">
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              ))
            ) : waiting.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10"><svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg><p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p></div>
            ) : waiting.slice(0, 3).map((m, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-[12px] font-bold text-blue-600">{m.student_name?.split(" ")?.slice(0, 2)?.map((w: string) => w[0])?.join("")?.toUpperCase() || "?"}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-800 truncate">{m.student_name || "-"}</p>
                    <p className="text-[11px] text-gray-400">{m.classroom_name}</p>
                  </div>
                </div>
            ))}
          </div>

          {/* footer */}
          <div className="flex items-center justify-end py-3 px-5 border-t border-gray-100 bg-gray-50/60 flex-shrink-0">
            <Link href={`./${rolePath}/absensi`} className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Lihat Semua <span>›</span>
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="divide-y divide-gray-50 min-h-[180px] flex-grow">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="w-10 h-8 flex-shrink-0" />
                </div>
              ))
            ) : dataLaporanAlpha.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10">
                <svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                </svg>
                <p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p>
              </div>
            ) : dataLaporanAlpha.map((m, i) => {
              const { name: studentName, count: alphaCount } = m;
              const initialsAlpha = studentName ? studentName.split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase() : "AA";
              return (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-[12px] font-bold text-orange-600">{initialsAlpha}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-800 truncate">{studentName || "-"}</p>
                    <p className="text-[11px] text-gray-400">{m.detail}</p>
                  </div>
                  <div className="text-center flex-shrink-0">
                    <p className="text-[14px] font-bold text-orange-500">{alphaCount}×</p>
                    <p className="text-[10px] text-gray-400">Alpha</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4 py-2 border-t border-gray-100">
            <Pagination {...pagination} />
          </div>
        </>
      )}
    </div>
  );
}

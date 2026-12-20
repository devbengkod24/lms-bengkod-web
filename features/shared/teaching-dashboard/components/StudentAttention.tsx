import Pagination from "@/features/shared/components/PaginationCustom";
import { useDashboardPage } from "../hooks/useDashboardPage";
import { Skeleton } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

export function StudentAttention({ loading, attention }: Pick<TeachingDashboardProps, "loading" | "attention">) {
  const { rows, pagination } = useDashboardPage(attention, 3);
  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
    >
      {/* header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-gray-900">Tugas</p>
        </div>
        <span className="flex-shrink-0 text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100">
          {loading ? <Skeleton className="h-4 w-16" /> : `${attention.length} Mahasiswa`}
        </span>
      </div>

      {/* list */}
      <div className="divide-y divide-gray-50">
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
        ) : attention.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <svg className="mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="23" y1="11" x2="17" y2="11" />
              <line x1="20" y1="8" x2="20" y2="14" />
            </svg>
            <p className="text-[12px] text-gray-400">Tidak ada mahasiswa</p>
          </div>
        ) : (
          rows.map((m, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5">
              <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <span className="text-[12px] font-bold text-red-600">{m.initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-800 truncate">{m.name}</p>
                <p className="text-[11px] text-gray-400">{m.detail}</p>
              </div>
              <div className="text-center flex-shrink-0">
                <p className="text-[14px] font-bold text-red-500">{m.count}</p>
                <p className="text-[10px] text-gray-400">{m.label}</p>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="px-4 py-2 border-t border-gray-100">
        <Pagination {...pagination} />
      </div>
    </div>
  );
}

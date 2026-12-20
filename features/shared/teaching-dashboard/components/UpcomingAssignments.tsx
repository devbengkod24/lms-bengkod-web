import { formatDateTime } from "@/app/lib/formatDate";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useDashboardPage } from "../hooks/useDashboardPage";
import Link from "next/link";
import { Skeleton, EyeIcon } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

export function UpcomingAssignments({ loading, rolePath, assignments }: Pick<TeachingDashboardProps, "loading" | "rolePath" | "assignments">) {
  const { rows: currentDataTask, pagination } = useDashboardPage(assignments, 4);
  return (
    <div
      className="bg-white min-h-[340px] rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
    >
      <div className="p-5 pb-4">
        <p className="text-[15px] font-semibold text-gray-900">List Penugasan Terdekat</p>
        <p className="text-[12px] text-gray-400 mt-0.5">Lihat penugasan terdekat</p>
      </div>

      <div className="px-5 flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <table className="w-full text-sm text-left text-gray-500 rounded-md overflow-hidden">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr className="text-center">
              <th className="px-3 py-3 text-start font-medium text-xs">Kelas</th>
              <th className="px-3 py-3 font-medium text-xs">Deadline</th>
              <th className="px-3 py-3 font-medium text-xs text-center">Terkumpul</th>
              <th className="px-3 py-3 font-medium text-xs text-center">Lihat</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b">
                  <td className="px-3 py-3"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-3 py-3"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-3 py-3 text-center"><Skeleton className="h-5 w-12 mx-auto rounded-full" /></td>
                  <td className="px-3 py-3 text-center"><Skeleton className="h-7 w-7 mx-auto rounded-lg" /></td>
                </tr>
              ))
            ) : currentDataTask.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center">
                  <svg className="mx-auto mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                  <p className="text-[12px] text-gray-400">Tidak ada penugasan terdekat</p>
                </td>
              </tr>
            ) : (
              currentDataTask.map((task, i) => (
                <tr key={i} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-4 whitespace-nowrap">
                    <p className="text-[13px] font-semibold text-gray-800">{task.classroom}</p>
                    <p className="text-[11px] text-gray-400 max-w-[140px] truncate mt-0.5">{task.title}</p>
                  </td>
                  <td className="px-3 py-4">
                    <p className="text-[12px] text-gray-700 font-medium">{formatDateTime(task.deadline).split(" ")[0]}</p>
                    <p className="text-[11px] text-gray-400">{formatDateTime(task.deadline).split(" ").slice(1).join(" ")}</p>
                  </td>
                  <td className="px-3 py-4 text-center">
                    {(() => {
                      const submitted = task.student.total_submitted ?? 0;
                      const total = task.student.student_need_to_submit ?? 0;
                      const progress = total > 0 ? (submitted / total) * 100 : 0;
                      return (
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${progress === 100
                                ? "bg-green-500"
                                : progress > 0
                                  ? "bg-yellow-500"
                                  : "bg-gray-300"
                                }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-gray-600 font-medium whitespace-nowrap">
                            {submitted} / {total}
                          </span>
                        </div>
                      );
                    })()}
                  </td>
                  <td className="px-3 py-4 text-center">
                    <Link
                      href={{
                        pathname: `/dashboard/${rolePath}/kelas/${task.id}/penilaian`,
                        query: {
                          idClassroom: task.classroom_id,
                          idAssignment: task.id,
                          deadlineTask: task.deadline,
                        },
                      }}
                    >
                      <button className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center mx-auto transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <EyeIcon />
                      </button>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2 border-t border-gray-100 mt-auto">
        <Pagination {...pagination} />
      </div>
    </div>
  );
}

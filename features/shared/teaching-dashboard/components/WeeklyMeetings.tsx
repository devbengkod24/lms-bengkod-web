import { formatTimeRange } from "@/app/lib/formatDate";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useDashboardPage } from "../hooks/useDashboardPage";
import Link from "next/link";
import { Skeleton, EyeIcon } from "./DashboardElements";
import type { TeachingDashboardProps } from "../types";

export function WeeklyMeetings({ loading, rolePath, meetings }: Pick<TeachingDashboardProps, "loading" | "rolePath" | "meetings">) {
  const { rows: currentData, pagination } = useDashboardPage(meetings, 5);
  return (
    <div
      className="bg-white min-h-[340px] rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
    >
      <div className="p-5 pb-4">
        <p className="text-[15px] font-semibold text-gray-900">Pertemuan Minggu Ini</p>
        <p className="text-[12px] text-gray-400 mt-0.5">Lihat pertemuan minggu ini</p>
      </div>

      <div className="px-5 flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <table className="w-full text-sm text-left text-gray-500 rounded-md overflow-hidden">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr className="text-center">
              <th className="px-3 py-3 text-start font-medium text-xs">Kelas</th>
              <th className="px-3 py-3 text-center font-medium text-xs">Ruang</th>
              <th className="px-3 py-3 text-center font-medium text-xs">Pertemuan</th>
              <th className="px-3 py-3 text-center font-medium text-xs">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b">
                  <td className="px-3 py-3"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12 mx-auto" /></td>
                  <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                  <td className="px-3 py-3 text-center"><Skeleton className="h-7 w-7 mx-auto rounded-lg" /></td>
                </tr>
              ))
            ) : currentData.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center">
                  <svg className="mx-auto mb-2 opacity-25" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                  <p className="text-[12px] text-gray-400">Tidak ada pertemuan minggu ini</p>
                </td>
              </tr>
            ) : (
              currentData.map((item, i) => (
                <tr key={i} className="border-b hover:bg-gray-50 text-center transition-colors">
                  <th scope="row" className="px-3 py-4 text-start whitespace-nowrap">
                    <p className="text-[13px] font-semibold text-gray-800">{item.classroom}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 font-normal">
                      {item.day} jam {formatTimeRange(item.time)}
                    </p>
                  </th>
                  <td className="px-3 py-4">
                    <span className="inline-block bg-blue-50 text-blue-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                      {item.room}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="inline-block bg-gray-100 text-gray-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                      Pertemuan {item.meet}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <Link href={`./${rolePath}/kelas/${item.classroom_id}/${item.id}`}>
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

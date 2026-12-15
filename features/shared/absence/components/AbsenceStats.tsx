import type { absenceTotals } from "../utils/absence";

export function AbsenceStats({ totalAll, totalMenunggu, totalApproved, totalRejected }: ReturnType<typeof absenceTotals>) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">

      <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, #1D4ED8, #06B6D4)" }}
        />
        <div className="w-12 h-12 rounded-[9px] bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
            <path d="M9 12h6" />
            <path d="M9 16h6" />
          </svg>
        </div>
        <div>
          <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
            {totalAll}
          </p>
          <p className="text-xs text-[#7A85A3] mt-1">Total Pengajuan</p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, #F59E0B, #FCD34D)" }}
        />
        <div className="w-12 h-12 rounded-[9px] bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div>
          <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
            {totalMenunggu}
          </p>
          <p className="text-xs text-[#7A85A3] mt-1">Menunggu</p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, #10B981, #34D399)" }}
        />
        <div className="w-12 h-12 rounded-[9px] bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div>
          <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
            {totalApproved}
          </p>
          <p className="text-xs text-[#7A85A3] mt-1">Diterima</p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: "linear-gradient(90deg, #EF4444, #F87171)" }}
        />
        <div className="w-12 h-12 rounded-[9px] bg-red-50 text-red-600 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <div>
          <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
            {totalRejected}
          </p>
          <p className="text-xs text-[#7A85A3] mt-1">Ditolak</p>
        </div>
      </div>
    </div>
  );
}

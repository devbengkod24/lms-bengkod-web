import type { Absence, AbsenceActions } from "../types";

interface Props extends AbsenceActions {
  izin: Absence;
  index: number;
}

export function AbsenceRow({ izin, index, openModalForApproval, openModalForRejection }: Props) {
  return (
    <tr
      className="border-b border-gray-100 hover:bg-[#F7F9FF] transition-colors duration-100"
    >
      <td className="px-6 py-4 text-sm text-[#888888] w-16">
        {index + 1}
      </td>
      <td className="px-6 py-4 min-w-[200px]">
        <div className="text-sm flex flex-col gap-1">
          <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
            {izin.student?.name}
          </p>
          <p className="text-[#888888] whitespace-normal">
            {izin.student?.identity_code}
          </p>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-[#888888] min-w-[150px] whitespace-normal break-words">
        {izin.presence?.classroom_name}
      </td>
      <td className="px-4 py-4 text-center min-w-[150px]">
        <div className="flex flex-col items-center gap-1">
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
            Pertemuan {izin.presence.week}
          </span>
          <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
            {izin.approve_changed_at_formatted}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-[#888888] min-w-[150px] whitespace-normal break-words">
        {izin.notes}
      </td>
      <td className="px-6 py-4 text-center w-20">
        {izin.attachment ? (
          <a
            href={izin.attachment}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none inline-flex items-center"
            title="Buka Dokumen"
          >
            <svg
              fill="none"
              aria-hidden="true"
              className="w-4 h-4 flex-shrink-0"
              viewBox="0 0 20 21"
            >
              <g clipPath="url(#clip0_3173_1381)">
                <path
                  fill="#fff"
                  d="M5.024.5c-.688 0-1.25.563-1.25 1.25v17.5c0 .688.562 1.25 1.25 1.25h12.5c.687 0 1.25-.563 1.25-1.25V5.5l-5-5h-8.75z"
                />
                <path
                  fill="#fff"
                  d="M15.024 5.5h3.75l-5-5v3.75c0 .688.562 1.25 1.25 1.25z"
                />
              </g>
            </svg>
          </a>
        ) : (
          <span className="text-gray-400 text-xs">-</span>
        )}
      </td>
      <td className="px-6 py-4 text-sm text-[#888888] min-w-[120px] whitespace-normal break-words">
        {izin.approve_note}
      </td>
      <td className="px-6 py-4 text-center w-24">
        {izin.approve_status_label === "Approved" ||
          izin.approve_status_label === "Disetujui" ? (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
            {izin.approve_status_label}
          </span>
        ) : izin.approve_status_label === "Rejected" ||
          izin.approve_status_label === "Ditolak" ? (
          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
            {izin.approve_status_label}
          </span>
        ) : (
          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
            {izin.approve_status_label}
          </span>
        )}
      </td>
      <td className="px-5 py-3.5 w-28">
        <div className="flex gap-1.5 justify-center">
          <button
            type="button"
            onClick={() =>
              openModalForApproval(izin.presence?.id, izin.id)
            }
            className="rounded-full bg-emerald-50 text-emerald-600 border-0 inline-flex items-center justify-center transition-all duration-150 hover:bg-emerald-600 hover:text-white hover:shadow-[0_4px_14px_rgba(16,185,129,0.4)] hover:scale-110 focus:outline-none"
            style={{ width: "34px", height: "34px" }}
            title="Setujui Izin"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() =>
              openModalForRejection(
                izin.presence?.id,
                izin.id
              )
            }
            className="rounded-full bg-red-50 text-red-600 border-0 inline-flex items-center justify-center transition-all duration-150 hover:bg-red-600 hover:text-white hover:shadow-[0_4px_14px_rgba(239,68,68,0.4)] hover:scale-110 focus:outline-none"
            style={{ width: "34px", height: "34px" }}
            title="Tolak Izin"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 14V2" />
              <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}

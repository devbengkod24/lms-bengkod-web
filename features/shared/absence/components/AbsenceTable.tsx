import type { AbsenceListProps } from "../types";
import { getStatusLabel } from "../utils/absence";
import { AbsenceRow } from "./AbsenceRow";

export function AbsenceTable({ filteredData, filteredStatus, openModalForApproval, openModalForRejection }: AbsenceListProps) {
  return (
    <div className="overflow-x-auto bg-white rounded-[14px] shadow-sm border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
          <tr className="text-center">
            <th className="px-6 py-4 text-left font-medium w-16">
              No
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[200px]">
              Nama Mahasiswa
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[150px]">
              Mata Kuliah
            </th>
            <th className="px-4 py-4 text-center font-medium min-w-[150px]">
              Pertemuan &amp; Tanggal
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[150px]">
              Keterangan
            </th>
            <th className="px-6 py-4 text-center font-medium w-20">
              File
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[120px]">
              Pesan
            </th>
            <th className="px-6 py-4 text-center font-medium w-28">
              Status
            </th>
            <th className="px-6 py-4 text-center font-medium min-w-[120px]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((izin, index) => (
              <AbsenceRow key={izin.id} izin={izin} index={index}
                openModalForApproval={openModalForApproval} openModalForRejection={openModalForRejection} />
            ))
          ) : (
            <tr>
              <td
                colSpan={9}
                className="px-6 py-8 text-center text-[#888888]"
              >
                <div className="flex flex-col items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="48"
                    width="48"
                    viewBox="0 -960 960 960"
                    className="opacity-30 fill-current"
                  >
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                  </svg>
                  <p>{`Data ${getStatusLabel(
                    filteredStatus
                  )} kosong`}</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

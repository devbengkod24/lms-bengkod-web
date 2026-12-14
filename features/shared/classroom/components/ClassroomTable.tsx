"use client";

import type { Classroom, ClassroomActions } from "../types";
import { ClassroomActionsCell } from "./ClassroomActionsCell";

export function ClassroomTable({ kelas, currentPage, itemsPerPage, actions }: {
  kelas: Classroom[];
  currentPage: number;
  itemsPerPage: number;
  actions: ClassroomActions;
}) {
  return (
    <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
          <tr className="text-center">
            <th className="px-6 py-4 text-left font-medium w-16">No</th>
            <th className="px-6 py-4 text-left font-medium min-w-[200px]">
              Nama Kelas
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[150px]">
              Dosen
            </th>
            <th className="px-6 py-4 text-center font-medium w-24">
              Kategori
            </th>
            <th className="px-6 py-4 text-center font-medium w-20">
              Hari
            </th>
            <th className="px-6 py-4 text-center font-medium min-w-[120px]">
              Jam
            </th>
            <th className="px-6 py-4 text-center font-medium w-20">
              Ruang
            </th>
            <th className="px-6 py-4 text-center font-medium w-20">
              Kuota
            </th>
            <th className="px-6 py-4 text-center font-medium w-20">
              Terisi
            </th>
            <th className="px-6 py-4 text-center font-medium w-24">
              Status
            </th>
            <th className="px-6 py-4 text-center font-medium min-w-[120px]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {kelas.length === 0 ? (
            <tr>
              <td
                colSpan={11}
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
                  <p>Tidak ada kelas tersedia</p>
                </div>
              </td>
            </tr>
          ) : (
            kelas.map((classroom, index) => (
              <tr
                key={classroom.id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
              >
                <td className="px-6 py-4 text-[#888888] w-16">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="px-6 py-4 min-w-[250px]">
                  <div className="text-xs flex flex-col gap-1">
                    <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                      {classroom.name}
                    </p>
                    <p className="text-[#888888] whitespace-normal">
                      ({classroom.classroom_category_name || classroom.classroom_category?.name || "-"})
                    </p>
                    {classroom.period_label && (
                      <p className="text-[#888888] whitespace-normal">
                        {classroom.period_label}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-[#888888] min-w-[150px] whitespace-normal break-words">
                  {classroom.lecture_name || classroom.lecture?.name}
                </td>
                <td className="px-6 py-4 text-center w-24">
                  {classroom.is_free ? (
                    <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                      Free
                    </span>
                  ) : (
                    <span className="inline-block bg-purple-100 text-purple-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                      Premium
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-center w-20">
                  {classroom.day_label ? (
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                      {classroom.day_label}
                    </span>
                  ) : (
                    <span className="text-xs text-[#888888]">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center min-w-[120px]">
                  {classroom.time_start && classroom.time_end ? (
                    <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap inline-block">
                      {classroom.time_start} - {classroom.time_end}
                    </div>
                  ) : (
                    <span className="text-xs text-[#888888]">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center text-[#888888] w-20">
                  {classroom.room}
                </td>
                <td className="px-6 py-4 text-center text-[#888888] w-20">
                  {classroom.quota}
                </td>
                <td className="px-6 py-4 text-center text-[#888888] w-20">
                  {classroom.student_count}
                </td>
                <td className="px-6 py-4 text-center w-24">
                  {classroom.is_active ? (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                      Aktif
                    </span>
                  ) : (
                    <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                      Tidak Aktif
                    </span>
                  )}
                </td>
                <ClassroomActionsCell classroom={classroom} {...actions} />
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

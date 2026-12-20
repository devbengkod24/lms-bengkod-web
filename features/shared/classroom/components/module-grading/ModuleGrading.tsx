"use client";

import { useModuleGrading } from "../../hooks/useModuleGrading";
import type { ModuleType } from "../../types/classroomDetail";
import { AssistantModuleGrading } from "./AssistantModuleGrading";
import { ModuleStudentRow } from "./ModuleStudentRow";

export function ModuleGrading({ type }: { type: ModuleType }) {
  const model = useModuleGrading(type);
  const { context, loading, students, hasManualGrading } = model;
  if (context.user === "asisten") {
    return <AssistantModuleGrading key={`${context.classroomId}-${type}-${context.assignmentId}-${context.itemType}`} model={model} />;
  }

  return (
    <div className="overflow-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="md:relative ml-2">
          <div className="hidden md:absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 md:flex items-center ps-3 pointer-events-none">
            <svg
              className="w-5 h-5 text-neutral3"
              aria-hidden="true"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              ></path>
            </svg>
          </div>
          <input
            type="text"
            id="table-search"
            className="block w-[200px] lg:w-[300px] p-2 ps-2 md:ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
            placeholder="Cari Mahasiswa"
          />
        </div>
      </div>
      <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left rtl:text-right text-neutral3">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr>
              <th className="px-4 py-3 font-semibold w-[5%]">No</th>
              <th className="px-6 py-3 font-semibold w-[25%]">Nama Mahasiswa</th>
              <th className="px-6 py-3 font-semibold w-[15%]">Status Submit</th>
              {hasManualGrading && <th className="px-6 py-3 font-semibold w-[15%]">Status Penilaian</th>}
              <th className="px-6 py-3 font-semibold w-[15%]">Total Skor</th>
              <th className="px-6 py-3 font-semibold w-[15%]">Waktu Submit</th>
              <th className="px-6 py-3 font-semibold w-[10%]">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading || !students.length ? (
              <tr>
                <td colSpan={hasManualGrading ? 7 : 6} className="text-center py-8 text-slate-400">
                  {loading ? "Memuat..." : "Tidak ada data mahasiswa"}
                </td>
              </tr>
            ) : students.map((student, index) => (
              <ModuleStudentRow
                key={`${student.student_id}-${student.classroom_id}`}
                student={student}
                index={index}
                context={context}
                hasManualGrading={hasManualGrading}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

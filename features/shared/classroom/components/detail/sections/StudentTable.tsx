"use client";

import type { StudentViewProps } from "./MahasiswaSection";
import WeightsConfig from "./WeightsConfig";
import { StudentRows } from "./StudentRows";

export function StudentTable(props: StudentViewProps) {
  const {
    kelasItem, role_user, isFreeClass, today, onDownloadRecap, onOpenAddStudentModal, setWeights,
    classroomIdNum,
  } = props;
  return (
    <>
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-8">
        <div>
          <h3 className="text-lg font-semibold text-[#1E3A8A]">
            Informasi Mahasiswa
          </h3>
          <p className="text-sm text-[#888888]">
            Berikut list Mahasiswa pada kelas
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <button
            onClick={(e) => {
              e.preventDefault();
              onDownloadRecap(
                today,
                kelasItem.classroom.id,
                kelasItem.classroom.name,
              );
            }}
            className="flex items-center gap-2 text-white text-[15px] font-medium px-4 py-2 rounded-lg shrink-0 whitespace-nowrap transition-all hover:bg-primary2 active:scale-95 bg-primary1 fill-white focus:ring-4 focus:ring-primary5 focus:outline-none"
          >
            <svg
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
            >
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Download Rekap Nilai & Absensi</span>
          </button>
          <button
            className={`flex items-center gap-2 text-white text-[15px] font-medium px-4 py-2 rounded-lg shrink-0 whitespace-nowrap transition-all hover:bg-primary2 active:scale-95 bg-primary1 fill-white focus:ring-4 focus:ring-primary5 focus:outline-none ${role_user === "lecture" ||
              role_user === "assistant"
              ? "hidden"
              : ""
              }`}
            onClick={onOpenAddStudentModal}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="14px"
              viewBox="0 0 24 24"
              width="14px"
              className="fill-white"
            >
              <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
            </svg>
            <span>Tambah Mahasiswa</span>
          </button>
        </div>
      </div>
      {role_user === "assistant" && classroomIdNum != null && (
        <div className="mb-6">
          <WeightsConfig
            classroomId={classroomIdNum}
            onWeightsUpdated={(w) => setWeights(w)}
          />
        </div>
      )}
      <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[1200px]">
          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
            <tr>
              <th className="px-5 py-4 text-left font-medium">
                No
              </th>
              <th className="px-5 py-4 text-left font-medium">
                Mahasiswa
              </th>
              {!isFreeClass && (
                <>
                  <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                    Quiz Reguler
                  </th>
                  <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                    Quiz Final
                  </th>
                  <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                    Nilai Tugas
                  </th>
                  <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                    Nilai UTS
                  </th>
                  <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                    Nilai UAS
                  </th>
                </>
              )}
              <th className="px-5 py-4 text-center font-medium bg-blue-50 whitespace-nowrap">
                Nilai Akhir
              </th>
              <th className="px-5 py-4 text-center font-medium whitespace-nowrap">
                Persentase Kehadiran
              </th>
              <th
                className={`px-5 py-4 text-center font-medium ${
        role_user === "assistant" ? "hidden" : ""
                  }`}
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            <StudentRows {...props} />
          </tbody>
        </table>
      </div>
    </>
  );
}

"use client";

import type { StudentViewProps } from "./MahasiswaSection";
import WeightsConfig from "./WeightsConfig";
import { formatScore } from "@/app/lib/weightsCalculator";

export function StudentCards(props: StudentViewProps) {
  const {
    kelasItem, role_user, isFreeClass, today, onDownloadRecap, onScoreConfirmation, onOpenAddStudentModal,
    students, getStudentScores, getFinalScore, setWeights, classroomIdNum,
  } = props;
  return (
    <div className="overflow-auto">
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold text-[#1E3A8A]">
            Informasi Mahasiswa
          </h3>
          <p className="text-sm text-[#888888]">
            Berikut list Mahasiswa pada kelas
          </p>
        </div>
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
        {role_user === "lecture" ||
          (role_user === "assistant" && (
            <button
              className="flex items-center gap-1.5 bg-[#1E3A8A]text-white px-2 py-1 text-xs rounded-md font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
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
          ))}
      </div>
      {role_user === "assistant" && classroomIdNum != null && (
        <div className="mb-6">
          <WeightsConfig
            classroomId={classroomIdNum}
            onWeightsUpdated={(w) => setWeights(w)}
          />
        </div>
      )}
      <section className="flex flex-col gap-4">
        {students.map((student, index) => (
          <div
            key={student.id}
            className="w-full flex flex-col gap-3 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="flex flex-row gap-3 items-center">
              <div className="bg-[#F0F5FE] p-3 aspect-square flex justify-center items-center rounded-[8px] shrink-0 w-12 h-12">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                    fill="#1E3A8A"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <p className="font-semibold text-sm text-[#1E3A8A] truncate">
                  {student.name}
                </p>
                <p className="text-xs text-[#888888]">
                  {student.identity_code}
                </p>
              </div>
            </div>
            <div className="bg-[#FFC150]/10 p-3 rounded-[8px]">
              {!isFreeClass ? (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <p className="font-semibold text-sm text-[#1E3A8A]">Penilaian:</p>
                  <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded-[6px] inline-flex items-center gap-1">
                    <span className="text-[11px] font-medium">Kursus</span>
                    <span className="text-xs font-semibold">
                      {formatScore(getStudentScores(student).course)}
                    </span>
                  </div>
                  <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] inline-flex items-center gap-1">
                    <span className="text-[11px] font-medium">Tugas</span>
                    <span className="text-xs font-semibold">
                      {formatScore(getStudentScores(student).task)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="font-semibold text-sm mb-3 text-[#1E3A8A]">Nilai:</p>
              )}
              <div className="text-center mb-3">
                <p className="text-xs text-[#888888] mb-0.5">Nilai Akhir:</p>
                <p className="text-xl font-bold text-[#1E3A8A]">
                  {formatScore(getFinalScore(student))}
                </p>
              </div>
              {role_user !== "assistant" && (
                <button
                  onClick={() =>
                    onScoreConfirmation(
                      kelasItem.classroom.id,
                      student.id,
                      student.saved_score,
                    )
                  }
                  className={`w-full py-2 px-4 rounded-[8px] font-medium text-sm transition-all duration-300 transform hover:scale-105 active:scale-95 focus:ring-2 focus:outline-none ${student.saved_score
                    ? "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500/50"
                    : "bg-[#1E3A8A] hover:bg-[#152A66] text-white focus:ring-[#1E3A8A]/50"
                    }`}
                >
                  {student.saved_score ? "Cancel" : "Konfirmasi"}
                </button>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

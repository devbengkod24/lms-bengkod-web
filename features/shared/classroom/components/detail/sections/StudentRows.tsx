"use client";

import type { StudentViewProps } from "./MahasiswaSection";
import { formatScore } from "@/app/lib/weightsCalculator";

export function StudentRows(props: StudentViewProps) {
  const {
    kelasItem, role_user, isFreeClass, onScoreConfirmation, onOpenDeleteStudentModal, onOpenMoveStudentModal,
    students, getStudentScores, getFinalScore,
  } = props;
  return (
    <>
      {students.map((student, index) => {
        const realScores = getStudentScores(student);
        const finalScore = getFinalScore(student);
        const dummyQuizRegular = "-";
        const dummyQuizFinal = "-";
        const dummyUts = "-";
        const dummyUas = "-";
        const dummyPredicate = "A";
        const dummyAttendance = "-";
        return (
          <tr
            key={student.id}
            className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
          >
            <td className="px-5 py-4 text-[#888888]">
              {index + 1}
            </td>
            <td className="px-5 py-4">
              <div className="flex flex-col gap-1 min-w-[180px]">
                <p className="font-semibold text-sm text-[#1E3A8A]">
                  {student.name}
                </p>
                <p className="text-xs text-[#888888]">
                  {student.identity_code}
                </p>
              </div>
            </td>
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-green-100 text-green-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {formatScore(realScores.task)}
                </span>
              </td>
            )}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-blue-100 text-blue-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyQuizRegular}
                </span>
              </td>
            )}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyQuizFinal}
                </span>
              </td>
            )}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyUts}
                </span>
              </td>
            )}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-orange-100 text-orange-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyUas}
                </span>
              </td>
            )}
            <td>
              <div className="flex items-center justify-center gap-3">
                <span>{formatScore(finalScore)}</span>
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                  {dummyPredicate}
                </span>
              </div>
            </td>
            <td className="px-5 py-4 text-center">
              <span className="inline-block bg-gray-100 text-gray-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                {dummyAttendance}%
              </span>
            </td>
            <td
              className={`px-5 py-4 ${
      role_user === "assistant" ? "hidden" : ""
                }`}
            >
              <div className="flex flex-row items-center justify-center gap-1">
                <button
                  onClick={() =>
                    onScoreConfirmation(
                      kelasItem.classroom.id,
                      student.id,
                      student.saved_score,
                    )
                  }
                  className={`p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:outline-none flex items-center justify-center ${
          student.saved_score
                      ? "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500/50"
                      : "bg-green-500 hover:bg-green-600 text-white focus:ring-green-600/50"
                    }`}
                  title={
                    student.saved_score
                      ? "Batalkan Nilai"
                      : "Konfirmasi Nilai"
                  }
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16px"
                    viewBox="0 0 24 24"
                    width="16px"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-white"
                  >
                    {student.saved_score ? (
                      <path d="M18 6L6 18M6 6l12 12" />
                    ) : (
                      <path d="M5 13l4 4L19 7" />
                    )}
                  </svg>
                </button>
                {role_user !== "lecture" && (
                  <>
                    <button
                      onClick={() =>
                        onOpenDeleteStudentModal(
                          student,
                          kelasItem.classroom.id,
                        )
                      }
                      className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-600/50 focus:outline-none flex items-center justify-center"
                      title="Hapus Mahasiswa"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="16px"
                        viewBox="0 0 24 24"
                        width="16px"
                        className="fill-white"
                      >
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                      </svg>
                    </button>
                    <button
                      onClick={() =>
                        onOpenMoveStudentModal(
                          student,
                          kelasItem.classroom.id,
                        )
                      }
                      className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-600/50 focus:outline-none flex items-center justify-center"
                      title="Pindahkan Mahasiswa"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="16px"
                        width="16px"
                        viewBox="0 0 22 22"
                        className="fill-white"
                      >
                        <path d="M19 10v2h-1v1h-1v1h-1v1h-1v1h-2v-2h1v-1h1v-1H7v1h1v1h1v2H7v-1H6v-1H5v-1H4v-1H3v-2h1V9h1V8h1V7h1V6h2v2H8v1H7v1h8V9h-1V8h-1V6h2v1h1v1h1v1h1v1" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}

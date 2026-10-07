"use client";
import { useEffect, useMemo, useState } from "react";
import { ClassroomData } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import WeightsConfig from "./WeightsConfig";
import {
  AssistantStudentGrade,
  ClassroomWeights,
  getAssistantClassroomGrades,
  getClassroomWeights,
} from "@/app/api/weights";
import { calculateFinalScore, formatScore } from "@/app/lib/weightsCalculator";

interface Props {
  kelasItem: ClassroomData;
  role_user: string | undefined;
  isMobile: boolean;
  isFreeClass?: boolean;
  today: string;
  onDownloadRecap: (today: string, id: number, name: string) => void;
  onScoreConfirmation: (
    classroomId: number,
    studentId: number,
    savedScore: number | null
  ) => void;
  onOpenDeleteStudentModal: (student: Student, classroomId: number) => void;
  onOpenMoveStudentModal: (student: Student, classroomId: number) => void;
  onOpenAddStudentModal: () => void;
}

export default function MahasiswaSection({
  kelasItem,
  role_user,
  isMobile,
  isFreeClass = false,
  today,
  onDownloadRecap,
  onScoreConfirmation,
  onOpenDeleteStudentModal,
  onOpenMoveStudentModal,
  onOpenAddStudentModal,
}: Props) {
  const students = kelasItem?.students ?? [];
  const [weights, setWeights] = useState<ClassroomWeights | null>(null);
  const [grades, setGrades] = useState<AssistantStudentGrade[] | null>(null);
  const classroomIdNum = kelasItem?.classroom?.id;
  // Map studentId -> grade untuk lookup cepat.
  // Bobot ambil dari endpoint /weights, nilai per-siswa ambil dari endpoint /grades.
  // Field student.* (V1 detail) hanya fallback kalau endpoint grades tidak tersedia.
  const gradesByStudentId = useMemo(() => {
    const map = new Map<number, AssistantStudentGrade>();
    if (!grades) return map;
    for (const g of grades) {
      if (g?.student_id != null) map.set(g.student_id, g);
    }
    return map;
  }, [grades]);

  useEffect(() => {
    const fetchWeights = async () => {
      if (!classroomIdNum) return;
      try {
        const res = await getClassroomWeights(classroomIdNum);
        if (res?.data) {
          setWeights(res.data);
        }
      } catch (error) {
        
      }
    };
    fetchWeights();
  }, [classroomIdNum]);

  useEffect(() => {
    const fetchGrades = async () => {
      if (!classroomIdNum) return;
      try {
        const res = await getAssistantClassroomGrades(classroomIdNum);
        // BE shape: { data: { classroom_id, students: [...], weights, meta } }
        const students = res?.data?.students;
        if (Array.isArray(students)) {
          setGrades(students);
        } else {
          setGrades([]);
        }
      } catch (error) {
        
        setGrades([]);
      }
    };
    fetchGrades();
  }, [classroomIdNum]);

  // Ambil course_score & task_score dengan urutan prioritas:
  //   1) V3 grades endpoint (jika tersedia)
  //   2) V1 student.* dari detail endpoint (fallback)
  const getStudentScores = (
    student: Student
  ): { course: number | null | undefined; task: number | null | undefined } => {
    const g = gradesByStudentId.get(student.id);
    if (g?.summary) {
      return {
        course: g.summary.course_score ?? student.course_score ?? null,
        task: g.summary.assignment_score ?? student.task_score ?? null,
      };
    }
    return { course: student.course_score, task: student.task_score };
  };

  const getFinalScore = (student: Student): number | null => {
    const { course, task } = getStudentScores(student);
    const local = calculateFinalScore(course, task, weights);
    if (local !== null) return local;
    // Prioritaskan final_score dari endpoint V3 grades (paling akurat)
    const g = gradesByStudentId.get(student.id);
    if (g?.summary && typeof g.summary.final_score === "number") {
      return g.summary.final_score;
    }
    if (typeof student.calculated_score === "number") return student.calculated_score;
    return null;
  };

  return (
    <div id="mahasiswa" className="mx-auto">
      {isMobile ? (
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
      ) : (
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
      {students.map((student, index) => {
        // DATA ASLI DARI BE
        const realScores = getStudentScores(student);
        const finalScore = getFinalScore(student);

        // DATA DUMMY - SEMENTARA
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
            {/* NO */}
            <td className="px-5 py-4 text-[#888888]">
              {index + 1}
            </td>

            {/* MAHASISWA + NIM */}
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

            {/* NILAI TUGAS - ASLI */}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-green-100 text-green-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {formatScore(realScores.task)}
                </span>
              </td>
            )}

            {/* QUIZ REGULER - DUMMY */}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-blue-100 text-blue-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyQuizRegular}
                </span>
              </td>
            )}

            {/* QUIZ FINAL - DUMMY */}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyQuizFinal}
                </span>
              </td>
            )}

            {/* NILAI UTS - DUMMY */}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyUts}
                </span>
              </td>
            )}

            {/* NILAI UAS - DUMMY */}
            {!isFreeClass && (
              <td className="px-5 py-4 text-center">
                <span className="inline-block bg-orange-100 text-orange-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                  {dummyUas}
                </span>
              </td>
            )}

            {/* NILAI AKHIR - ASLI + PREDIKAT DUMMY */}
     <td>
      <div className="flex items-center justify-center gap-3">
        <span>{formatScore(finalScore)}</span>

        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
          {dummyPredicate}
        </span>
      </div>
    </td>

            {/* KEHADIRAN - DUMMY */}
            <td className="px-5 py-4 text-center">
              <span className="inline-block bg-gray-100 text-gray-700 px-2.5 py-1 rounded-[6px] text-xs font-medium">
                {dummyAttendance}%
              </span>
            </td>

            {/* AKSI - ASLI */}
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
                    {/* HAPUS MAHASISWA */}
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

                    {/* PINDAH MAHASISWA */}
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
    </tbody>
  </table>
</div>
        </>
      )}
    </div>
  );
}
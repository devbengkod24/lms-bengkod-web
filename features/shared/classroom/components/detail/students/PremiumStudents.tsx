"use client";

import { useState } from "react";
import { RiAddLine, RiArrowRightLine, RiCheckLine, RiCloseLine, RiDeleteBinLine, RiDownloadLine } from "@remixicon/react";
import { useClassroomGrades } from "../../../hooks/useClassroomGrades";
import WeightsConfig from "../sections/WeightsConfig";
import { formatScore } from "@/app/lib/weightsCalculator";
import type { DetailProps } from "../../../types/classroomDetail";
import { studentAccess } from "../../../utils/classroomStudents";
import { visibleRows } from "../../../utils/detail";
import { DetailTable, iconButton, Pager, primary, row, Search, secondary, toolbar } from "../DetailControls";

type Student = DetailProps["item"]["students"][number] & {
  attendance_percentage?: number;
  regular_quiz_score?: number;
  final_quiz_score?: number;
};

function score(value?: number | null) {
  return value == null || !Number.isFinite(Number(value)) ? "-" : formatScore(Number(value));
}

export function PremiumStudents({ model, item }: DetailProps) {
  const { admin, assistant, canAdd } = studentAccess(model.role_user, model.isMobile);
  const lecturer = model.role_user === "lecture";
  // The legacy lecturer table allows adding students only on desktop.
  const showAdd = canAdd || (lecturer && !model.isMobile);
  const canConfirm = admin || lecturer;
  const showCourse = assistant || (lecturer && model.isMobile);
  const { students, getStudentScores, getFinalScore, setWeights } = useClassroomGrades(item);
  const [search, setSearch] = useState("");
  const [requested, change] = useState(1);
  const query = search.trim().toLowerCase();
  const matches = students.filter(student => `${student.name} ${student.identity_code ?? ""}`.toLowerCase().includes(query));
  const { page, rows } = visibleRows<Student>(matches, requested, admin ? 4 : Math.max(matches.length, 1));
  const headings = ["No", "Mahasiswa", "Kehadiran", "Quiz Reg", "Quiz Final", "Tugas", "UTS", "UAS", "Nilai Akhir"];
  if (showCourse) headings.splice(5, 0, "Kursus");
  const scoreHeadings = headings.slice(2);
  if (canConfirm) headings.push("Aksi");
  const classroomId = item.classroom.id;
  return (
    <div id="mahasiswa">
      <div className={toolbar}>
        <Search label="Cari nama mahasiswa atau NIM..." value={search} change={value => { setSearch(value); change(1); }} />
        <div className="flex flex-wrap gap-2">
          <button className={secondary} onClick={() => model.handleDownloadRecap(model.today, classroomId, item.classroom.name)}>
            <RiDownloadLine size={18} /> Unduh Rekap
          </button>
          {showAdd && (
            <button className={primary} onClick={() => model.setIsAddStudentModalOpen(true)}>
              <RiAddLine size={18} /> Tambah Mahasiswa
            </button>
          )}
        </div>
      </div>
      {assistant && classroomId != null && (
        <div className="px-4 pb-4 sm:px-5">
          <WeightsConfig classroomId={classroomId} onWeightsUpdated={setWeights} />
        </div>
      )}
      <DetailTable
        headings={headings}
        centered={scoreHeadings}
        className="mx-4 mb-4 mt-1 rounded-xl border border-line sm:mx-5 sm:mb-5 sm:[&_th]:px-4 sm:[&_th]:py-3 sm:[&_tbody_td]:px-4 sm:[&_tbody_td]:py-4 [&_thead]:border-y-0 max-sm:[&_tbody>tr:first-child]:border-t-0 max-sm:[&_tr]:gap-4"
      >
        {rows.map((student, index) => (
          <tr key={student.id} className={row + " tabular-nums [&>td[data-label]]:text-center"}>
            <td className="!pl-5 text-muted-foreground">{(page - 1) * 4 + index + 1}</td>
            <td className="min-w-0 [overflow-wrap:anywhere] sm:min-w-40"><strong className="text-ink">{student.name}</strong>
              <div className="text-xs text-muted-foreground">{student.identity_code}</div>
            </td>
            <td data-label="Kehadiran">{student.attendance_percentage == null ? "-" : `${student.attendance_percentage}%`}</td>
            <td data-label="Quiz Reguler">{score(student.regular_quiz_score)}</td><td data-label="Quiz Final">{score(student.final_quiz_score)}</td>
            {showCourse && <td data-label="Kursus">{formatScore(getStudentScores(student).course)}</td>}
            <td data-label="Tugas">{admin ? score(getStudentScores(student).task) : formatScore(getStudentScores(student).task)}</td><td data-label="UTS">{score(student.uts_score)}</td><td data-label="UAS">{score(student.uas_score)}</td>
            <td data-label="Nilai Akhir"><span className="inline-block rounded-md border border-navy100 bg-navy50 px-2.5 py-0.5 font-bold text-navy800">
              {admin ? score(getFinalScore(student)) : formatScore(getFinalScore(student))}
            </span></td>
            {canConfirm && (
              <td className="sm:!pr-5"><div className="flex justify-end gap-1.5">
                <button title={student.saved_score ? "Batalkan Nilai" : "Konfirmasi Nilai"} className={iconButton}
                  onClick={() => model.handleScoreConfirmation(classroomId, student.id, student.saved_score)}>
                  {student.saved_score ? <RiCloseLine size={18} /> : <RiCheckLine size={18} />}
                </button>
                {admin && (<>
                  <button title="Pindahkan Mahasiswa" className={iconButton} onClick={() => {
                    model.setStudentToMove({ student, classroomId });
                    model.setIsMoveStudentModalOpen(true);
                  }}><RiArrowRightLine size={18} /></button>
                  <button title="Hapus Mahasiswa" className={iconButton + " !text-danger"} onClick={() => {
                    model.setStudentToDelete({ student, classroomId });
                    model.setIsDeleteStudentModalOpen(true);
                  }}><RiDeleteBinLine size={18} /></button>
                </>)}
              </div></td>
            )}
          </tr>
        ))}
      </DetailTable>
      {(admin || !matches.length) && <Pager total={matches.length} page={page} change={change} label="mahasiswa" />}
    </div>
  );
}

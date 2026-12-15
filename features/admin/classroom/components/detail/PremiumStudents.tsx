"use client";

import { useState } from "react";
import { RiAddLine, RiArrowRightLine, RiCheckLine, RiCloseLine, RiDeleteBinLine, RiDownloadLine } from "@remixicon/react";
import { useClassroomGrades } from "@/features/shared/classroom";
import { formatScore } from "@/app/lib/weightsCalculator";
import type { DetailProps } from "../../types/detail";
import { visibleRows } from "../../utils/detail";
import { DetailTable, iconButton, Pager, primary, row, Search, secondary, toolbar } from "./DetailControls";

type Student = DetailProps["item"]["students"][number] & {
  attendance_percentage?: number;
  regular_quiz_score?: number;
  final_quiz_score?: number;
};

function score(value?: number | null) {
  return value == null || !Number.isFinite(Number(value)) ? "—" : formatScore(Number(value));
}

export function PremiumStudents({ model, item }: DetailProps) {
  const { students, getStudentScores, getFinalScore } = useClassroomGrades(item);
  const [search, setSearch] = useState("");
  const [requested, change] = useState(1);
  const query = search.trim().toLowerCase();
  const matches = students.filter(student => `${student.name} ${student.identity_code ?? ""}`.toLowerCase().includes(query));
  const { page, rows } = visibleRows<Student>(matches, requested);
  const classroomId = item.classroom.id;
  return (
    <div id="mahasiswa">
      <div className={toolbar}>
        <Search label="Cari nama mahasiswa atau NIM..." value={search} change={value => { setSearch(value); change(1); }} />
        <div className="flex flex-wrap gap-2">
          <button className={secondary} onClick={() => model.handleDownloadRecap(model.today, classroomId, item.classroom.name)}>
            <RiDownloadLine size={18} /> Unduh Rekap
          </button>
          <button className={primary} onClick={() => model.setIsAddStudentModalOpen(true)}>
            <RiAddLine size={18} /> Tambah Mahasiswa
          </button>
        </div>
      </div>
      <DetailTable headings={["No", "Mahasiswa", "Kehadiran", "Quiz Reg", "Quiz Final", "Tugas", "UTS", "UAS", "Nilai Akhir", "Aksi"]}>
        {rows.map((student, index) => (
          <tr key={student.id} className={row + " tabular-nums"}>
            <td className="!pl-5 text-muted-foreground">{(page - 1) * 4 + index + 1}</td>
            <td className="min-w-0 [overflow-wrap:anywhere] sm:min-w-40"><strong className="text-ink">{student.name}</strong>
              <div className="text-xs text-muted-foreground">{student.identity_code}</div>
            </td>
            <td data-label="Kehadiran">{student.attendance_percentage == null ? "—" : `${student.attendance_percentage}%`}</td>
            <td data-label="Quiz Reguler">{score(student.regular_quiz_score)}</td><td data-label="Quiz Final">{score(student.final_quiz_score)}</td>
            <td data-label="Tugas">{score(getStudentScores(student).task)}</td><td data-label="UTS">{score(student.uts_score)}</td><td data-label="UAS">{score(student.uas_score)}</td>
            <td data-label="Nilai Akhir"><span className="inline-block rounded-md border border-navy100 bg-navy50 px-2.5 py-0.5 font-bold text-navy800">
              {score(getFinalScore(student))}
            </span></td>
            <td className="sm:!pr-5"><div className="flex justify-end gap-1.5">
              <button title={student.saved_score ? "Batalkan Nilai" : "Konfirmasi Nilai"} className={iconButton}
                onClick={() => model.handleScoreConfirmation(classroomId, student.id, student.saved_score)}>
                {student.saved_score ? <RiCloseLine size={18} /> : <RiCheckLine size={18} />}
              </button>
              <button title="Pindahkan Mahasiswa" className={iconButton} onClick={() => {
                model.setStudentToMove({ student, classroomId });
                model.setIsMoveStudentModalOpen(true);
              }}><RiArrowRightLine size={18} /></button>
              <button title="Hapus Mahasiswa" className={iconButton + " !text-danger"} onClick={() => {
                model.setStudentToDelete({ student, classroomId });
                model.setIsDeleteStudentModalOpen(true);
              }}><RiDeleteBinLine size={18} /></button>
            </div></td>
          </tr>
        ))}
      </DetailTable>
      <Pager total={matches.length} page={page} change={change} label="mahasiswa" />
    </div>
  );
}

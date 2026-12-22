"use client";

import Link from "next/link";
import { useState } from "react";
import { RiAddLine } from "@remixicon/react";
import type { Assignment } from "@/app/interface/Kelas";
import { CATEGORY_FILTERS, PAGE_SIZE, filterAssignments, getTypeLabel } from "../../../utils/classroomAssignments";
import { TeachingAssignmentRow } from "./TeachingAssignmentRow";
import type { DetailProps } from "../../../types/classroomDetail";
import { visibleRows } from "../../../utils/detail";
import { DetailTable, Pager, primary, Search, toolbar } from "../DetailControls";

export function PremiumAssignments({ item, model }: DetailProps) {
  const [category, setCategory] = useState<(typeof CATEGORY_FILTERS)[number]["id"]>("all");
  const [search, setSearch] = useState("");
  const [requested, change] = useState(1);
  const assistant = model.role_user === "assistant";
  const lecturer = model.role_user === "lecture";
  const teaching = assistant || lecturer;
  const size = teaching ? PAGE_SIZE : 4;
  const now = Date.now();
  const { counts, filtered } = filterAssignments(model.tugas, search, category);
  const { rows, page } = lecturer
    ? { rows: model.tugas, page: model.currentPage }
    : visibleRows(filtered, requested, size);
  const id = item.classroom.id;
  return (
    <div id="tugas">
      <div className={toolbar}>
        {lecturer ? (
          <Search value={model.searchTerm} label="Cari tugas..." change={value => { model.setSearchTerm(value); model.setCurrentPage(1); }} />
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_FILTERS.map(({ id, label }) => (
              <button key={id} aria-pressed={category === id} onClick={() => { setCategory(id); change(1); }}
                className={`rounded-full border px-3 py-1.5 text-[13px] ${category === id
                  ? "border-navy100 bg-navy50 font-bold text-navy800" : "border-line bg-slate-50 text-muted-foreground hover:border-navy700"}`}>
                {id === "task" ? "Tugas" : label}
                <span className="ml-1.5 text-xs tabular-nums">{counts[id]}</span>
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {!lecturer && <Search value={search} label="Cari tugas..." change={value => { setSearch(value); change(1); }} />}
          <Link href={{ pathname: `${id}/tambah-tugas`, query: { idClassroom: id } }} className={primary}>
            <RiAddLine size={18} aria-hidden /> Tambah Tugas / Ujian
          </Link>
        </div>
      </div>
      {lecturer && model.assignmentStatus === "loading" ? (
        <p role="status" className="py-4 text-center text-sm">Memuat tugas...</p>
      ) : lecturer && model.assignmentStatus === "error" ? (
        <p role="alert" className="py-4 text-center text-sm">
          Daftar tugas gagal dimuat.{" "}
          <button type="button" onClick={model.retryAssignments} className="font-semibold text-navy800 hover:underline">
            Coba lagi
          </button>
        </p>
      ) : (
        <DetailTable
          headings={["Tugas", "Tipe", "Tenggat", "Status", "Pengumpulan", "Aksi"]}
          className="mx-4 mb-4 mt-1 rounded-xl border border-line sm:mx-5 sm:mb-5 [&_thead]:border-y-0 sm:[&_th]:py-3"
        >
          {rows.map(task => (
            <TeachingAssignmentRow key={task.id} task={task} lecturer={lecturer} now={now}
              badge={<TypeBadge type={task.type} />}
              editHref={{ pathname: `${id}/edit-tugas`, query: { idClassroom: id, idAssignment: task.id } }}
              onDelete={() => model.handleOpenDeleteModal(() => model.handleDeleteAssignment(id, task.id))}
              gradeHref={teaching ? { pathname: `${id}/penilaian`, query: { idClassroom: id, idAssignment: task.id, ...(lecturer && model.isMobile ? {} : { deadlineTask: task.deadline }) } } : undefined} />
          ))}
        </DetailTable>
      )}
      {lecturer ? (
        model.assignmentStatus === "ready" && (model.totalPages > 1 || !rows.length) && (
          <Pager size={size} total={model.assignmentTotal} page={page} pages={model.totalPages} change={model.setCurrentPage} label="tugas" />
        )
      ) : (!assistant || !filtered.length || filtered.length > size) && (
        <Pager size={size} total={filtered.length} page={page} change={change} label="tugas" />
      )}
    </div>
  );
}

function TypeBadge({ type }: { type: Assignment["type"] }) {
  const color = type === "uts" ? "bg-violet-50 text-violet-800" : type === "uas" ? "bg-amber-50 text-amber-800" : "bg-navy50 text-navy800";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{getTypeLabel(type)}</span>;
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { RiAddLine, RiAttachmentLine, RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import { CATEGORY_FILTERS, PAGE_SIZE, filterAssignments, getTypeLabel } from "../../../utils/classroomAssignments";
import { AssistantAssignmentRow } from "./AssistantAssignmentRow";
import type { DetailProps } from "../../../types/classroomDetail";
import { displayDate, visibleRows } from "../../../utils/detail";
import { DetailTable, iconButton, Pager, primary, row, Search, toolbar } from "../DetailControls";

export function PremiumAssignments({ item, model }: DetailProps) {
  const [category, setCategory] = useState<(typeof CATEGORY_FILTERS)[number]["id"]>("all");
  const [search, setSearch] = useState("");
  const [requested, change] = useState(1);
  const assistant = model.role_user === "assistant";
  const size = assistant ? PAGE_SIZE : 4;
  const now = Date.now();
  const { counts, filtered } = filterAssignments(model.tugas, search, category);
  const { rows, page } = visibleRows(filtered, requested, size);
  const id = item.classroom.id;
  return (
    <div id="tugas">
      <div className={toolbar}>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_FILTERS.map(({ id, label }) => (
            <button key={id} aria-pressed={category === id} onClick={() => { setCategory(id); change(1); }}
              className={`rounded-full border px-3 py-1.5 text-[13px] ${category === id
                ? "border-navy100 bg-navy50 font-bold text-navy800" : "border-line bg-slate-50 text-muted-foreground hover:border-navy700"}`}>
              {id === "task" ? "Tugas" : label}
              {assistant && <span className="ml-1.5 text-xs tabular-nums">{counts[id]}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Search value={search} label="Cari tugas..." change={value => { setSearch(value); change(1); }} />
          <Link href={{ pathname: `${id}/tambah-tugas`, query: { idClassroom: id } }} className={primary}>
            <RiAddLine size={18} /> {assistant ? "Tambah Tugas / Ujian" : "Tambah Tugas"}
          </Link>
        </div>
      </div>
      <DetailTable
        headings={assistant ? ["Tugas", "Tipe", "Tenggat", "Status", "Pengumpulan", "Aksi"] : ["No", "Tugas", "Tipe", "Deadline", "Pengumpulan", "Aksi"]}
        className={assistant ? "mx-4 mb-4 mt-1 rounded-xl border border-line sm:mx-5 sm:mb-5 [&_thead]:border-y-0 sm:[&_th]:py-3" : ""}
      >
        {rows.map((task, i) => {
          const editHref = { pathname: `${id}/edit-tugas`, query: { idClassroom: id, idAssignment: task.id } };
          const onDelete = () => model.handleOpenDeleteModal(() => model.handleDeleteAssignment(id, task.id));
          const badge = (
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${task.type === "uts"
              ? "bg-violet-50 text-violet-800" : task.type === "uas" ? "bg-amber-50 text-amber-800" : "bg-navy50 text-navy800"}`}>
              {getTypeLabel(task.type)}
            </span>
          );
          if (assistant) return (
            <AssistantAssignmentRow key={task.id} task={task} now={now} badge={badge}
              editHref={editHref} onDelete={onDelete}
              gradeHref={{ pathname: `${id}/penilaian`, query: { idClassroom: id, idAssignment: task.id, deadlineTask: task.deadline } }} />
          );
          const submitted = task.submission_summary?.submitted ?? task.student?.total_submitted;
          const total = task.submission_summary?.total_students ?? task.student?.student_need_to_submit;
          return (
            <tr key={task.id} className={row}>
              <td className="!pl-5 text-muted-foreground">{(page - 1) * size + i + 1}</td>
              <td className="min-w-0 [overflow-wrap:anywhere] sm:min-w-44"><strong className="text-ink">{task.title}</strong>
                {task.start_time && <div className="text-xs text-muted-foreground">Mulai {displayDate(task.start_time, true)}</div>}
              </td>
              <td data-label="Tipe">{badge}</td>
              <td data-label="Deadline">{displayDate(task.end_time ?? task.deadline, true)}</td>
              <td data-label="Pengumpulan" className="font-semibold">
                {submitted == null || total == null ? "-" : `${submitted} / ${total}`}
              </td>
              <td className="sm:!pr-5"><div className="flex justify-end gap-1.5">
                {task.file && <a href={task.file} title="Buka file" target="_blank" rel="noopener noreferrer" className={iconButton}><RiAttachmentLine size={18} /></a>}
                <Link href={editHref}
                  prefetch={false} title="Edit tugas" className={iconButton}><RiEditLine size={18} /></Link>
                <button className={iconButton + " !text-danger"} title="Hapus tugas"
                  onClick={onDelete}>
                  <RiDeleteBinLine size={18} />
                </button>
              </div></td>
            </tr>
          );
        })}
      </DetailTable>
      {(!assistant || !filtered.length || filtered.length > size) && (
        <Pager size={size} total={filtered.length} page={page} change={change} label="tugas" />
      )}
    </div>
  );
}

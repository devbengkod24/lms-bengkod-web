"use client";

import Link from "next/link";
import { RiDeleteBinLine, RiEyeLine, RiPencilLine } from "@remixicon/react";
import type { Classroom } from "@/features/shared/classroom";
import type { ClassroomActions } from "../../types/classroomList";

type RowProps = { row: Classroom; actions: ClassroomActions };
const actionStyle = "inline-flex size-9 items-center justify-center rounded-md border border-line bg-white transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-navy700 sm:size-[30px]";

function Actions({ row, actions }: RowProps) {
  const blocked = row.student_count > 0;
  return (
    <div className="flex justify-end gap-1.5">
      <Link href={`kelas/${row.id}`} title="Detail kelas" aria-label={`Detail ${row.name}`}
        className={`${actionStyle} text-navy700 hover:border-navy700`}>
        <RiEyeLine size={15} aria-hidden />
      </Link>
      <Link href={`kelas/${row.id}/edit/${row.is_free ? "free" : "premium"}`} title="Edit kelas" aria-label={`Edit ${row.name}`}
        className={`${actionStyle} text-slate-600 hover:border-slate-400`}>
        <RiPencilLine size={15} aria-hidden />
      </Link>
      {actions.canDelete && (
        <button type="button" disabled={blocked} onClick={() => actions.onDelete(row)}
          title={blocked ? `Tidak bisa dihapus — masih ada ${row.student_count} mahasiswa` : "Hapus Kelas"}
          aria-label={`Hapus ${row.name}`}
          className={`${actionStyle} text-red-600 enabled:hover:border-red-300 disabled:cursor-not-allowed disabled:text-slate-300`}>
          <RiDeleteBinLine size={15} aria-hidden />
        </button>
      )}
    </div>
  );
}

function RowContent({ row, actions, mobile, number }: RowProps & { mobile: boolean; number: number }) {
  const info = [row.classroom_category_name || row.classroom_category?.name, row.period_label].filter(Boolean).join(" · ");
  const lecturer = row.lecture_name || row.lecture?.name;
  const online = row.room?.trim().toLowerCase() === "online";
  const name = (
    <div className="min-w-0 break-words">
      <div className={`font-semibold ${row.is_active ? "text-ink" : "text-slate-500"}`}>{row.name}</div>
      <div className="mt-0.5 text-xs text-slate-500">{lecturer || "—"}</div>
      {info && <div className="mt-0.5 text-[11px] leading-4 text-slate-500">{info}</div>}
    </div>
  );
  const category = (
    <span className={`inline-block rounded-[5px] border px-2 py-0.5 text-[11.5px] ${row.is_free
      ? "border-line bg-slate-100 text-slate-600" : "border-blue-100 bg-navy50 font-semibold text-navy800"}`}>
      {row.is_free ? "Free" : "Premium"}
    </span>
  );
  const schedule = (
    <div>
      {row.day_label || "—"}
      {row.time_start && row.time_end && <div className="text-xs text-slate-500">{row.time_start}–{row.time_end}</div>}
    </div>
  );
  const room = row.room ? (
    <span className={`inline-block rounded-[5px] border px-2 py-0.5 text-[11.5px] ${online
      ? "border-sky-200 bg-sky-50 text-sky-700" : "border-line bg-slate-50 text-slate-600"}`}>
      {row.room}
    </span>
  ) : "—";
  const capacity = (
    <span className={`font-semibold tabular-nums ${row.is_active ? "text-ink" : "text-slate-500"}`}>
      {row.student_count} / {row.quota}
    </span>
  );
  const status = (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-[14px] ${row.is_active
      ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
      <span className="size-1.5 rounded-full bg-current" />{row.is_active ? "Aktif" : "Nonaktif"}
    </span>
  );

  if (mobile) return (
    <li className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">{name}{status}</div>
      <div className="flex flex-wrap items-center gap-3">{schedule}{room}{category}</div>
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div>{capacity} mahasiswa</div>
        <Actions row={row} actions={actions} />
      </div>
    </li>
  );

  return (
    <tr className="h-[70px] border-t border-slate-100 hover:bg-slate-50/70">
      <td className="text-center text-slate-500">{number}</td>
      <td className="py-1.5 pr-4">{name}</td>
      <td>{category}</td>
      <td>{schedule}</td>
      <td className="break-words pr-2">{room}</td>
      <td>{capacity}</td>
      <td>{status}</td>
      <td className="pr-5"><Actions row={row} actions={actions} /></td>
    </tr>
  );
}

export function ManagementTable({ rows, actions, offset, mobile }: {
  rows: Classroom[];
  actions: ClassroomActions;
  offset: number;
  mobile: boolean;
}) {
  const content = rows.map((row, index) => (
    <RowContent key={row.id} row={row} actions={actions} number={offset + index + 1} mobile={mobile} />
  ));
  if (mobile) return <ul className="divide-y divide-line text-[13px]">{content}</ul>;

  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar kelas" className="w-full min-w-[870px] table-fixed text-left text-[12.5px] leading-[19px]">
        <thead className="bg-slate-50 text-[10.5px] uppercase tracking-wider text-slate-500">
          <tr className="h-[38px] [&>th]:font-semibold">
            <th className="w-[6%] text-center">No</th>
            <th>Kelas &amp; Dosen</th>
            <th className="w-[10%]">Kategori</th>
            <th className="w-[14%]">Jadwal</th>
            <th className="w-[9%]">Ruang</th>
            <th className="w-[12%]">Kapasitas</th>
            <th className="w-[11%]">Status</th>
            <th className="w-[130px] pr-5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>{content}</tbody>
      </table>
    </div>
  );
}

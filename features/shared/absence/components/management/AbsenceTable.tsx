import { useState } from "react";
import type { Absence, Review } from "../../types";
import type { AbsenceModel } from "../AbsenceContent";
import { pageOffset, typeLabel } from "../../utils/management";
import { Attachment, ReviewActions } from "./ReviewActions";
import { Status } from "./Status";

function Reason({ value }: { value: string }) {
  const label = typeLabel(value);
  const color = label === "Sakit" ? "border-sky-200 bg-sky-50 text-sky-700" : "border-navy100 bg-navy50 text-navy800";
  return <span className={`inline-block rounded-md border px-2.5 py-0.5 text-[13px] font-semibold leading-4 ${color}`}>{label}</span>;
}

interface Props {
  model: AbsenceModel;
  rows: Absence[];
  type: string;
}

export function AbsenceTable({ model, rows, type }: Props) {
  const { pageInfo, submitReview } = model;
  const [editor, setEditor] = useState<Absence | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async (action: Review["action"], note: string) => {
    if (!editor || saving) return;
    setSaving(true);
    try {
      const saved = await submitReview({ presenceId: editor.presence.id, absenceId: editor.id, action }, note);
      if (saved) setEditor(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table aria-label="Pengajuan izin mahasiswa" className="block w-full table-fixed text-left text-sm leading-5 text-text md:table md:min-w-[930px]">
        <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 max-md:sr-only">
          <tr className="h-10 [&>th]:font-semibold">
            <th scope="col" className="w-14 text-center">No</th>
            <th scope="col" className="w-[16%]">Mahasiswa</th>
            <th scope="col" className="w-[20%]">Kelas &amp; Pertemuan</th>
            <th scope="col" className="w-[120px] text-center">Keterangan</th>
            <th scope="col">Pesan</th>
            <th scope="col" className="w-16 text-center">File</th>
            <th scope="col" className="w-[116px] text-center">Status</th>
            <th scope="col" className="w-24 pr-5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {!rows.length && (
            <tr className="block md:table-row">
              <td colSpan={8} className="block px-5 py-12 text-center text-slate-500 md:table-cell">
                <span role="status">{!pageInfo ? "Memuat pengajuan..." : type
                  ? `Tidak ada pengajuan ${type} di halaman ini.` : "Tidak ada pengajuan yang sesuai."}</span>
              </td>
            </tr>
          )}
          {rows.map((row, index) => (
            <tr key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-slate-100 p-4 last:border-b-0 hover:bg-slate-50/70 md:table-row md:h-[68px]">
              <td className="text-center text-slate-500 max-md:hidden">{pageOffset(pageInfo) + index + 1}</td>
              <th scope="row" className="pr-2 font-semibold text-ink [overflow-wrap:anywhere] md:py-3">
                {row.student?.name}
                <span className="mt-0.5 block text-[13px] font-normal text-slate-500">{row.student?.identity_code}</span>
              </th>
              <td className="col-span-full pr-2 [overflow-wrap:anywhere] md:py-3">
                <strong className="font-semibold text-ink">{row.presence?.classroom_name}</strong>
                <div className="mt-0.5 text-[13px] text-slate-500">
                  Pertemuan {row.presence?.week} · {row.presence?.presence_date_formatted || row.approve_changed_at_formatted}
                </div>
              </td>
              <td className="col-span-full md:text-center"><Reason value={row.absence_type} /></td>
              <td className="col-span-full [overflow-wrap:anywhere] md:py-3">
                {row.notes || "—"}
                {row.approve_note && <div className="mt-1 text-[13px] text-slate-500">Catatan — {row.approve_note}</div>}
              </td>
              <td className="md:text-center"><Attachment row={row} /></td>
              <td className="col-start-2 row-start-1 text-right md:text-center"><Status row={row} /></td>
              <td className="text-right md:pr-5">
                <ReviewActions row={row} disabled={saving} expanded={editor === row}
                  onOpenChange={(open) => setEditor(open ? row : null)} onSave={save} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

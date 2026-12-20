"use client";

import { assignmentType, type TugasDraft } from "./tugasModel";

interface SettingsProps {
  draft: TugasDraft;
  classroom: boolean;
  readOnlyType: boolean;
  onChange: (changes: Partial<TugasDraft>) => void;
}

const input = "mt-2 block h-11 w-full min-w-0 rounded-lg border border-lineStrong bg-white px-3 text-[13px] font-normal text-ink focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100 md:h-10";

export function TugasSettingsCard({ draft, classroom, readOnlyType, onChange }: SettingsProps) {
  return (
    <section aria-label="Pengaturan Tugas"
      className={`grid gap-5 rounded-xl border border-line bg-white px-5 py-4 text-xs font-medium text-slate-700 ${classroom ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {classroom && (
        <label className="min-w-0 !text-xs">
          Tipe Penugasan *
          <select className={`${input} cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-50`}
            disabled={readOnlyType} required value={draft.assignmentType}
            onChange={event => onChange({ assignmentType: assignmentType(event.target.value) })}>
            <option value="task">Tugas</option>
            <option value="uts">UTS</option>
            <option value="uas">UAS</option>
          </select>
        </label>
      )}
      <label className="min-w-0 !text-xs">
        {classroom ? "Tanggal Diberikan *" : "Mulai (opsional)"}
        <input type="datetime-local" className={input} required={classroom} value={draft.startTime}
          onChange={event => onChange({ startTime: event.target.value })} />
      </label>
      <label className="min-w-0 !text-xs">
        {classroom ? "Deadline *" : "Selesai (opsional)"}
        <input type="datetime-local" className={input} required={classroom} value={draft.deadline}
          onChange={event => onChange({ deadline: event.target.value })} />
      </label>
    </section>
  );
}

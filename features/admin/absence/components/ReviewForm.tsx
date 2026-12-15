import { useState } from "react";
import type { Absence, Review } from "@/features/shared/absence";

export interface ReviewFormProps {
  row: Absence;
  saving: boolean;
  onCancel: () => void;
  onSave: (action: Review["action"], note: string) => Promise<void>;
}

const field = "mt-1.5 block w-full rounded-lg border border-line bg-white px-3 py-2 !text-sm font-normal text-ink focus:border-navy700 focus:ring-1 focus:ring-navy700";

export function ReviewForm({ row, saving, onCancel, onSave }: ReviewFormProps) {
  const status = Number(row.approve_status);
  const initialAction = status === 2 ? "approve" : status === 3 ? "reject" : null;
  const initialNote = row.approve_note ?? "";
  const [action, setAction] = useState<Review["action"] | null>(initialAction);
  const [note, setNote] = useState(initialNote);
  const changed = action !== initialAction || note !== initialNote;
  const canSave = !saving && action !== null && changed;

  return (
    <form aria-busy={saving} className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) return onSave(action, note);
      }}>
      <div>
        <h2 className="!text-base font-semibold text-navy800">Verifikasi Pengajuan</h2>
        <div className="mt-0.5 break-words text-[13px] text-slate-500">{row.student?.name}</div>
      </div>
      <label className="block !text-sm font-medium">
        Status
        <select className={field} disabled={saving} value={action ?? ""}
          onChange={({ target }) => setAction(target.value === "approve" ? "approve" : "reject")}>
          <option value="" disabled>Pilih status</option>
          <option value="approve">Diterima</option>
          <option value="reject">Ditolak</option>
        </select>
      </label>
      <label className="block !text-sm font-medium">
        Catatan <span className="font-normal text-slate-500">(opsional)</span>
        <textarea rows={3} value={note} disabled={saving} placeholder="Tambahkan catatan"
          className={`${field} resize-y`} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="flex justify-end gap-2 border-t border-line pt-3 font-semibold">
        <button type="button" disabled={saving} onClick={onCancel}
          className="h-10 rounded-lg border border-line bg-white px-4 text-slate-600 hover:bg-slate-100">Batal</button>
        <button type="submit" disabled={!canSave}
          className="h-10 rounded-lg bg-navy800 px-4 text-white enabled:hover:bg-navy700 disabled:cursor-not-allowed disabled:opacity-50">
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}

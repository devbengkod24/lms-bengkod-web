"use client";

import { useState } from "react";
import { Button } from "@/features/shared/ui";
import { EnrollmentHeader } from "./EnrollmentHeader";
import type { AvailableClassroom } from "./EnrollClassroomTable";

export function ConfirmEnrollment({ classroom, token, pending, error, onSubmit, onBack }: {
  classroom: AvailableClassroom;
  token: string;
  pending: boolean;
  error: string;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const [confirmation, setConfirmation] = useState("");
  const fields = [
    ["Nama kelas", classroom.name], ["Kategori", classroom.class_category],
    ["Jadwal pertemuan", [classroom.day, `${classroom.time_start} – ${classroom.time_end}`].filter(Boolean).join(", ")],
    ["Ruang", classroom.room], ["Dosen pengampu", classroom.lecture], ["Periode akademik", classroom.period],
  ];

  return (
    <div className="space-y-5">
      <EnrollmentHeader step={3} title="Konfirmasi Pendaftaran Kelas" description="Periksa ringkasan jadwal dan konfirmasikan kelas pilihan Anda." onBack={onBack} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">Ringkasan Pilihan Kelas</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {fields.map(([label, value]) => (
              <div key={label} className="grid grid-cols-2 gap-2 py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="break-words font-medium text-ink">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
        <form className="space-y-4 rounded-xl border border-line bg-surface p-5" onSubmit={(event) => {
          event.preventDefault();
          if (token && confirmation === classroom.name && !pending) onSubmit();
        }}>
          <div>
            <h2 className="text-base font-semibold text-ink">Aktivasi Token & Konfirmasi</h2>
            <p className="mt-1 text-sm text-muted-foreground">Ketik nama kelas untuk mengonfirmasi pilihan Anda.</p>
          </div>
          <label className="block text-sm font-medium text-ink">
            Token pendaftaran
            <input readOnly type="password" value={token} className="mt-1 block h-10 w-full rounded-lg border border-lineStrong bg-canvas px-3 font-mono" />
          </label>
          <label className="block text-sm font-medium text-ink">
            Konfirmasi nama kelas
            <input required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder={classroom.name} className="mt-1 block h-10 w-full rounded-lg border border-lineStrong px-3" />
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" className="h-[42px] min-w-[72px] rounded-lg border-slate-300 shadow-none" disabled={pending} onClick={onBack}>Batal</Button>
            <Button className="h-[42px] rounded-lg bg-navy800 shadow-none hover:bg-navy700" disabled={pending || !token || confirmation !== classroom.name}>
              {pending ? "Mengaktifkan…" : "Konfirmasi & Masuk Kelas"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { ActivationDates, DateField, NumericField, section, SectionTitle, type FormFields } from "./FormFields";

export function PremiumPeriod({ editing, ...fields }: FormFields & { editing?: boolean }) {
  const { formData, setFormData } = fields;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <ActivationDates {...fields} editing={editing} />
        <DateField id="start_date" label="Tanggal Mulai Kelas" value={formData.start_date}
          onChange={(start_date) => setFormData((prev) => ({ ...prev, start_date }))}
          help="Tanggal pertemuan pertama dimulai" />
      </div>
      <section className={section}>
        <SectionTitle>Kapasitas &amp; Presensi</SectionTitle>
        <div className={editing ? "grid gap-4 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-3"}>
          <NumericField {...fields} id="quota" label="Kuota Mahasiswa" placeholder="30" unit="mhs" />
          <NumericField {...fields} id="max_absent" label="Maksimal Absen" placeholder="3" unit="kali" />
          {!editing && <NumericField {...fields} id="total_class_session" label="Total Sesi Kelas" placeholder="16" unit="sesi" />}
        </div>
      </section>
    </>
  );
}

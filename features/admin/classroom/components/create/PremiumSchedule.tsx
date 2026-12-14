"use client";

import { DAYS } from "../../utils/classroomForm";
import { control, FieldLabel, section, SectionTitle, SelectField, type FormFields } from "./FormFields";

export function PremiumSchedule({ formData, setFormData }: FormFields) {
  return (
    <section className={section}>
      <SectionTitle>Jadwal &amp; Ruang</SectionTitle>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SelectField id="day" label="Hari" value={formData.day}
          onChange={(day) => setFormData((prev) => ({ ...prev, day }))}>
          {DAYS.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
        </SelectField>
        <div>
          <FieldLabel id="room">Ruang</FieldLabel>
          <input type="text" name="room" id="room" className={control} required value={formData.room}
            onChange={(e) => setFormData((prev) => ({ ...prev, room: e.target.value }))} placeholder="Contoh: H.7.2" />
        </div>
        {(["time_start", "time_end"] as const).map((id) => (
          <div key={id} className="min-w-0">
            <FieldLabel id={id}>{id === "time_start" ? "Jam Mulai" : "Jam Selesai"}</FieldLabel>
            <input id={id} name={id} type="time" className={control} required value={formData[id]}
              onChange={(e) => setFormData((prev) => ({ ...prev, [id]: e.target.value }))} />
          </div>
        ))}
      </div>
    </section>
  );
}

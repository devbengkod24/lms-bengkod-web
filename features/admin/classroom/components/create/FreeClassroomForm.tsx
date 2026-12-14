"use client";

import { useFreeClassroom } from "../../hooks/useClassroomForm";
import { ClassroomFormShell } from "./ClassroomFormShell";
import { ClassroomInformation } from "./ClassroomInformation";
import { ActivationDates, columns, section, SectionTitle } from "./FormFields";

export function FreeClassroomForm() {
  const { selectPathApi, ...fields } = useFreeClassroom();
  return (
    <ClassroomFormShell formData={fields.formData}>
      <ClassroomInformation {...fields} paths={selectPathApi} />
      <section className={section}>
        <SectionTitle>Masa Aktivasi Kelas</SectionTitle>
        <div className={columns}>
          <ActivationDates {...fields} />
        </div>
      </section>
    </ClassroomFormShell>
  );
}

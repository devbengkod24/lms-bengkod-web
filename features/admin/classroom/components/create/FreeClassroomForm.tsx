"use client";

import { useFreeClassroom, useClassroomSubmit } from "../../hooks/useClassroomForm";
import { ClassroomFormShell } from "../form/ClassroomFormShell";
import { ClassroomInformation } from "../form/ClassroomInformation";
import { ActivationDates, columns, section, SectionTitle } from "../form/FormFields";

export function FreeClassroomForm() {
  const { selectPathApi, ...fields } = useFreeClassroom();
  const submit = useClassroomSubmit(fields.formData);

  return (
    <ClassroomFormShell formData={fields.formData} {...submit}>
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

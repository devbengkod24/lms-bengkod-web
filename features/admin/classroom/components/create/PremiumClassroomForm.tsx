"use client";

import { usePremiumClassroom, useClassroomSubmit } from "../../hooks/useClassroomForm";
import { useLectureSearch } from "../../hooks/useLectureSearch";
import { useAssistantSearch } from "../../hooks/useAssistantSearch";
import { ClassroomFormShell } from "../form/ClassroomFormShell";
import { ClassroomInformation } from "../form/ClassroomInformation";
import { PremiumInstructors } from "../form/PremiumInstructors";
import { PremiumSchedule } from "../form/PremiumSchedule";
import { PremiumPeriod } from "../form/PremiumPeriod";
import { PremiumGrades } from "../form/PremiumGrades";
import { PremiumAssistants } from "../form/PremiumAssistants";

export function PremiumClassroomForm() {
  const { options, ...fields } = usePremiumClassroom();
  const submit = useClassroomSubmit(fields.formData);
  const lecture = useLectureSearch(options.lectures);
  const assistants = useAssistantSearch(fields.setFormData);

  return (
    <ClassroomFormShell formData={fields.formData} {...submit}>
      <ClassroomInformation {...fields} paths={options.paths}>
        <PremiumInstructors {...fields} options={options} lecture={lecture} />
        <PremiumAssistants {...fields} assistants={assistants} />
      </ClassroomInformation>
      <PremiumSchedule {...fields} />
      <PremiumPeriod {...fields} />
      <PremiumGrades {...fields} />
    </ClassroomFormShell>
  );
}

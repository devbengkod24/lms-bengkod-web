"use client";

import { usePremiumClassroom } from "../../hooks/useClassroomForm";
import { ClassroomFormShell } from "./ClassroomFormShell";
import { ClassroomInformation } from "./ClassroomInformation";
import { PremiumInstructors } from "./PremiumInstructors";
import { PremiumSchedule } from "./PremiumSchedule";
import { PremiumPeriod } from "./PremiumPeriod";
import { PremiumGrades } from "./PremiumGrades";
import { PremiumAssistants } from "./PremiumAssistants";

export function PremiumClassroomForm() {
  const { options, ...fields } = usePremiumClassroom();
  return (
    <ClassroomFormShell formData={fields.formData}>
      <ClassroomInformation {...fields} paths={options.paths}>
        <PremiumInstructors {...fields} options={options} />
        <PremiumAssistants {...fields} />
      </ClassroomInformation>
      <PremiumSchedule {...fields} />
      <PremiumPeriod {...fields} />
      <PremiumGrades {...fields} />
    </ClassroomFormShell>
  );
}

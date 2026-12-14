"use client";

import SkeletonEditPremium from "@/features/shared/skeletons/SkeletonEditPremium";
import { usePremiumClassroomEdit } from "../../hooks/useClassroomEdit";
import { ClassroomFormShell } from "../form/ClassroomFormShell";
import { ClassroomInformation } from "../form/ClassroomInformation";
import { PremiumInstructors } from "../form/PremiumInstructors";
import { PremiumSchedule } from "../form/PremiumSchedule";
import { PremiumPeriod } from "../form/PremiumPeriod";
import { PremiumGrades } from "../form/PremiumGrades";
import { PremiumAssistants } from "../form/PremiumAssistants";

export function EditPremiumClassroomForm() {
  const { options, lecture, assistants, formData, setFormData, isFetching, isLoading, handleSubmit, router } =
    usePremiumClassroomEdit();
  if (isFetching) return <SkeletonEditPremium />;

  const fields = { formData, setFormData };
  return (
    <ClassroomFormShell editing formData={formData} isLoading={isLoading}
      handleSubmit={handleSubmit} cancel={() => router.back()}>
      <ClassroomInformation {...fields} paths={options.paths}>
        <PremiumInstructors editing {...fields} options={options} lecture={lecture} />
        <PremiumAssistants {...fields} assistants={assistants} />
      </ClassroomInformation>
      <PremiumSchedule {...fields} />
      <PremiumPeriod editing {...fields} />
      <PremiumGrades {...fields} />
    </ClassroomFormShell>
  );
}

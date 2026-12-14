"use client";

import SkeletonEditFree from "@/features/shared/skeletons/SkeletonEditFree";
import { useFreeClassroomEdit } from "../../hooks/useClassroomEdit";
import { ClassroomFormShell } from "../form/ClassroomFormShell";
import { ClassroomInformation } from "../form/ClassroomInformation";
import { ActivationDates, columns, section, SectionTitle } from "../form/FormFields";

export function EditFreeClassroomForm() {
  const { selectPathApi, formData, setFormData, isFetching, isLoading, handleSubmit, router } =
    useFreeClassroomEdit();
  if (isFetching) return <SkeletonEditFree />;

  const fields = { formData, setFormData };
  return (
    <ClassroomFormShell editing formData={formData} isLoading={isLoading}
      handleSubmit={handleSubmit} cancel={() => router.back()}>
      <ClassroomInformation {...fields} paths={selectPathApi} />
      <section className={section}>
        <SectionTitle>Masa Aktivasi Kelas</SectionTitle>
        <div className={columns}>
          <ActivationDates editing {...fields} />
        </div>
      </section>
    </ClassroomFormShell>
  );
}

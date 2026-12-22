"use client";

import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { MaterialPreviewLayout, TugasPreview } from "@/features/shared/kursus/preview";
import { useAssignmentPreview } from "../hooks/useAssignmentPreview";
import { AssignmentDraftPreview } from "./assignment-detail/AssignmentDraftPreview";

export function AssignmentPreview() {
  const draft = useAssignmentPreview();
  const role = useDashboardRouteRole();
  const studentView = role === "admin" || role === "superadmin";
  return (
    <MaterialPreviewLayout category="tugas" loading={draft === undefined} framed={!studentView || draft === "error"}>
      {draft === "error" ? (
        <p role="alert" className="rounded-lg bg-dangerBg p-4 text-sm text-danger">
          Pratinjau tidak dapat dimuat. Buka kembali editor tugas.
        </p>
      ) : studentView ? (
        <AssignmentDraftPreview draft={draft} />
      ) : (
        <>
          {draft && <TugasPreview title={draft.title} startTime={draft.startTime} deadline={draft.deadline} blocks={draft.blocks} />}
          {!draft?.blocks.length && <p className="py-8 text-center text-sm text-muted-foreground">Belum ada komponen tugas</p>}
        </>
      )}
    </MaterialPreviewLayout>
  );
}

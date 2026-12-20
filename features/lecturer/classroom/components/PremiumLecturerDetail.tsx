"use client";

import { PremiumTeachingDetail, type ClassroomDetailModel } from "@/features/shared/classroom";

export function PremiumLecturerDetail({ model }: { model: ClassroomDetailModel }) {
  // V1 returns the lecturer as a name rather than a profile object.
  const item = model.kelas[0];
  const lecture = typeof item.lecture === "string" ? { name: item.lecture } : item.lecture;
  return <PremiumTeachingDetail model={model} lecturer={lecture} />;
}

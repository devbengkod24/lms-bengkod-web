"use client";

import { useEffect, useRef } from "react";
import { PremiumTeachingDetail, type ClassroomDetailModel } from "@/features/shared/classroom";

export function PremiumAssistantDetail({ model }: { model: ClassroomDetailModel }) {
  const section = useRef<HTMLElement>(null);
  const initialSection = useRef(model.activeSection);
  useEffect(() => {
    if (initialSection.current === "tugas" || initialSection.current === "penilaian") {
      section.current?.scrollIntoView({ block: "start" });
    }
  }, []);
  return <PremiumTeachingDetail model={model} sectionRef={section} />;
}

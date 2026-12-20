"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { PremiumTeachingDetail, type ClassroomDetailModel } from "@/features/shared/classroom";

export function PremiumAssistantDetail({ model }: { model: ClassroomDetailModel }) {
  const section = useRef<HTMLElement>(null);
  const params = useSearchParams();
  const moduleType = params.get("penilaian");
  const showTasks = params.get("tab") === "tugas";
  const { setActiveSection } = model;
  useEffect(() => {
    if (!showTasks && moduleType !== "QUIZ" && moduleType !== "ASSIGNMENT") return;
    setActiveSection(showTasks ? "tugas" : "penilaian");
    section.current?.scrollIntoView({ block: "start" });
  }, [showTasks, moduleType, setActiveSection]);
  return <PremiumTeachingDetail model={model} sectionRef={section} />;
}

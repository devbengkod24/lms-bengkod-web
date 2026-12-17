import { useEffect, useState } from "react";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { loadLearningPathInfo } from "../services/learningItemService";
import { emptyInfo } from "../utils/learningPathInfo";
import type { LearningPathInfo } from "../types";

export function useLearningPathInfo(id: number) {
  const [info, setInfo] = useState<LearningPathInfo>(emptyInfo);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setInfo(await loadLearningPathInfo(id));
      } catch {
        // perilaku lama: galat memuat detail ditelan, judul tampil kosong (fix/ terpisah)
      }
    };
    fetchData();
  }, [id]);

  useRegisterBreadcrumbLabel("learningPath", id, info.name || undefined);

  return info;
}

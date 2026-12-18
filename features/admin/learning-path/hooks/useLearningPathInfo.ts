import { useCallback, useEffect, useState } from "react";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { loadLearningPathInfo } from "../services/learningItemService";
import { emptyInfo } from "../utils/learningPathInfo";
import { loadErrorKind } from "../utils/loadError";
import type { LearningPathInfo, LoadErrorKind } from "../types";

export function useLearningPathInfo(id: number) {
  const [info, setInfo] = useState<LearningPathInfo>(emptyInfo);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await loadLearningPathInfo(id);
      if (result) setInfo(result);
      setLoadError(result ? null : "other");
    } catch (error) {
      setLoadError(loadErrorKind(error));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useRegisterBreadcrumbLabel("learningPath", id, info.name || undefined);

  return { info, isLoading, loadError, retry: load };
}

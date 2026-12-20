import { useEffect, useState } from "react";
import { getAssistantDashboard, getPreviewIds } from "../services/assistantDashboardService";
import type { AssistantDashboardData } from "../types";

export function useAssistantDashboard() {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<AssistantDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewIds, setPreviewIds] = useState<Record<number, number>>({});

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const dashboard = await getAssistantDashboard();
        if (active) setData(dashboard);
      } catch {
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (!data?.last_courses?.length) return;
    let active = true;
    void getPreviewIds(data.last_courses).then(ids => {
      if (active) setPreviewIds(ids);
    });
    return () => { active = false; };
  }, [data?.last_courses]);

  function retry() {
    setLoading(true);
    setAttempt(previous => previous + 1);
  }

  return { data, previewIds, loading, retry };
}

"use client";

import { getStudentNotifications } from "../services/notifications";
import { useEffect, useState } from "react";
import type { StudentNotificationsResult } from "../types/studentNotifications";

export function useStudentNotifications() {
  const [result, setResult] = useState<StudentNotificationsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  useEffect(() => {
    let active = true;
    getStudentNotifications(() => active).then((notifications) => {
      if (active) setResult(notifications);
    }).catch(() => {
      if (active) setResult({ items: [], status: "failed" });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [attempt]);

  return { result, loading, retry };
}

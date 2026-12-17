"use client";

import { getStudentNotifications } from "../services/notifications";
import { useEffect, useState } from "react";
import type { ClassInformation } from "../types/studentNotifications";

export function useStudentNotifications() {
  const [items, setItems] = useState<ClassInformation[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getStudentNotifications(() => active).then((notifications) => {
      if (active) setItems(notifications);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  return { items, failed, setFailed, setAttempt };
}

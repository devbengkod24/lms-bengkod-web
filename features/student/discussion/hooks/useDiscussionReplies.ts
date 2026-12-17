"use client";

import { useEffect, useState } from "react";
import { getDiscussionReply } from "../services/discussion";
import type { DiscussionReply } from "../types/discussion";

export function useDiscussionReplies(courseId: number, discussionId: number, open: boolean) {
  const [replies, setReplies] = useState<DiscussionReply[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setReplies(null);
    setError("");
    getDiscussionReply(courseId, discussionId).then(({ data }) => {
      if (active) setReplies(Array.isArray(data) ? data : []);
    }).catch(() => {
      if (active) setError("Balasan gagal dimuat. Periksa koneksi.");
    });
    return () => { active = false; };
  }, [courseId, discussionId, open, attempt]);

  return { replies, error, refresh: () => setAttempt((value) => value + 1) };
}

"use client";

import { useState } from "react";
import { postLikeDiscussion } from "../services/discussion";

export function useDiscussionLike(id: number, afterLike: () => void) {
  const [likeError, setLikeError] = useState("");

  async function like() {
    setLikeError("");
    try {
      await postLikeDiscussion(id);
      afterLike();
    } catch {
      setLikeError("Gagal menyukai diskusi. Coba lagi.");
    }
  }

  return { like, likeError };
}

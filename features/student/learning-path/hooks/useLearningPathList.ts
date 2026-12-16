"use client";

import { getAllPathTaken } from "../services/learning-path";
import { useEffect, useState } from "react";
import type { LearningPathResponse, LearningStatus } from "@/app/interface/dashboard/student/LearningPath";

export function useLearningPathList() {
  const [paths, setPaths] = useState<LearningPathResponse[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<LearningStatus | "">("");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    getAllPathTaken().then(({ data }) => {
      if (active) setPaths(Array.isArray(data) ? data : []);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  const categories = [...new Set((paths ?? []).map((path) => path.path_category?.name?.trim())
    .filter((name): name is string => Boolean(name) && name.toLowerCase() !== "lainnya"))];
  const categoryPaths = (paths ?? []).filter((path) => !category || path.path_category?.name?.trim() === category);
  const search = query.trim().toLocaleLowerCase("id-ID");
  const filtered = categoryPaths.filter((path) => (!status || path.learning_status === status)
    && path.name.toLocaleLowerCase("id-ID").includes(search));

  return { error, setError, setAttempt, status, setStatus, category, setCategory, query, setQuery, categories, filtered, paths, categoryPaths };
}

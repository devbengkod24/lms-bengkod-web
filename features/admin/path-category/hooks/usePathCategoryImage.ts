import { useEffect, useState } from "react";
import { imageFileError } from "../utils/pathCategoryImage";
import type { ImageChange } from "../types";

export function usePathCategoryImage(savedUrl: string | null) {
  const [change, setChange] = useState<ImageChange>({ type: "keep" });
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const file = change.type === "replace" ? change.file : null;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setFileUrl(null);
    };
  }, [file]);

  const pick = (next: File) => {
    const problem = imageFileError(next);
    setError(problem);
    if (!problem) setChange({ type: "replace", file: next });
  };

  const update = (next: ImageChange) => {
    setError(null);
    setChange(next);
  };

  return {
    change, error, savedUrl, pick,
    previewUrl: file ? fileUrl : change.type === "keep" ? savedUrl : null,
    remove: () => update({ type: "remove" }),
    undo: () => update({ type: "keep" }),
  };
}

export type PathCategoryImage = ReturnType<typeof usePathCategoryImage>;

"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { classroomPreviewKey, readClassroomPreview } from "../utils/classroomPreview";

export function useAssignmentPreview() {
  const params = useSearchParams();
  const key = classroomPreviewKey(params.get("idClassroom") || "", params.get("idAssignment") || "new");
  const [preview, setPreview] = useState<{ key: string; draft: ReturnType<typeof readClassroomPreview> }>();

  useEffect(() => {
    setPreview({ key, draft: readClassroomPreview(key) });
  }, [key]);

  return preview?.key === key ? preview.draft : undefined;
}

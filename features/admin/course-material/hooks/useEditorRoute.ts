import { useMemo, useState } from "react";
import type { ReadonlyURLSearchParams } from "next/navigation";
import { useRegisterBreadcrumbLabels } from "@/features/admin/context/BreadcrumbLabelContext";
import { entityKey } from "@/features/admin/breadcrumb/routes";
import { materialKey, type MaterialState } from "@/features/shared/kursus/form-builder/course-material";
import { isTemporaryItemId } from "../utils/saveTarget";

export function activeMaterialKeyOf(searchParams: ReadonlyURLSearchParams): string {
  const level =
    searchParams.get("fromSection") === "true"
      ? "section"
      : searchParams.get("parentSectionId")
        ? "subsub"
        : "sub";
  return materialKey(level, searchParams.get("itemId") || "");
}

export function useMaterialBreadcrumb(
  courseId: string,
  material: MaterialState,
  searchParams: ReadonlyURLSearchParams,
) {
  const itemKey = activeMaterialKeyOf(searchParams);
  const itemName = searchParams.get("name");
  const labels = useMemo(() => {
    const result: Record<string, string | null> =
      material.status === "ready" ? { ...material.labels } : {};
    if (material.status === "ready" && material.courseTitle) {
      result[entityKey("course", courseId)] = material.courseTitle;
    }
    const itemLabel = result[itemKey] || itemName;
    if (itemLabel) result[itemKey] = itemLabel;
    else if (material.status === "ready") result[itemKey] = null;
    return result;
  }, [material, courseId, itemKey, itemName]);
  useRegisterBreadcrumbLabels(labels, material.status === "loading");
}

// ID sementara yang diganti ID asli setelah simpan tidak membuat layar editor dipasang ulang.
export function useScreenKey(searchParams: ReadonlyURLSearchParams): string {
  const itemId = searchParams.get("itemId") ?? "";
  const otherParams = new URLSearchParams(searchParams.toString());
  otherParams.delete("itemId");
  const context = otherParams.toString();
  const [screen, setScreen] = useState({ itemId, context, key: `${context}#${itemId}` });

  if (screen.itemId === itemId && screen.context === context) return screen.key;
  const keepsScreen = screen.context === context && isTemporaryItemId(screen.itemId);
  const next = { itemId, context, key: keepsScreen ? screen.key : `${context}#${itemId}` };
  setScreen(next);
  return next.key;
}

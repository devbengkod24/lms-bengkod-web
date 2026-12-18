import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { useSectionActions } from "./useSectionActions";
import { useSectionChildActions } from "./useSectionChildActions";
import { useSectionDialogs } from "./useSectionDialogs";
import { useSectionDrag } from "./useSectionDrag";
import { useSectionTree } from "./useSectionTree";

export function useSectionPage() {
  const segments = usePathname().split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];

  const tree = useSectionTree(courseId);
  useRegisterBreadcrumbLabel("course", courseId, tree.courseTitle ?? undefined, tree.isLoading);
  const dialogs = useSectionDialogs();
  const actions = useSectionActions(courseId, tree, dialogs);
  const childActions = useSectionChildActions(tree, dialogs);
  const { handleDragEnd } = useSectionDrag(courseId, tree);
  const hasSections = useMemo(() => tree.sections.length > 0, [tree.sections]);

  return { ...tree, listSections: tree.sections, hasSections, ...dialogs, ...actions, ...childActions, handleDragEnd };
}

export type SectionPageState = ReturnType<typeof useSectionPage>;

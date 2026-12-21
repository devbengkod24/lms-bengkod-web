import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { useCachedBreadcrumbLabels } from "@/features/admin/breadcrumb/label-cache";
import { resolveBreadcrumbLabel } from "@/features/admin/breadcrumb/resolvers";
import { entityKey } from "@/features/admin/breadcrumb/routes";
import { isLeafType } from "../utils/sectionMapping";
import { summarizeSyllabus, syllabusPreview } from "../utils/syllabus";
import { useSectionActions } from "./useSectionActions";
import { useSectionChildActions } from "./useSectionChildActions";
import { useSectionDialogs } from "./useSectionDialogs";
import { useSectionDrag } from "./useSectionDrag";
import { useSectionTree } from "./useSectionTree";

export function useSectionPage() {
  const segments = usePathname().split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];

  const tree = useSectionTree(courseId);
  const dialogs = useSectionDialogs();
  const actions = useSectionActions(courseId, tree, dialogs);
  const childActions = useSectionChildActions(tree, dialogs);
  const { handleDragEnd } = useSectionDrag(courseId, tree);
  const labels = useCachedBreadcrumbLabels();
  const courseTitle = tree.courseTitle || labels[entityKey("course", courseId)];
  const [missingTitleId, setMissingTitleId] = useState<string>();
  const titleLoading = !courseTitle && missingTitleId !== courseId;
  useRegisterBreadcrumbLabel("course", courseId, courseTitle || (titleLoading ? undefined : null), titleLoading);

  // Respons silabus bisa tanpa nama. Tunggu hasil pencarian yang juga dipakai breadcrumb.
  useEffect(() => {
    if (tree.isLoading || !titleLoading) return;
    let active = true;
    resolveBreadcrumbLabel("course", courseId, {}).catch(() => null).then(title => {
      if (active && !title) setMissingTitleId(courseId);
    });
    return () => { active = false; };
  }, [courseId, tree.isLoading, titleLoading]);

  const summary = useMemo(() => summarizeSyllabus(tree.sections), [tree.sections]);
  const preview = syllabusPreview(courseId, tree.sections);
  const chapters = tree.sections.filter(section => summary.numbers.has(section.id));
  const subKeys = chapters.flatMap(section => section.subSections
    .filter(sub => !isLeafType(sub.category) && sub.items.length)
    .map(sub => `${section.id}-${sub.id}`));
  const allOpen = chapters.every(section => tree.expandedSections[section.id])
    && subKeys.every(key => tree.expandedSubSections[key]);

  const toggleAll = () => {
    tree.setExpandedSections(Object.fromEntries(chapters.map(section => [section.id, !allOpen])));
    tree.setExpandedSubSections(Object.fromEntries(subKeys.map(key => [key, !allOpen])));
  };

  return {
    ...tree, ...dialogs, ...actions, ...childActions, handleDragEnd,
    courseTitle, titleLoading, summary, preview, allOpen, toggleAll,
    listSections: tree.sections, hasSections: tree.sections.length > 0,
  };
}

export type SectionPageState = ReturnType<typeof useSectionPage>;

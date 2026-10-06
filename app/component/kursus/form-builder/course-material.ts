import { useCallback, useEffect, useState } from "react";
import { getAdminSectionCourse } from "@/app/api/admin/course";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { SectionData } from "@/app/interface/dashboard/admin/Courses";

export type MaterialLevel = "section" | "sub" | "subsub";

export interface MaterialNode {
  key: string;
  title: string;
  type: string;
  href: string | null;
  children: MaterialNode[];
}

export type MaterialState =
  | { status: "loading" }
  | {
      status: "ready";
      nodes: MaterialNode[];
      labels: Record<string, string>;
      courseTitle: string | null;
    }
  | { status: "error"; message: string };

interface MaterialRoute {
  courseId: string;
  userRole: string;
}

export function materialKey(level: MaterialLevel, id: number | string): string {
  return `${level}:${id}`;
}

function categoryOf(type: string | null | undefined): string {
  return (type || "article").toLowerCase();
}

function isLeafCategory(category: string): boolean {
  return category === "quiz" || category === "tugas" || category === "assignment";
}

export function formBuilderHref(
  route: MaterialRoute,
  sectionId: number | string,
  query: string,
  suffix = "",
): string {
  return `/dashboard/${route.userRole}/kursus/${route.courseId}/section/${sectionId}/sub/form-builder?${query}&courseId=${route.courseId}&userRole=${route.userRole}${suffix}`;
}

function buildMaterialTree(sections: SectionData[], route: MaterialRoute): MaterialNode[] {
  return sections.map((section) => {
    const sectionCategory = categoryOf(section.type);
    if (isLeafCategory(sectionCategory)) {
      return {
        key: materialKey("section", section.id),
        title: section.title,
        type: sectionCategory,
        href: formBuilderHref(
          route,
          section.id,
          `category=${sectionCategory}&itemId=${section.id}&name=${encodeURIComponent(section.title)}&subSectionId=${section.id}`,
          "&fromSection=true",
        ),
        children: [],
      };
    }

    return {
      key: materialKey("section", section.id),
      title: section.title,
      type: sectionCategory,
      href: null,
      children: (section.sub_sections ?? []).map((sub) => {
        const subCategory = categoryOf(sub.type);
        return {
          key: materialKey("sub", sub.id),
          title: sub.title,
          type: subCategory,
          href: formBuilderHref(
            route,
            section.id,
            `category=${subCategory}&itemId=${sub.id}&name=${encodeURIComponent(sub.title)}&subSectionId=${section.id}`,
          ),
          children: isLeafCategory(subCategory)
            ? []
            : (sub.sub_sub_sections ?? []).map((item) => {
                const itemCategory = categoryOf(item.type);
                return {
                  key: materialKey("subsub", item.id),
                  title: item.title,
                  type: itemCategory,
                  href: formBuilderHref(
                    route,
                    section.id,
                    `category=${itemCategory}&itemId=${item.id}&name=${encodeURIComponent(item.title)}&subSectionId=${sub.id}&parentSectionId=${section.id}`,
                  ),
                  children: [],
                };
              }),
        };
      }),
    };
  });
}

export function findMaterialPath(nodes: MaterialNode[], key: string): MaterialNode[] {
  for (const node of nodes) {
    if (node.key === key) return [node];
    const path = findMaterialPath(node.children, key);
    if (path.length > 0) return [node, ...path];
  }
  return [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function readSections(response: unknown): SectionData[] {
  if (!isRecord(response) || !isRecord(response.data)) return [];
  const { sections } = response.data;
  return Array.isArray(sections) ? (sections as SectionData[]) : [];
}

function readTitle(value: unknown): string | null {
  return isRecord(value) && typeof value.title === "string" && value.title.trim() !== ""
    ? value.title
    : null;
}

export function readCourseTitle(response: unknown): string | null {
  if (!isRecord(response) || !isRecord(response.data)) return null;
  return readTitle(response.data.course) ?? readTitle(response.data);
}

export function materialLabels(sections: SectionData[]): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const section of sections) {
    labels[materialKey("section", section.id)] = section.title;
    for (const sub of section.sub_sections ?? []) {
      labels[materialKey("sub", sub.id)] = sub.title;
      for (const item of sub.sub_sub_sections ?? []) {
        labels[materialKey("subsub", item.id)] = item.title;
      }
    }
  }
  return labels;
}

function isNotFound(error: unknown): boolean {
  return isRecord(error) && error.status === 404;
}

export function useCourseMaterial(route: MaterialRoute) {
  const { courseId, userRole } = route;
  const [state, setState] = useState<MaterialState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    const currentRoute = { courseId, userRole };

    getAdminSectionCourse(courseId)
      .then((response: unknown) => {
        if (cancelled) return;
        const sections = readSections(response);
        setState({
          status: "ready",
          nodes: buildMaterialTree(sections, currentRoute),
          labels: materialLabels(sections),
          courseTitle: readCourseTitle(response),
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (isNotFound(error)) {
          setState({ status: "ready", nodes: [], labels: {}, courseTitle: null });
          return;
        }
        setState((previous) =>
          previous.status === "ready"
            ? previous
            : {
                status: "error",
                message: getApiErrorMessage(error, "Gagal memuat materi kursus"),
              },
        );
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, userRole, attempt]);

  const reload = useCallback(() => {
    setState((previous) => (previous.status === "error" ? { status: "loading" } : previous));
    setAttempt((value) => value + 1);
  }, []);

  return { state, reload };
}

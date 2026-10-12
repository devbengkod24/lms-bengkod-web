import {
  formBuilderHref,
  type MaterialLevel,
} from "@/features/shared/kursus/form-builder/course-material";

export type BreadcrumbEntity = "course" | MaterialLevel | "learningPath";

export function entityKey(entity: BreadcrumbEntity, id: string | number): string {
  return `${entity}:${id}`;
}

export const ENTITY_FALLBACK_LABEL: Record<BreadcrumbEntity, string> = {
  course: "Detail Kursus",
  section: "Bab",
  sub: "Subbab",
  subsub: "Materi",
  learningPath: "Learning Path",
};

export interface StaticCrumbSpec {
  kind: "static";
  label: string;
  href?: string;
}

export interface EntityCrumbSpec {
  kind: "entity";
  entity: BreadcrumbEntity;
  id: string;
  href?: string | ((label: string) => string);
}

export type CrumbSpec = StaticCrumbSpec | EntityCrumbSpec;

export interface BreadcrumbRouteContext {
  base: string;
  role: string;
  params: Readonly<Record<string, string>>;
  query: URLSearchParams;
}

interface BreadcrumbRoute {
  pattern: string;
  provides?: readonly BreadcrumbEntity[];
  crumbs: (context: BreadcrumbRouteContext) => CrumbSpec[];
}

export interface MatchedBreadcrumbRoute {
  route: BreadcrumbRoute;
  context: BreadcrumbRouteContext;
}

function staticCrumb(label: string, href?: string): StaticCrumbSpec {
  return { kind: "static", label, href };
}

function entityCrumb(
  entity: BreadcrumbEntity,
  id: string,
  href?: EntityCrumbSpec["href"],
): EntityCrumbSpec {
  return { kind: "entity", entity, id, href };
}

function dashboardCrumb(context: BreadcrumbRouteContext): CrumbSpec {
  return staticCrumb("Dashboard", context.base);
}

function coursesCrumb(context: BreadcrumbRouteContext): CrumbSpec {
  return staticCrumb("Kursus", `${context.base}/kursus`);
}

function courseCrumb(context: BreadcrumbRouteContext): CrumbSpec {
  const { courseId } = context.params;
  return entityCrumb("course", courseId, `${context.base}/kursus/${courseId}/section`);
}

function courseTrail(context: BreadcrumbRouteContext): CrumbSpec[] {
  return [dashboardCrumb(context), coursesCrumb(context), courseCrumb(context)];
}

function isSectionLevelItem(query: URLSearchParams): boolean {
  return query.get("fromSection") === "true" || query.get("isSectionLevel") === "true";
}

function subEditorHref(context: BreadcrumbRouteContext, subId: string) {
  const { courseId, sectionId } = context.params;
  return (label: string) =>
    formBuilderHref(
      { courseId, userRole: context.role },
      sectionId,
      `category=article&itemId=${subId}&name=${encodeURIComponent(label)}&subSectionId=${sectionId}`,
    );
}

function editorFromPreviewHref(context: BreadcrumbRouteContext): string {
  const { courseId, sectionId } = context.params;
  const query = new URLSearchParams(context.query);
  query.set("sectionId", sectionId);
  query.set("fromPreview", "true");
  if (query.get("isSectionLevel") === "true") query.set("fromSection", "true");
  return `${context.base}/kursus/${courseId}/section/${sectionId}/sub/form-builder?${query.toString()}`;
}

function materialTrail(context: BreadcrumbRouteContext, itemHref?: string): CrumbSpec[] {
  const { sectionId } = context.params;
  const itemId = context.query.get("itemId") ?? "";
  if (isSectionLevelItem(context.query)) return [entityCrumb("section", itemId, itemHref)];

  const section = entityCrumb("section", sectionId);
  if (!context.query.get("parentSectionId")) {
    return [section, entityCrumb("sub", itemId, itemHref)];
  }

  const subId = context.query.get("subSectionId") ?? "";
  return [
    section,
    entityCrumb("sub", subId, subEditorHref(context, subId)),
    entityCrumb("subsub", itemId, itemHref),
  ];
}

const BREADCRUMB_ROUTES: readonly BreadcrumbRoute[] = [
  {
    pattern: "kursus",
    crumbs: (context) => [dashboardCrumb(context), coursesCrumb(context)],
  },
  {
    pattern: "kursus/tambah",
    crumbs: (context) => [dashboardCrumb(context), coursesCrumb(context), staticCrumb("Tambah")],
  },
  {
    pattern: "kursus/:courseId/section",
    provides: ["course"],
    crumbs: courseTrail,
  },
  {
    pattern: "kursus/:courseId/edit",
    provides: ["course"],
    crumbs: (context) => [...courseTrail(context), staticCrumb("Edit")],
  },
  {
    pattern: "kursus/:courseId/section/:sectionId/sub/form-builder",
    provides: ["course", "section", "sub", "subsub"],
    crumbs: (context) => [...courseTrail(context), ...materialTrail(context)],
  },
  {
    pattern: "kursus/:courseId/section/:sectionId/sub/preview",
    crumbs: (context) => [
      ...courseTrail(context),
      ...materialTrail(context, editorFromPreviewHref(context)),
      staticCrumb("Pratinjau"),
    ],
  },
];

const LEGACY_ENTITY_SEGMENTS: readonly { pattern: string; entity: BreadcrumbEntity }[] = [
  { pattern: "learning-path/:id", entity: "learningPath" },
];

function matchPattern(
  pattern: string,
  segments: readonly string[],
  allowTrailing: boolean,
): Record<string, string> | null {
  const parts = pattern.split("/");
  if (allowTrailing ? segments.length < parts.length : segments.length !== parts.length) {
    return null;
  }
  const params: Record<string, string> = {};
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    if (part.startsWith(":")) params[part.slice(1)] = segments[index];
    else if (part !== segments[index]) return null;
  }
  return params;
}

export function matchBreadcrumbRoute(
  pathParts: readonly string[],
  query: URLSearchParams,
): MatchedBreadcrumbRoute | null {
  if (pathParts[0] !== "dashboard" || pathParts.length < 2) return null;
  const role = pathParts[1];
  const segments = pathParts.slice(2);
  for (const route of BREADCRUMB_ROUTES) {
    const params = matchPattern(route.pattern, segments, false);
    if (params) {
      return { route, context: { base: `/dashboard/${role}`, role, params, query } };
    }
  }
  return null;
}

export function legacyEntityKeys(pathParts: readonly string[]): Map<number, string> {
  const segments = pathParts.slice(2);
  const keys = new Map<number, string>();
  for (const rule of LEGACY_ENTITY_SEGMENTS) {
    if (!matchPattern(rule.pattern, segments, true)) continue;
    const index = rule.pattern.split("/").findIndex((part) => part.startsWith(":"));
    keys.set(index + 2, entityKey(rule.entity, segments[index]));
  }
  return keys;
}

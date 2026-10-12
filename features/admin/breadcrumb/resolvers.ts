import { getAdminCourse, getAdminSectionCourse } from "@/app/api/admin/course";
import {
  materialLabels,
  readCourseTitle,
  readSections,
} from "@/features/shared/kursus/form-builder/course-material";
import { cacheBreadcrumbLabels } from "./label-cache";
import { entityKey, type BreadcrumbEntity } from "./routes";

interface ResolveTask {
  key: string;
  load: () => Promise<Record<string, string>>;
}

type Resolver = (id: string, params: Readonly<Record<string, string>>) => ResolveTask | null;

function withCourseTitle(
  courseId: string,
  response: unknown,
  labels: Record<string, string>,
): Record<string, string> {
  const title = readCourseTitle(response);
  return title ? { ...labels, [entityKey("course", courseId)]: title } : labels;
}

async function loadCourse(courseId: string): Promise<Record<string, string>> {
  const response: unknown = await getAdminCourse(courseId);
  return withCourseTitle(courseId, response, {});
}

async function loadCourseMaterial(courseId: string): Promise<Record<string, string>> {
  const response: unknown = await getAdminSectionCourse(courseId);
  return withCourseTitle(courseId, response, materialLabels(readSections(response)));
}

const resolveMaterial: Resolver = (_, params) =>
  params.courseId
    ? { key: `material:${params.courseId}`, load: () => loadCourseMaterial(params.courseId) }
    : null;

const RESOLVERS: Partial<Record<BreadcrumbEntity, Resolver>> = {
  course: (id) => ({ key: entityKey("course", id), load: () => loadCourse(id) }),
  section: resolveMaterial,
  sub: resolveMaterial,
  subsub: resolveMaterial,
};

const inflight = new Map<string, Promise<Record<string, string>>>();

export function canResolveBreadcrumbEntity(entity: BreadcrumbEntity): boolean {
  return RESOLVERS[entity] !== undefined;
}

export async function resolveBreadcrumbLabel(
  entity: BreadcrumbEntity,
  id: string,
  params: Readonly<Record<string, string>>,
): Promise<string | null> {
  const task = RESOLVERS[entity]?.(id, params);
  if (!task) return null;
  let pending = inflight.get(task.key);
  if (!pending) {
    pending = task.load().finally(() => inflight.delete(task.key));
    inflight.set(task.key, pending);
  }
  const labels = await pending;
  cacheBreadcrumbLabels(labels);
  return labels[entityKey(entity, id)] ?? null;
}

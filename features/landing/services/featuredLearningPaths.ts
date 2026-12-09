import { getHomeListPath, getHomeListPathV3, getHomePathDetail } from "@/app/api/homePage";

export const featuredLearningPaths = [
  {
    title: "Web Development",
    names: ["web development", "web developer"],
    description: "Bangun website dari HTML, CSS, dan JavaScript sampai aplikasi web yang siap dirilis.",
    color: "from-blue-600 to-blue-900",
  },
  {
    title: "Data Science",
    names: ["data science"],
    description: "Olah data, buat visualisasi, dan bangun model machine learning pertamamu.",
    color: "from-teal-500 to-teal-800",
  },
  {
    title: "Computer Vision",
    names: ["computer vision"],
    description: "Ajari komputer mengenali gambar dan video memakai deep learning.",
    color: "from-violet-600 to-violet-900",
  },
];

interface PublicPath {
  id: number;
  name: string;
  path_category?: { name?: string } | null;
  short_description?: string | null;
  course_count?: number | null;
  classroom_count?: number | null;
  student_count?: number | null;
  level?: string | null;
}

interface PublicPathDetail extends Partial<PublicPath> {
  courses?: { level?: string | null }[];
}

interface PublicPathGroup {
  name: string;
  paths?: PublicPath[];
}

interface FeaturedLearningPathCard {
  title: string;
  description: string;
  color: string;
  href: string;
  comingSoon: boolean;
  level?: string | null;
  stats?: string;
}

function normalizeName(name: unknown): string {
  return typeof name === "string" ? name.trim().toLowerCase().replace(/[-_\s]+/g, " ") : "";
}

function findFeaturedPath(paths: PublicPath[], names: string[]): PublicPath | undefined {
  const exact = paths.find(path => names.includes(normalizeName(path.name)));
  if (exact) return exact;

  const categoryMatches = paths.filter(path => names.includes(normalizeName(path.path_category?.name)));
  return categoryMatches.length === 1 ? categoryMatches[0] : undefined;
}

function readList<T>(result: PromiseSettledResult<{ data?: T[] }>): T[] | undefined {
  if (result.status === "fulfilled" && Array.isArray(result.value?.data)) return result.value.data;
}

function count(value: number | null | undefined): number | undefined {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : undefined;
}

export async function getFeaturedLearningPaths() {
  const [groupsResult, pathsResult] = await Promise.allSettled([getHomeListPathV3(), getHomeListPath()]);
  const groups = readList<PublicPathGroup>(groupsResult);
  const legacyPaths = readList<PublicPath>(pathsResult);
  const pathsById = new Map<number, PublicPath>();

  for (const path of legacyPaths ?? []) {
    if (path && Number.isSafeInteger(path.id) && path.id > 0) pathsById.set(path.id, path);
  }
  for (const group of groups ?? []) {
    if (!Array.isArray(group?.paths)) continue;
    for (const path of group.paths) {
      if (!path || !Number.isSafeInteger(path.id) || path.id <= 0) continue;
      const legacy = pathsById.get(path.id);
      pathsById.set(path.id, {
        ...legacy,
        ...path,
        path_category: path.path_category ?? { name: group.name },
        short_description: path.short_description?.trim() || legacy?.short_description,
        course_count: path.course_count ?? legacy?.course_count,
        classroom_count: path.classroom_count ?? legacy?.classroom_count,
        student_count: path.student_count ?? legacy?.student_count,
        level: path.level ?? legacy?.level,
      });
    }
  }

  const paths = [...pathsById.values()];
  const cards = await Promise.all(featuredLearningPaths.map(async ({ names, ...track }): Promise<FeaturedLearningPathCard> => {
    const path = findFeaturedPath(paths, names);
    if (!path) return { ...track, href: "/learning-path", comingSoon: Boolean(groups || legacyPaths) };

    const response = await getHomePathDetail(path.id).catch(() => null);
    const detail: PublicPathDetail | undefined = response?.data;
    const courseCount = count(detail?.course_count) ?? count(path.course_count);
    const classroomCount = count(detail?.classroom_count) ?? count(path.classroom_count);
    const studentCount = count(detail?.student_count) ?? count(path.student_count);

    return {
      ...track,
      href: `/learning-path/${path.id}`,
      description: detail?.short_description?.trim() || path.short_description?.trim() || track.description,
      comingSoon: courseCount === 0,
      level: detail?.level || path.level || detail?.courses?.[0]?.level,
      stats: [
        courseCount === undefined ? null : `${courseCount} Kursus`,
        classroomCount === undefined ? null : `${classroomCount} Kelas`,
        studentCount === undefined ? null : `${studentCount} Mahasiswa`,
      ].filter(Boolean).join(" · "),
    };
  }));

  return { cards, failed: !groups && !legacyPaths };
}

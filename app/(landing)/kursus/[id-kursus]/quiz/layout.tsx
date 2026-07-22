import { getCourseSections, getCourseProgress } from "@/app/api/kursusServer";
import { KursusProvider } from "@/app/component/kursus/KursusContext";
import KursusShell from "@/app/component/kursus/KursusShell";

interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed?: boolean;
  type?: string;
}

interface SubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
  sub_sub_sections?: SubSubSection[];
}

interface Section {
  id: number;
  name: string;
  type?: string;
  sort_order: number;
  is_published?: boolean;
  sub_sections: SubSection[];
}

async function getSectionsData(courseId: number) {
  try {
    const response = await getCourseSections(courseId);
    const sectionsData = response.data?.sections || response.sections || [];

    // Filter only published sections (always include QUIZ and ASSIGNMENT type sections for navigation)
    const publishedSectionsData = sectionsData.filter((section: any) =>
      section.is_published === true || section.is_published === 1 ||
      section.type === "QUIZ" || section.type === "ASSIGNMENT"
    );

    const mapped = publishedSectionsData.map((section: any) => ({
      id: section.id,
      name: section.title,
      type: section.type,
      sort_order: section.sort_order,
      is_published: section.is_published !== false,
      passing_grade: section.passing_grade ?? null,
      configuration: section.configuration ?? null,
      sub_sections: (section.sub_sections || []).map((sub: any) => ({
        id: sub.id,
        title: sub.title,
        sort_order: sub.sort_order,
        completed: sub.is_completed || false,
        sub_sub_sections: (sub.sub_sub_sections || []).map((subSub: any) => ({
          id: subSub.id,
          title: subSub.title,
          sort_order: subSub.sort_order,
          completed: subSub.is_completed || false,
        })),
      })),
    })) as Section[];
    return { mapped, raw: publishedSectionsData };
  } catch (error: any) {
    if (error?.status === 423) {
      console.warn(`[getSectionsData] Course ${courseId} is locked (HTTP 423).`);
    } else {
      console.error("[getSectionsData] Error fetching sections data:", error);
    }
    return { mapped: [], raw: [] };
  }
}

async function getCourseInfo(courseId: number) {
  try {
    const response = await getCourseSections(courseId);
    return {
      title: response.data?.course?.title || response.course?.title || "Course",
      progress: response.data?.course_progress || 0,
    };
  } catch (error: any) {
    if (error?.status === 423) {
      console.warn(`[getCourseInfo] Course ${courseId} is locked (HTTP 423).`);
    } else {
      console.error("[getCourseInfo] Error fetching course info:", error);
    }
    return {
      title: "Course",
      progress: 0,
    };
  }
}

async function buildCompletedItems(sectionsData: any[]): Promise<number[]> {
  console.log("🔍 sectionsData length:", sectionsData.length);
  console.log("🔍 first section sub_subs:", sectionsData[0]?.sub_sections?.[0]?.sub_sub_sections);
  const completed: number[] = [];
  sectionsData.forEach((section: any) => {
    if (section.is_completed) completed.push(section.id);
    (section.sub_sections || []).forEach((sub: any) => {
      if (sub.is_completed) completed.push(sub.id);
      (sub.sub_sub_sections || []).forEach((subSub: any) => {
        if (subSub.is_completed) {
          console.log("✅ Found completed:", subSub.id, subSub.title);
          completed.push(subSub.id);
        }
      });
    });
  });
  console.log("🔍 completedItems:", completed);
  return completed;
}

async function getProgressData(courseId: number, sectionsData: any[]) {
  try {
    const response = await getCourseProgress(courseId);
    const data = response.data || response;
    const completedItems = await buildCompletedItems(sectionsData);
    return {
      progress: data.percent_complete || 0,
      completedItems,
    };
  } catch (error) {
    console.error("Error fetching progress:", error);
    const completedItems = await buildCompletedItems(sectionsData);
    return { progress: 0, completedItems };
  }
}

export default async function QuizLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ "id-kursus": string }>;
}) {
  const { "id-kursus": courseId } = await params;
  const idKursus = Number(courseId);

  const [sectionsResult, courseInfo] = await Promise.all([
    getSectionsData(idKursus),
    getCourseInfo(idKursus),
  ]);
  const sections = sectionsResult.mapped;
  const progressData = await getProgressData(idKursus, sectionsResult.raw);

  return (
    <KursusProvider
      courseId={courseId}
      initialSections={sections}
      initialTitle={courseInfo.title}
      initialProgress={progressData.progress}
      initialCompletedItems={progressData.completedItems}
    >
      <KursusShell>{children}</KursusShell>
    </KursusProvider>
  );
}
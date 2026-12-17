import { getCourseSections, getCourseProgress } from "@/app/api/kursusServer";
import { KursusProvider } from "@/features/shared/kursus/KursusContext";
import KursusShell from "@/features/shared/kursus/KursusShell";
import { StudentCourseShell } from "@/features/student/course";
import { cookies } from "next/headers";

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
  type?: string;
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

    // Filter only published sections
    const publishedSectionsData = sectionsData.filter((section: any) =>
      section.is_published === true || section.is_published === 1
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
        type: sub.type,
        sub_sub_sections: (sub.sub_sub_sections || []).map((subSub: any) => ({
          id: subSub.id,
          title: subSub.title,
          sort_order: subSub.sort_order,
          completed: subSub.is_completed || false,
          type: subSub.type,
        })),
      })),
    })) as Section[];
    return { mapped, raw: publishedSectionsData };
  } catch (error: any) {
    if (error?.status === 423) {
      
    } else {
      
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
      
    } else {
      
    }
    return {
      title: "Course",
      progress: 0,
    };
  }
}

async function buildCompletedItems(sectionsData: any[]): Promise<string[]> {


  const completed: string[] = [];
  sectionsData.forEach((section: any) => {
    if (section.is_completed) completed.push(`section:${section.id}`);
    (section.sub_sections || []).forEach((sub: any) => {
      if (sub.is_completed) completed.push(`sub_section:${sub.id}`);
      (sub.sub_sub_sections || []).forEach((subSub: any) => {
        if (subSub.is_completed) {

          completed.push(`sub_sub_section:${subSub.id}`);
        }
      });
    });
  });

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

  const session = await cookies();
  const Shell = session.get("user_role")?.value === "student" ? StudentCourseShell : KursusShell;

  return (
    <KursusProvider
      courseId={courseId}
      initialSections={sections}
      initialTitle={courseInfo.title}
      initialProgress={progressData.progress}
      initialCompletedItems={progressData.completedItems}
    >
      <Shell>{children}</Shell>
    </KursusProvider>
  );
}

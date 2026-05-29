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
  sub_sections: SubSection[];
}

async function getSectionsData(courseId: number) {
  const response = await getCourseSections(courseId);
  const sectionsData = response.data?.sections || response.sections || [];
  return sectionsData.map((section: any) => ({
    id: section.id,
    name: section.title,
    type: section.type,
    sort_order: section.sort_order,
    sub_sections: (section.sub_sections || []).map((sub: any) => ({
      id: sub.id,
      title: sub.title,
      sort_order: sub.sort_order,
      completed: sub.completed || false,
      sub_sub_sections: (sub.sub_sub_sections || []).map((subSub: any) => ({
        id: subSub.id,
        title: subSub.title,
        sort_order: subSub.sort_order,
        completed: subSub.completed || false,
      })),
    })),
  })) as Section[];
}

async function getCourseInfo(courseId: number) {
  const response = await getCourseSections(courseId);
  return {
    title: response.data?.course?.title || response.course?.title || "Course",
    progress: response.data?.course_progress || 0,
  };
}

async function getProgressData(courseId: number) {
  try {
    const response = await getCourseProgress(courseId);
    const data = response.data || response;
    return {
      progress: data.percentage || 0,
      completedItems: data.completed_items || [],
    };
  } catch (error) {
    console.error("Error fetching progress:", error);
    return { progress: 0, completedItems: [] };
  }
}

export default async function KursusLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ "id-kursus": string }>;
}) {
  const { "id-kursus": courseId } = await params;
  const idKursus = Number(courseId);

  const [sections, courseInfo, progressData] = await Promise.all([
    getSectionsData(idKursus),
    getCourseInfo(idKursus),
    getProgressData(idKursus),
  ]);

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
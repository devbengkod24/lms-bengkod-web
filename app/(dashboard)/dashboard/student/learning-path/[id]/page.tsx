import { LearningPathDetail } from "@/features/student/learning-path";

export default async function StudentLearningPathDetailPage({ params }: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LearningPathDetail key={id} id={Number(id)} />;
}

import { createRequestNoAuth } from "@/app/api/request";

interface PublicLearningPathCategory {
  id: number;
  name: string;
  description: string | null;
  image_url?: string | null;
  path_count: number;
  course_count: number;
  classroom_count: number;
  student_count: number;
}

export async function getLearningPathCategories() {
  const { data }: { data: PublicLearningPathCategory[] } = await createRequestNoAuth(
    "/api/v3/public/path-categories"
  );
  if (!Array.isArray(data)) {
    throw new Error("Invalid learning path category response");
  }

  return data;
}

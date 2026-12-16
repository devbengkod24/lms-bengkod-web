"use client";

import { CourseArticle } from "../article/components/CourseArticle";
import { ExamOverview } from "@/features/student/exam";

export function StudentCourseArticle({ courseId, articleId }: { courseId: number; articleId: number }) {
  return <CourseArticle courseId={courseId} articleId={articleId} renderExam={props => <ExamOverview {...props} />} />;
}

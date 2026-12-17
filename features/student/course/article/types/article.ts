import type { ComponentProps } from "react";
import type ArticleLayout from "../../ArticleLayout";

export type ArticleSections = ComponentProps<typeof ArticleLayout>["sections"];
export interface ExamHistory { id: number; score: number; date: string; result: string }
export interface ArticleExam { courseId: number; name?: string; description?: string; history: ExamHistory[] }

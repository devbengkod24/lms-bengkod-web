export interface CourseArticleNavigation {
  id: number;
  title: string;
  type?: string;
  prev?: { id: number; name: string; type?: string } | null;
  next?: { id: number; name: string; type?: string } | null;
}

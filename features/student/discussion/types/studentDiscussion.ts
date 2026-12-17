export interface DiscussionRecord {
  id: number;
  title: string;
  comment: string;
  created_at: string;
  number_of_likes?: number;
}

export interface ArticleGroup {
  id: number;
  name: string;
  articles?: { id: number; title: string }[];
}

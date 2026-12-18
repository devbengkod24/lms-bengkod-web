export type CategoryType =
  | "article"
  | "tugas"
  | "quiz"
  | "SECTION"
  | "QUIZ"
  | "ASSIGNMENT"
  | "ARTICLE";

export interface ContentItem {
  id: number;
  title: string;
  type: CategoryType;
  sort_order: number;
}

export interface SubSection {
  id: number;
  name: string;
  category: CategoryType | null;
  sort_order: number;
  subSections: SubSection[];
  items: ContentItem[];
}

export interface Section {
  id: number;
  name: string;
  type: CategoryType;
  sort_order: number;
  is_published: boolean;
  subSections: SubSection[];
}

export type SubSectionMap = Record<number, SubSection[]>;
export type OrderEntry = { id: number; sort_order: number };

// Respons BE (snake_case).
export interface ApiContentItem {
  id: number;
  title: string;
  type: string;
  sort_order?: number;
}

export interface ApiSubSection {
  id: number;
  title: string;
  type: string;
  sort_order?: number;
  sub_sub_sections: ApiContentItem[];
}

export interface ApiSection {
  id: number;
  title: string;
  type: string;
  is_published: boolean;
  sort_order?: number;
  sub_sections: ApiSubSection[];
}

export type SectionTree = { courseTitle: string | null; finalQuizSectionId: number | null; apiSections: unknown };
